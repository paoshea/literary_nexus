import test from "node:test";
import assert from "node:assert/strict";
import { inventory, compileHandler } from "./security-route-inventory.mjs";
test("Community challenges apply a future end-date filter without modifying rows", async () => {
  const route = inventory().find(r => r.path === "/api/community-challenges" && r.method === "GET");
  let query;
  const res = { json(body) { this.body = body; }, status() { return this; } };
  await compileHandler(route.handlers.at(-1), {
    db: { execute: async sql => { query = sql; return { rows: [] }; } },
    sql: strings => strings.join("?"),
  })({}, res);
  assert.match(query, /rc\.is_active = true AND rc\.end_date > NOW\(\)/);
  assert.doesNotMatch(query, /UPDATE|DELETE|INSERT/);
  assert.deepEqual(res.body, []);
});
