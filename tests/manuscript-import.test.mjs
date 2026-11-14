import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { once } from "node:events";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { parseManuscript, MAX_MANUSCRIPT_BYTES } from "../shared/manuscript.ts";
import { ManuscriptImport } from "../server/manuscript-import.ts";
import { registerManuscriptRoutes } from "../server/manuscript-routes.ts";
import { UploadStorage } from "../server/upload-storage.ts";

const source = {
  fileName: "manuscript.md", splitMode: "auto",
  text: "# My manuscript\n\nPreface retained.\n\n## Chapter 1: Begin\n\nFirst words.\n\n## Chapter 2: End\n\nFinal words.\n",
};

test("manuscript splitting retains every character, front matter and fenced headings", () => {
  const parsed = parseManuscript(source);
  assert.equal(parsed.chapters.length, 3);
  assert.equal(parsed.chapters[0].title, "Front matter");
  assert.equal(parsed.chapters.map(c => c.content).join(""), source.text);
  const fenced = { ...source, text: "# A\nWords\n```\n# Not a chapter\n```\n# B\nLast\n", splitMode: "h1" };
  assert.equal(parseManuscript(fenced).chapters.length, 2);
  assert.equal(parseManuscript(fenced).chapters.map(c => c.content).join(""), fenced.text);
  assert.equal(parseManuscript({ ...source, splitMode: "single" }).chapters.length, 1);
  assert.equal(parseManuscript({ ...source, splitMode: "h2" }).chapters.length, 3);
  const txt = parseManuscript({ fileName: "draft.txt", splitMode: "auto", text: "\uFEFFChapter 1\r\nAlpha\r\nChapter 2\r\nBeta" });
  assert.equal(txt.chapters.length, 2);
  assert.equal(txt.sourceFormat, "txt");
  assert.equal(txt.chapters.map(c => c.content).join(""), "Chapter 1\nAlpha\nChapter 2\nBeta");
});

test("manuscript parser rejects unsupported, binary, empty, oversized and excessive splits", () => {
  for (const changed of [
    { fileName: "draft.pdf" }, { fileName: "../draft.md" }, { text: " \n " },
    { text: "abc\0def" }, { text: "a".repeat(MAX_MANUSCRIPT_BYTES + 1) },
    { splitMode: "invalid" }, { text: Array.from({ length: 501 }, (_, i) => `# Chapter ${i + 1}\nText`).join("\n"), splitMode: "h1" },
  ]) assert.throws(() => parseManuscript({ ...source, ...changed }));
});

test("private manuscript source storage uses environment and owner isolation", async () => {
  const objects = new Map();
  const client = {
    async uploadFromText(key, text) { objects.set(key, text); return { ok: true }; },
    async exists(key) { return { ok: true, value: objects.has(key) }; },
    async downloadAsBytes(key) { return { ok: true, value: [Buffer.from(objects.get(key))] }; },
    async delete(key) { objects.delete(key); return { ok: true }; },
  };
  const dev = new UploadStorage(client, "development");
  const prod = new UploadStorage(client, "production");
  const filename = "11111111-1111-1111-1111-111111111111.md";
  await dev.saveText("owner", filename, source.text);
  assert.equal((await dev.read("owner", filename)).toString(), source.text);
  assert.equal(await dev.read("other", filename), null);
  assert.equal(await prod.read("owner", filename), null);
  await dev.remove("owner", filename);
  assert.equal(objects.size, 0);
});

