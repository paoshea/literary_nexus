import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { auditAppLinks } from "../scripts/audit-app-links.mjs";
import { LEGACY_APP_LINKS, legacyAppDestination } from "../client/src/lib/legacy-app-links.ts";

test("literal and templated internal links resolve to a route, guarded alias, or explicit unavailable notice", () => {
  const result = auditAppLinks();
  assert.ok(result.files > 100);
  assert.ok(result.links > 100);
  assert.deepEqual(result.missing, []);
});

test("renamed routes preserve book identity and never redirect externally", () => {
  for (const [from, to] of Object.entries(LEGACY_APP_LINKS)) {
    assert.equal(legacyAppDestination(from), to);
    assert.ok(to.startsWith("/") && !to.startsWith("//"));
  }
  assert.equal(legacyAppDestination("/book/79"), "/book-reader/79");
  assert.equal(legacyAppDestination("/book-collaboration/79"), "/book-collaborate/79");
  assert.equal(legacyAppDestination("/books/79/chapters"), "/book-editor/79");
  assert.equal(legacyAppDestination("/community/79"), "/community-forum");
  assert.equal(legacyAppDestination("/book/79/view"), null);
  assert.equal(legacyAppDestination("/book/not-an-id"), null);
  assert.equal(legacyAppDestination("https://external.invalid"), null);
});

test("parameterized destinations agree with their consumers and unavailable actions do not navigate", async () => {
  const app = await readFile("client/src/App.tsx", "utf8");
  assert.match(app, /path="\/chat\/:userId\/:bookId" component=\{Chat\}/);
  assert.match(app, /path="\/chat\/:userId" component=\{Chat\}/);
  assert.match(app, /path="\/mobile-reader\/:bookId" component=\{MobileReader\}/);
  const marketing = await readFile("client/src/pages/marketing/index.tsx", "utf8");
  assert.match(marketing, /Details — Coming soon/);
  assert.match(marketing, /Edit — Coming soon/);
  assert.doesNotMatch(marketing, /setLocation\(`\/marketing\/campaigns\/\$\{/);
  const collab = await readFile("client/src/pages/book-collaboration.tsx", "utf8");
  assert.doesNotMatch(collab, /setLocation\(`\/analytics\//);
});
