import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { once } from "node:events";
import express from "express";
import ts from "typescript";
import { build } from "esbuild";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { drizzle } from "drizzle-orm/neon-serverless";
import { eq, and } from "drizzle-orm";
import * as schema from "../shared/schema.ts";
import { literaryTemplates } from "../server/seed-cv-templates.ts";
import { planTemplateRepairs } from "../scripts/repair-cv-templates.ts";
import { inventory } from "./security-route-inventory.mjs";

test("CV repair is exact-match, idempotent and preserves real line breaks", () => {
  for (const [i, t] of literaryTemplates.entries()) {
    let historical = t.latexTemplate;
    if (i === 0) historical = historical.replace(String.raw`\usepackage{hyperref}`,
      String.raw`\usepackage{titlesec}` + "\n" + String.raw`\usepackage{enumitem}` + "\n" + String.raw`\usepackage{hyperref}`)
      .replace(String.raw`\setlength{\parindent}{0pt}`,
        String.raw`\titleformat{\section}{\large\bfseries}{}{0em}{}[\titlerule]` + "\n" + String.raw`\setlist[itemize]{leftmargin=*}`);
    if (i === 1) historical = historical.replace(String.raw`\usepackage[margin=0.75in]{geometry}`,
      String.raw`\usepackage[margin=0.75in]{geometry}` + "\n" + String.raw`\usepackage{titlesec}` + "\n" + String.raw`\usepackage{enumitem}`);
    const row = { id: i + 1, template_key: t.templateKey, latex_template: historical.replace(/\\/g, "\\\\") };
    const [p] = planTemplateRepairs([row]);
    assert.equal(p.status, "repair");
    assert.equal(p.after, t.latexTemplate);
    assert.equal(planTemplateRepairs([{ ...row, latex_template: p.after }])[0].status, "already-correct");
    assert.equal(planTemplateRepairs([{ ...row, latex_template: row.latex_template + "\n% customization" }])[0].status, "customized-skip");
    assert.match(p.after, /^\\documentclass/m);
  }
  assert.ok(literaryTemplates[0].latexTemplate.includes(String.raw`\\[0.5em]`));
  assert.ok(literaryTemplates[0].latexTemplate.includes(String.raw`\section*{Awards \& Recognition}`));
});

test("POST /api/cv/documents/:id/generate compiles every seeded template to PDF", async t => {
  if (process.env.NODE_ENV === "production") throw Error("Development tests only");
  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  const root = fs.mkdtempSync(path.resolve(".local/cv-download-test-"));
  let server;
  try {
    await client.query("BEGIN");
    // Copy column types/constraints, not public sequence defaults or foreign keys.
    for (const table of ["cv_templates", "cv_documents", "cv_generation_logs"])
      await client.query(`CREATE TEMP TABLE ${table} (LIKE public.${table}) ON COMMIT DROP`);
    await client.query("CREATE TEMP SEQUENCE cv_test_log_ids");
    await client.query("ALTER TABLE pg_temp.cv_generation_logs ALTER COLUMN id SET DEFAULT nextval('pg_temp.cv_test_log_ids')");
    const db = drizzle({ client, schema });
    globalThis.__cvDownloadDb = db;
    const outfile = path.join(root, "service.mjs");
    await build({
      entryPoints: ["server/cv-service.ts"], outfile, bundle: true, platform: "node",
      format: "esm", packages: "external", define: { "process.cwd": "__testCwd" },
      banner: { js: `const __testCwd = () => ${JSON.stringify(root)};` },
      plugins: [{
        name: "isolated-cv-database",
        setup(b) {
          b.onResolve({ filter: /^\.\/db$/ }, () => ({ path: "db", namespace: "test-db" }));
          b.onLoad({ filter: /.*/, namespace: "test-db" }, () => ({ contents: "export const db=globalThis.__cvDownloadDb;", loader: "js" }));
        },
      }],
    });
    const { CVService } = await import(pathToFileURL(outfile));
    const storage = { async getCVDocument(id, owner) {
      const [doc] = await db.select().from(schema.cvDocuments).where(and(eq(schema.cvDocuments.id, id), eq(schema.cvDocuments.userId, owner)));
      return doc;
    } };
    const route = inventory().find(r => r.method === "POST" && r.path === "/api/cv/documents/:id/generate");
    assert.ok(route);
    const app = express();
    const source = route.source.replace("const { CVService } = await import('./cv-service');", "");
    assert.notEqual(source, route.source, "Route import changed: update fixture rather than silently skipping the real service");
    new Function("app", "isAuthenticated", "storage", "CVService",
      ts.transpile(source, { target: ts.ScriptTarget.ES2022 }))(app, (req, res, next) => {
        if (!req.headers["x-fixture-user"]) return res.sendStatus(401);
        req.user = { id: req.headers["x-fixture-user"], subscriptionTier: "founders" };
        next();
      }, storage, CVService);
    server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const post = (id, user = "synthetic-owner") => fetch(`http://127.0.0.1:${server.address().port}/api/cv/documents/${id}/generate`,
      { method: "POST", headers: user ? { "x-fixture-user": user } : {} });
    const contentData = { personalInfo: { fullName: "Synthetic Example", email: "fixture@example.invalid", phone: "", location: "Example" },
      summary: "Synthetic CV only.", publications: [], awards: [], experience: [], education: [], skills: ["Writing"] };
    for (const [i, template] of literaryTemplates.entries()) {
      await t.test(template.name, async () => {
        const id = i + 1;
        await db.insert(schema.cvTemplates).values({ ...template, id });
        await db.insert(schema.cvDocuments).values({ id, userId: "synthetic-owner", templateId: id, title: "Synthetic", contentData, customization: {}, generationCount: 0 });
        assert.equal((await post(id, null)).status, 401);
        assert.equal((await post(id, "other-user")).status, 404);
        const response = await post(id);
        const body = await response.json();
        assert.equal(response.status, 200, body.message);
        const pdf = fs.readFileSync(path.join(root, "server/public", body.pdfPath));
        assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
        assert.ok(pdf.length > 1000);
        const doc = await storage.getCVDocument(id, "synthetic-owner");
        assert.equal(doc.status, "completed");
        assert.deepEqual(doc.contentData, contentData);
        const logs = await client.query("SELECT status FROM pg_temp.cv_generation_logs WHERE cv_document_id=$1 ORDER BY id", [id]);
        assert.deepEqual(logs.rows.map(r => r.status), ["started", "success"]);
      });
    }
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await client.query("ROLLBACK");
    client.release();
    await pool.end();
    delete globalThis.__cvDownloadDb;
    fs.rmSync(root, { recursive: true, force: true });
  }
});
