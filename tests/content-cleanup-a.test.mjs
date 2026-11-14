import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { inventory, compileHandler } from "./security-route-inventory.mjs";
const routes = inventory();
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
const get = (path, method = "GET", deps = {}) => compileHandler(routes.find(r => r.path === path && r.method === method).handlers.at(-1), deps);
test("Retired author analytics returns 410 without querying or importing providers", async () => {
  const res = response();
  await get("/api/author-analytics")({}, res);
  assert.equal(res.code, 410);
});
test("Marketplace purchase is unavailable before any payment provider call", async () => {
  for (const path of ["/api/marketplace/purchase/:bookId", "/items/:id/purchase"]) {
    const res = response();
    const route = routes.find(r => r.path === path && r.method === "POST");
    await compileHandler(route.handlers[0], {})({}, res);
    assert.equal(res.code, 501);
    assert.equal(res.body.status, "coming_soon");
  }
});
test("Analytics rejects normal users and never substitutes historical fake figures", async () => {
  for (const user of [{ id: "normal" }, { id: "owner", platformRole: "platform_owner" }]) {
    const res = response();
    await get("/api/analytics/comprehensive", "GET", { getAuthenticatedUser: () => user })({}, res);
    assert.equal(res.code, user.platformRole ? 200 : 403);
    if (user.platformRole) assert.deepEqual(res.body, { status: "no_data", message: "No verified historical analytics data yet." });
  }
  const route = routes.find(r => r.path === "/api/analytics/comprehensive");
  assert.doesNotMatch(route.source, /monthlyTrends|45230|dailyActiveUsers/);
});
test("Fake server voice routes are blocked before their provider handlers", () => {
  const source = fs.readFileSync("server/routes/ai-systems-routes.ts", "utf8");
  assert.ok(source.indexOf("router.use(['/voice', '/voice-learning', '/voice-reading']") < source.indexOf("router.get('/voice/audiobooks"));
  assert.match(source, /res.status\(501\)/);
});
test("Legacy platform and revenue metrics expose no fabricated history", async () => {
  for (const path of ["/api/analytics/platform-metrics", "/api/analytics/revenue"]) {
    const res = response();
    await get(path, "GET", { getAuthenticatedUser: () => ({ platformRole: "platform_owner" }) })({}, res);
    assert.equal(res.body.status, "no_data");
    assert.deepEqual(Object.keys(res.body).sort(), ["message", "status"]);
    const denied = response();
    await get(path, "GET", { getAuthenticatedUser: () => ({ id: "normal" }) })({}, denied);
    assert.equal(denied.code, 403);
  }
});
test("Co-reading queries use the existing cover-image column in all four paths", () => {
  const source = fs.readFileSync("server/storage.ts", "utf8");
  assert.doesNotMatch(source, /b\.cover_image\b/);
  assert.equal((source.match(/b\.cover_image_url as book_cover/g) || []).length, 4);
});
