import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tagResponseList, tagClusterResponse } from "../lib/tag-responses";
test("Tag Analysis unwraps the registered API envelope before filtering", () => {
  const rows = [{ name: "fiction", category: "genre" }];
  assert.deepEqual(tagResponseList({ tags: rows, total: 1 }, "tags").filter(t => t.name.includes("fiction")), rows);
  assert.deepEqual(tagResponseList(rows, "tags"), rows);
  assert.throws(() => tagResponseList({ error: "unavailable" }, "tags"), /Invalid/);
});
test("Tag Analysis renders the registered cluster tags and parent without crashing", () => {
  const result = tagClusterResponse({ clusters: [{ theme: "Genre", tags: ["fiction"], parentTag: "fiction" }] });
  assert.deepEqual(result.clusters[0].cluster.slice(0, 5), ["fiction"]);
  assert.equal(result.clusters[0].suggestedParentTag, "fiction");
});
test("Legacy authentication links redirect rather than rendering missing pages", () => {
  const app = readFileSync("client/src/App.tsx", "utf8");
  assert.match(app, /path === "\/login" \|\| path === "\/auth-register"/);
  assert.match(app, /isAuthenticated \? "\/" : path === "\/login" \? "\/auth\/login" : "\/auth\/register"/);
});
