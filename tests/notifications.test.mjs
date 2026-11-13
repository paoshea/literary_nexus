import { test } from "node:test";
import assert from "node:assert/strict";
import { notificationFixture, assertNotificationSchemaMatches } from "./notification-fixture.mjs";
import { normalizeNotification, notificationId, writeNotification } from "../server/notification-writer.ts";
import { realNotificationStorage, writerSites, executeWriter, realMethod, executeNotificationRoute } from "./notification-writer-paths.mjs";
import { notifications } from "../shared/schema.ts";
import { and, eq, desc } from "drizzle-orm";

test("notification write paths use exact live DDL without persistent writes", async t => {
  const fixture = await notificationFixture();
  const { db, client } = fixture;
  const storage = realNotificationStorage(db);
  try {
    await t.test("schema columns, defaults, constraints and indexes match live notifications", () =>
      assertNotificationSchemaMatches(fixture));
    await t.test("normalizer ignores IDs, accepts either text field and gives content precedence", async () => {
      for (const input of [
        { message: "Message only" }, { content: "Content only" },
        { content: "Canonical", message: "Other" }, { content: "", message: "Fallback" },
      ]) {
        const saved = await storage.createNotification({ userId: "fixture", type: "test", title: "Test", id: "never-insert-this", ...input });
        assert.equal(typeof saved.id, "number");
        assert.equal(saved.content, input.content || input.message);
        assert.equal(saved.message, saved.content);
      }
      assert.throws(() => normalizeNotification({ userId: "fixture", type: "test", title: "Test" }));
      for (const bad of ["uuid", "0", "-1", "1.5", "2147483648"])
        assert.throws(() => notificationId(bad));
    });
    const sites = writerSites();
    assert.ok(sites.length >= 45, "Writer inventory unexpectedly shrank");
    for (const site of sites) await t.test(`writer: ${site.file}:${site.name}:${site.line}`, async () => {
      const before = Number((await client.query("SELECT count(*) FROM pg_temp.notifications")).rows[0].count);
      await executeWriter(site, db, storage);
      const after = await client.query("SELECT * FROM pg_temp.notifications ORDER BY id DESC LIMIT 1");
      const row = after.rows[0];
      assert.equal(Number((await client.query("SELECT count(*) FROM pg_temp.notifications")).rows[0].count), before + 1);
      assert.equal(typeof row.id, "number");
      assert.ok(row.content.trim());
      assert.equal(row.message, row.content);
      if (site.file === "server/seed-writing-analytics.ts")
        assert.deepEqual(row.metadata, { source: "writing-history" });
    });
    await t.test("real storage and service readers return numeric IDs and canonical text; ownership enforced", async () => {
      const row = await storage.createNotification({ userId: "fixture", type: "test", title: "Read", content: "Visible" });
      await storage.markNotificationAsRead(String(row.id), "other");
      assert.equal((await client.query("SELECT is_read FROM pg_temp.notifications WHERE id=$1", [row.id])).rows[0].is_read, false);
      await storage.markNotificationAsRead(row.id, "fixture");
      assert.equal((await client.query("SELECT is_read FROM pg_temp.notifications WHERE id=$1", [row.id])).rows[0].is_read, true);
      const records = await storage.getUserNotifications("fixture", 1000, 0);
      assert.ok(records.every(r => typeof r.id === "number" && r.content === r.message));
      await client.query("INSERT INTO pg_temp.notifications (user_id,type,title,content) VALUES ('fixture','legacy','Legacy','Legacy content')");
      assert.equal((await storage.getUserNotifications("fixture", 1000, 0)).find(r => r.type === "legacy").message, "Legacy content");
      const serviceRead = realMethod("server/notification-service.ts", "getUserNotifications",
        { db, notifications, eq, and, desc }, ["userId", "limit", "offset"]);
      assert.ok((await serviceRead("fixture", 1000, 0)).every(r => typeof r.id === "number" && r.message));
    });
    for (const [route, body, expected] of [
      ["/api/test/family-book-notification", { userId: "fixture", contributorName: "Reader", quoteText: "A quote", bookTitle: "Book" }, /Reader.*A quote/],
      ["/api/test/signup-notification", { id: "fixture", email: "fixture@example.invalid" }, /fixture@example.invalid/],
      ["/api/test/notification", { userId: "fixture", type: "new_event" }, /new_event/],
    ]) await t.test(`service route: ${route} writes real normalized notification`, async () => {
      const result = await executeNotificationRoute(route, body, db);
      assert.equal(result.status, 200);
      const { rows } = await client.query("SELECT * FROM pg_temp.notifications ORDER BY id DESC LIMIT 1");
      assert.match(rows[0].content, expected);
      assert.equal(rows[0].message, rows[0].content);
      if (route !== "/api/test/notification") {
        const invalid = await executeNotificationRoute(route, {}, db);
        assert.equal(invalid.status, 400);
      }
    });
  } finally { await fixture.close(); }
});
