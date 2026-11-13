import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createServer } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { notificationFixture } from "./notification-fixture.mjs";
import { realNotificationStorage } from "./notification-writer-paths.mjs";

test("KDP restart recovery persists actual notifications in exact-DDL temporary table", async t => {
  const fixture = await notificationFixture();
  const { client, db } = fixture;
  const dir = await mkdtemp(path.resolve(".local/notification-kdp-"));
  const bridge = createServer((_req, res) => {
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ status: "completed", asin: "B0NOTIFY01" }));
  });
  await new Promise(resolve => bridge.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${bridge.address().port}`;
  globalThis.__notificationRecovery = {
    db, storage: { ...realNotificationStorage(db), getAuthorNotificationSettings: async () => null },
  };
  try {
    await client.query("CREATE TEMP TABLE books (id integer, title text) ON COMMIT DROP");
    await client.query("INSERT INTO pg_temp.books VALUES (1, 'Notification recovery fixture')");
    // No copied defaults: explicit IDs below never advance public sequences.
    await client.query("CREATE TEMP TABLE book_distribution_submissions (LIKE public.book_distribution_submissions) ON COMMIT DROP");
    const outfile = path.join(dir, "recovery.mjs");
    await build({
      entryPoints: ["server/distributionPartners.ts"], outfile, bundle: true,
      platform: "node", format: "esm", packages: "external",
      define: {
        "process.env.AMAZON_KDP_API_BASE": JSON.stringify(base),
        "process.env.AMAZON_KDP_BRIDGE_API_KEY": '""',
        "process.env.AMAZON_KDP_POLL_INTERVAL_MS": '"10"',
        "process.env.AMAZON_KDP_POLL_TIMEOUT_MS": '"2000"',
      },
      plugins: [{
        name: "isolate-kdp-dependencies",
        setup(b) {
          const stubs = {
            "./db": "export const db=globalThis.__notificationRecovery.db;",
            "./storage": "export const storage=globalThis.__notificationRecovery.storage;",
            "./selfPublishing": "export const SelfPublishingService={};",
            "./secrets-vault": "export const decryptSecret=()=>{throw Error('unexpected secret access')}; export const isEncryptedSecret=()=>false;",
            "./email-service": "export const emailService={sendPartnerPublishFailure:()=>{throw Error('unexpected email')}};",
          };
          b.onResolve({ filter: /^\.\// }, args => args.path in stubs ? { path: args.path, namespace: "stub" } : undefined);
          b.onLoad({ filter: /.*/, namespace: "stub" }, args => ({ contents: stubs[args.path], loader: "js" }));
        },
      }],
    });
    const { recoverInFlightSubmissions } = await import(pathToFileURL(outfile));
    const insert = (id, status, response = {}) => client.query(
      "INSERT INTO pg_temp.book_distribution_submissions (id,user_id,book_id,partner,status,response,created_at,updated_at) VALUES ($1,'fixture',1,'amazon_kdp',$2,$3,now(),now())",
      [id, status, JSON.stringify(response)]);
    await t.test("orphaned restart states create persisted failure notifications exactly once", async () => {
      for (const [i, status] of ["uploading", "pending", "awaiting_asin"].entries()) await insert(i + 1, status);
      assert.equal((await recoverInFlightSubmissions()).failed, 3);
      const { rows } = await client.query("SELECT * FROM pg_temp.notifications ORDER BY id");
      assert.equal(rows.length, 3);
      for (const row of rows) {
        assert.equal(typeof row.id, "number");
        assert.equal(row.type, "amazon_kdp_publish_failed");
        assert.match(row.content, /restarted/);
        assert.equal(row.content, row.message);
      }
      await recoverInFlightSubmissions();
      assert.equal((await client.query("SELECT count(*) FROM pg_temp.notifications")).rows[0].count, "3");
    });
    await t.test("resumed fake-bridge ASIN creates persisted success notification", async () => {
      await insert(4, "awaiting_asin", { statusUrl: base + "/status/4" });
      assert.equal((await recoverInFlightSubmissions()).resumed, 1);
      let rows = [];
      for (let i = 0; i < 100; i++) {
        rows = (await client.query("SELECT * FROM pg_temp.notifications WHERE type='amazon_kdp_publish_success'")).rows;
        if (rows.length) break;
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      assert.equal(rows.length, 1);
      assert.match(rows[0].content, /B0NOTIFY01/);
      assert.equal(rows[0].content, rows[0].message);
      assert.equal((await client.query("SELECT external_id FROM pg_temp.book_distribution_submissions WHERE id=4")).rows[0].external_id, "B0NOTIFY01");
    });
  } finally {
    await fixture.close();
    await new Promise(resolve => bridge.close(resolve));
    delete globalThis.__notificationRecovery;
    await rm(dir, { recursive: true, force: true });
  }
});
