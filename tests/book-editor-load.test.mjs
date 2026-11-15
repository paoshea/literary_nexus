import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bookLoadError } from "../client/src/lib/book-load-error.ts";
import { HttpError, getQueryFn } from "../client/src/lib/queryClient.ts";
import { isPlatformOwner, remainingPublicationsLabel } from "../shared/feature-contracts.ts";

test("network and server failures are not mislabeled as missing books", () => {
  for (const error of [new TypeError("Load failed"), new HttpError(500, "Server error"), null]) {
    assert.equal(bookLoadError(error).title, "Unable to load book");
  }
  assert.equal(bookLoadError(new HttpError(404, "Not found")).title, "Book not found");
  for (const status of [401, 403]) assert.equal(bookLoadError(new HttpError(status, "Denied")).title, "Unable to access this book");
});

test("retry fetches the same book with session credentials, without creating another", async () => {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push([url, options]);
    if (calls.length === 1) throw new TypeError("Load failed");
    return Response.json({ id: 80, title: "Existing book" });
  };
  try {
    const query = getQueryFn({ on401: "throw" });
    const context = { queryKey: ["/api/books/80"] };
    await assert.rejects(query(context), /Load failed/);
    assert.equal((await query(context)).id, 80);
    assert.deepEqual(calls.map(c => c[0]), ["/api/books/80", "/api/books/80"]);
    assert.ok(calls.every(([, options]) => options.credentials === "include" && !options.method));
  } finally { globalThis.fetch = original; }
  const editor = readFileSync("client/src/pages/book-editor.tsx", "utf8");
  assert.match(editor, /void refetchBook\(\)/);
  assert.match(editor, /disabled=\{bookFetching\}/);
});

test("owner allowance is unlimited and ordinary accounts retain their quota", () => {
  assert.equal(isPlatformOwner({ platformRole: "platform_owner" }), true);
  for (const user of [undefined, { platformRole: "author" }, { platformRole: "reader" }]) assert.equal(isPlatformOwner(user), false);
  assert.equal(remainingPublicationsLabel({ unlimited: true, remainingPublications: -1 }), "Unlimited publishing");
  assert.equal(remainingPublicationsLabel({ remainingPublications: 2 }), "2 books remaining");
  const service = readFileSync("server/selfPublishing.ts", "utf8");
  assert.ok(service.indexOf("if (isPlatformOwner(user))") < service.indexOf("const remainingPublications"));
  assert.match(service, /planName: "Platform Owner", unlimited: true/);
  assert.match(readFileSync("server/routes.ts", "utf8"), /!isFoundingMember && user.platformRole !== 'platform_owner'/);
});
