import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { notificationFixture } from "./notification-fixture.mjs";
import { realNotificationStorage } from "./notification-writer-paths.mjs";

test("actual notification router accepts legacy and canonical bodies and validates integer IDs", async () => {
  const fixture = await notificationFixture();
  const dir = await mkdtemp(path.resolve(".local/notification-http-"));
  globalThis.__notificationHttpStorage = realNotificationStorage(fixture.db);
  let server;
  try {
    const outfile = path.join(dir, "router.mjs");
    await build({
      entryPoints: ["server/routes/notifications.ts"], outfile, bundle: true,
      platform: "node", format: "esm", packages: "external",
      plugins: [{
        name: "real-storage-methods-on-temp-connection",
        setup(b) {
          b.onResolve({ filter: /^\.\.\/storage$/ }, () => ({ path: "storage", namespace: "fixture" }));
          b.onLoad({ filter: /.*/, namespace: "fixture" }, () => ({
            contents: "export class DatabaseStorage { constructor(){ return globalThis.__notificationHttpStorage; } }", loader: "js",
          }));
        },
      }],
    });
    const app = express();
    app.use(express.json());
    // Test-only authentication; not added to application code.
    app.use((req, _res, next) => { req.user = { id: "fixture" }; next(); });
    app.use((await import(pathToFileURL(outfile))).default);
    server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const fields of [{ content: "Canonical body" }, { message: "Legacy body" }]) {
      const response = await fetch(base + "/api/notifications", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ userId: "fixture", title: "API", type: "test", id: "discard-client-id", ...fields }),
      });
      assert.equal(response.status, 200);
      const { notification } = await response.json();
      assert.equal(typeof notification.id, "number");
      assert.equal(notification.content, fields.content || fields.message);
      assert.equal(notification.message, notification.content);
      assert.equal((await fetch(`${base}/api/notifications/${notification.id}/read`, { method: "POST" })).status, 200);
    }
    assert.equal((await fetch(base + "/api/notifications/not-a-number/read", { method: "POST" })).status, 400);
    const records = await (await fetch(base + "/api/notifications")).json();
    assert.equal(records.length, 2);
    assert.ok(records.every(row => row.isRead && typeof row.id === "number" && row.content === row.message));
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await fixture.close();
    delete globalThis.__notificationHttpStorage;
    await rm(dir, { recursive: true, force: true });
  }
});