test("real temporary-table manuscript import and owner-only draft preview", async t => {
  assert.notEqual(process.env.NODE_ENV, "production");
  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  const objects = new Map();
  let failStorage = false;
  let failSecondInsert = false;
  let inserts = 0;
  const connection = {
    async query(sql, params) {
      if (sql.startsWith("INSERT INTO chapters") && failSecondInsert && ++inserts === 2) throw new Error("Simulated insert failure");
      return client.query(sql, params);
    },
    release() {},
  };
  const files = {
    async saveText(user, filename, text) {
      if (failStorage) throw new Error("Simulated storage failure");
      objects.set(`${user}/${filename}`, text);
    },
    async remove(user, filename) { objects.delete(`${user}/${filename}`); },
  };
  const service = new ManuscriptImport(async () => connection, files);
  const app = express();
  app.use(express.json({ limit: "10mb" }));
  let identity = "owner";
  const auth = (req, res, next) => { if (!identity) return res.sendStatus(401); req.user = { id: identity }; next(); };
  registerManuscriptRoutes(app, auth, service);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}/api/books/1`;
  const request = (route, body) => fetch(base + route, { method: body ? "POST" : "GET", headers: { "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) });
  try {
    // Copy live shapes but never use persistent sequences or write public rows.
    for (const table of ["books", "chapters"]) {
      await client.query(`CREATE TEMP TABLE ${table} (LIKE public.${table} INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)`);
      await client.query(`CREATE TEMP SEQUENCE ${table}_manuscript_seq`);
      await client.query(`ALTER TABLE pg_temp.${table} ALTER COLUMN id SET DEFAULT nextval('pg_temp.${table}_manuscript_seq')`);
    }
    await client.query("SET search_path TO pg_temp");
    await client.query(`INSERT INTO books (id,title,author,author_user_id,isbn) VALUES (1,'<script>private</script>','Fixture','owner','fixture-isbn')`);

    await t.test("anonymous 401; other owner 404 on every endpoint with zero writes", async () => {
      for (const who of ["", "other"]) {
        identity = who;
        for (const [route, body] of [["/manuscript/preview", source], ["/manuscript/import", source], ["/preview/html", undefined]]) {
          assert.equal((await request(route, body)).status, who ? 404 : 401);
        }
      }
      identity = "owner";
      assert.equal((await client.query("SELECT count(*)::int n FROM chapters")).rows[0].n, 0);
      assert.equal(objects.size, 0);
    });
    await t.test("empty owner preview is actionable, not a generic fetch error", async () => {
      const response = await request("/preview/html");
      assert.equal(response.status, 422);
      assert.equal((await response.json()).code, "NO_CHAPTERS");
    });
    let preview;
    await t.test("preview is read-only and save is atomic, append-only, unpublished and source-preserving", async () => {
      preview = await (await request("/manuscript/preview", source)).json();
      assert.equal(objects.size, 0);
      assert.equal(preview.nextChapterNumber, 1);
      assert.equal(preview.chapters.length, 3);
      const input = { ...source, revision: preview.revision, titles: preview.chapters.map(c => c.title), userId: "other", isPublished: true };
      const response = await request("/manuscript/import", input);
      assert.equal(response.status, 200);
      const result = await response.json();
      assert.equal(result.chapters.length, 3);
      assert.ok(result.chapters.every(c => c.isPublished === false));
      assert.deepEqual(result.chapters.map(c => c.chapterNumber), [1, 2, 3]);
      assert.equal([...objects.values()][0], source.text);
      assert.equal((await client.query("SELECT content FROM chapters ORDER BY chapter_number")).rows.map(c => c.content).join(""), source.text);
      const repeated = await (await request("/manuscript/import", input)).json();
      assert.equal(repeated.replayed, true);
      assert.equal(objects.size, 1);
      assert.equal((await client.query("SELECT count(*)::int n FROM chapters")).rows[0].n, 3);
      const stale = await request("/manuscript/import", { ...input, titles: ["Changed", "Two", "Three"] });
      assert.equal(stale.status, 409);
    });
    await t.test("private HTML includes drafts, escapes HTML and does not publish them", async () => {
      await client.query("UPDATE chapters SET title=$1,content=$2 WHERE chapter_number=2", ["<img onerror='bad'>", "<script>evil()</script>\nDraft words"]);
      const response = await request("/preview/html");
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("x-book-draft-count"), "3");
      assert.match(response.headers.get("cache-control"), /no-store/);
      const html = await response.text();
      assert.match(html, /Draft words/);
      assert.ok(!html.includes("<script>evil()"));
      assert.ok(!html.includes("<img onerror"));
      assert.match(html, /default-src 'none'/);
      assert.equal((await client.query("SELECT count(*)::int n FROM chapters WHERE is_published")).rows[0].n, 0);
    });
    await t.test("storage or later insert failure leaves existing chapters intact and removes staged source", async () => {
      const fresh = await service.preview(1, "owner", source);
      const input = { ...source, revision: fresh.revision, titles: fresh.chapters.map(c => c.title) };
      failStorage = true;
      await assert.rejects(service.import(1, "owner", input), /storage failure/);
      failStorage = false;
      failSecondInsert = true;
      await assert.rejects(service.import(1, "owner", input), /insert failure/);
      failSecondInsert = false;
      assert.equal(objects.size, 1);
      assert.equal((await client.query("SELECT count(*)::int n FROM chapters")).rows[0].n, 3);
      const result = await service.import(1, "owner", input);
      assert.deepEqual(result.chapters.map(c => c.chapterNumber), [4, 5, 6]);
      assert.equal(objects.size, 2);
    });
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
    client.release();
    await pool.end();
  }
});
