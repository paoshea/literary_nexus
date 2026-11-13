// node --test --test-force-exit tests/kdp-restart-recovery.test.mjs
// One dedicated connection; all SQL targets session-local temporary tables.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { drizzle } from "drizzle-orm/neon-serverless";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

test("restart recovery against temporary tables and a fake KDP bridge", async t => {
  assert.notEqual(process.env.NODE_ENV, "production");
  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  const dir = await mkdtemp(path.resolve(".local/kdp-test-"));
  const notices = [];
  let requests = 0;
  const bridge = createServer((_req, res) => {
    requests++;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ status: "completed", asin: "B0TEST0001" }));
  });
  await new Promise(resolve => bridge.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${bridge.address().port}`;
  globalThis.__recoveryFixture = {
    db: drizzle({ client }),
    base,
    storage: {
      getAuthorNotificationSettings: async () => null,
      createNotification: async data => { notices.push(data); return data; },
    },
  };
  try {
    await client.query("BEGIN");
    // No defaults copied: especially no public sequence nextval calls.
    await client.query("CREATE TEMP TABLE book_distribution_submissions (LIKE public.book_distribution_submissions) ON COMMIT DROP");
    await client.query("CREATE TEMP TABLE books (id integer, title text) ON COMMIT DROP");
    await client.query("CREATE TEMP TABLE users (id varchar, email varchar) ON COMMIT DROP");
    await client.query("SET LOCAL search_path TO pg_temp");
    await client.query("INSERT INTO books VALUES (1, 'Recovery fixture')");
    await client.query("INSERT INTO users VALUES ('fixture', NULL)");
    const outfile = path.join(dir, "recovery.mjs");
    await build({
      entryPoints: ["server/distributionPartners.ts"], outfile, bundle: true,
      platform: "node", format: "esm", packages: "external",
      define: {
        "process.env.AMAZON_KDP_API_BASE": "globalThis.__recoveryFixture.base",
        "process.env.AMAZON_KDP_BRIDGE_API_KEY": '""',
        "process.env.AMAZON_KDP_POLL_INTERVAL_MS": '"10"',
        "process.env.AMAZON_KDP_POLL_TIMEOUT_MS": '"2000"',
      },
      plugins: [{
        name: "isolate-recovery",
        setup(b) {
          const stubs = {
            "./db": "export const db=globalThis.__recoveryFixture.db;",
            "./storage": "export const storage=globalThis.__recoveryFixture.storage;",
            "./selfPublishing": "export const SelfPublishingService={};",
            "./secrets-vault": "export const decryptSecret=()=>{throw Error('unexpected secret use')}; export const isEncryptedSecret=()=>false;",
            "./email-service": "export const emailService={sendPartnerPublishFailure:()=>{throw Error('unexpected email')}};",
          };
          b.onResolve({ filter: /^\.\// }, args => args.path in stubs ? { path: args.path, namespace: "stub" } : undefined);
          b.onLoad({ filter: /.*/, namespace: "stub" }, args => ({ contents: stubs[args.path], loader: "js" }));
        },
      }],
    });
    const { recoverInFlightSubmissions } = await import(pathToFileURL(outfile));
    const reset = async () => {
      await client.query("DELETE FROM pg_temp.book_distribution_submissions");
      notices.length = 0; requests = 0;
      globalThis.__recoveryFixture.base = base;
    };
    const insert = (id, status, response = {}) => client.query(
      "INSERT INTO pg_temp.book_distribution_submissions (id,user_id,book_id,partner,status,response,created_at,updated_at) VALUES ($1,'fixture',1,'amazon_kdp',$2,$3,now(),now())",
      [id, status, JSON.stringify(response)]);
    const rows = async () => (await client.query("SELECT * FROM pg_temp.book_distribution_submissions ORDER BY id")).rows;
    await t.test("orphaned uploading, pending and awaiting_asin become failed", async () => {
      await reset();
      for (const [i, status] of ["uploading", "pending", "awaiting_asin"].entries()) await insert(i + 1, status);
      assert.equal((await recoverInFlightSubmissions()).failed, 3);
      assert.ok((await rows()).every(r => r.status === "failed" && r.response.serverRestarted));
      assert.equal(notices.length, 3);
      assert.equal(requests, 0);
    });
    await t.test("saved status URL resumes and persists returned ASIN", async () => {
      await reset(); await insert(1, "awaiting_asin", { statusUrl: base + "/status/1" });
      assert.equal((await recoverInFlightSubmissions()).resumed, 1);
      for (let i = 0; i < 100 && notices.length === 0; i++) await new Promise(r => setTimeout(r, 20));
      const [row] = await rows();
      assert.equal(row.status, "submitted");
      assert.equal(row.external_id, "B0TEST0001");
      assert.equal(row.listing_url, "https://www.amazon.com/dp/B0TEST0001");
      assert.equal(requests, 1); assert.equal(notices.length, 1);
    });
    await t.test("repeat sweeps do not re-notify recovered rows", async () => {
      await reset(); await insert(1, "uploading");
      await recoverInFlightSubmissions();
      const before = await rows();
      assert.deepEqual(await recoverInFlightSubmissions(), { resumed: 0, failed: 0 });
      assert.deepEqual(await rows(), before); assert.equal(notices.length, 1);
    });
    await t.test("terminal states remain unchanged", async () => {
      await reset();
      for (const [i, status] of ["submitted", "failed", "cancelled", "manual_review"].entries()) await insert(i + 1, status);
      const before = await rows();
      assert.deepEqual(await recoverInFlightSubmissions(), { resumed: 0, failed: 0 });
      assert.deepEqual(await rows(), before); assert.equal(notices.length, 0);
    });
    await t.test("missing bridge configuration fails pending status URL without network", async () => {
      await reset(); globalThis.__recoveryFixture.base = "";
      await insert(1, "awaiting_asin", { statusUrl: base + "/status/1" });
      assert.equal((await recoverInFlightSubmissions()).failed, 1);
      assert.equal((await rows())[0].status, "failed");
      assert.equal(requests, 0); assert.equal(notices.length, 1);
    });
  } finally {
    await client.query("ROLLBACK");
    client.release(); await pool.end();
    await new Promise(resolve => bridge.close(resolve));
    delete globalThis.__recoveryFixture;
    await rm(dir, { recursive: true, force: true });
  }
});
