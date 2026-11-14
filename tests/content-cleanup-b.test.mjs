import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { inventory, compileHandler } from "./security-route-inventory.mjs";
const routes = inventory();
test("What's New has a registered signed-in route", () => {
  assert.match(fs.readFileSync("client/src/App.tsx", "utf8"), /<Route path="\/whats-new" component=\{WhatsNew\}/);
  assert.match(fs.readFileSync("client/src/App.tsx", "utf8"), /<Route path="\/tag-intelligence-dashboard" component=\{TagIntelligenceDashboard\}/);
  assert.match(fs.readFileSync("client/src/pages/home.tsx", "utf8"), /href=\{`\/books\/\$\{book.id\}\/read`\}/);
});
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } });
function handler(path, method, deps) {
  return compileHandler(routes.find(r => r.path === path && r.method === method).handlers.at(-1), deps);
}
test("Writing Goals uses session identity for local and OIDC logins, not supplied owner", async () => {
  const calls = [];
  const storage = { getWritingGoals: async id => { calls.push(id); return []; }, createWritingGoal: async value => value };
  const deps = { storage, getAuthenticatedUser: req => ({ id: req.user.id || req.user.claims.sub }) };
  for (const user of [{ id: "local" }, { claims: { sub: "oidc" } }]) {
    const res = response();
    await handler("/api/writing-goals", "GET", deps)({ user }, res);
    assert.equal(res.code, 200);
    const created = response();
    await handler("/api/writing-goals", "POST", deps)({ user, body: { userId: "forged", title: "Goal" } }, created);
    assert.equal(created.body.userId, user.id || user.claims.sub);
  }
  assert.deepEqual(calls, ["local", "oidc"]);
});
test("Writing Goals updates cannot change another user's goal", async () => {
  const res = response();
  await handler("/api/writing-goals/:goalId", "PUT", {
    getAuthenticatedUser: () => ({ id: "owner" }),
    storage: { getWritingGoals: async () => [], updateWritingGoal: () => assert.fail("must not write") },
  })({ params: { goalId: "77" }, body: {} }, res);
  assert.equal(res.code, 404);
});
test("Reading Stats consumes actual driver rows rather than iterating the result object", async () => {
  const results = [{ rows: [{ books_read: "2", monthly_progress: "1", in_progress: "3", chapters_read: "9" }] },
    { rows: [{ genre: "fiction" }] }, { rows: [] }];
  const res = response();
  await handler("/api/reading/stats", "GET", {
    db: { execute: async () => results.shift() }, sql: () => ({}),
  })({ user: { id: "owner" } }, res);
  assert.equal(res.code, 200);
  assert.equal(res.body.booksRead, 2);
  assert.equal(res.body.chaptersRead, 9);
  assert.equal(res.body.favoriteGenre, "fiction");
});
test("Empty Discover search returns a friendly empty result without querying", async () => {
  const res = response();
  await handler("/api/search", "GET", { storage: { globalSearch: () => assert.fail("no query") } })({ query: { q: "" } }, res);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body.books, []);
  assert.match(res.body.message, /search term/);
});
test("Reading Analytics ignores supplied identities and queries only the session owner", async () => {
  const bindings = [];
  const results = [{ rows: [{}] }, { rows: [] }, { rows: [] }];
  const req = { user: { id: "session-owner" }, query: { userId: "other-user" }, body: { userId: "other-user" } };
  const res = response();
  await handler("/api/reading/stats", "GET", {
    db: { execute: async () => results.shift() },
    sql: (_strings, ...values) => { bindings.push(values); return {}; },
  })(req, res);
  assert.equal(res.code, 200);
  assert.equal(bindings.length, 3);
  for (const values of bindings) {
    assert.ok(values.includes("session-owner"));
    assert.ok(!values.includes("other-user"));
  }
  assert.equal(res.body.readingGoal, undefined);
  await handler("/api/reading-progress", "GET", {
    storage: { getUserReadingProgress: async id => {
      assert.equal(id, "session-owner");
      return [];
    } },
  })(req, response());
});
