import test from "node:test";
import assert from "node:assert/strict";
import { inventory, compileHandler } from "./security-route-inventory.mjs";
test("Named tag analytics bypasses the earlier numeric tag handler", async () => {
  const route = inventory().find(r => r.path === "/api/tags/:id" && r.method === "GET");
  let nextValue;
  await compileHandler(route.handlers.at(-1), {})(
    { params: { id: "analytics" } },
    { status() { assert.fail("named analytics must not be treated as a numeric id"); } },
    value => { nextValue = value; },
  );
  assert.equal(nextValue, "route");
});
