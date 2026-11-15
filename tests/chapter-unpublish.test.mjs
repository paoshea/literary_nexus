import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inventory, compileHandler } from "./security-route-inventory.mjs";
import { contentAuthorization } from "../server/security/content-authorization.ts";

const route = inventory().find(r => r.path === "/api/chapters/:id/unpublish");
test("unpublish is authenticated, owner-only, preserves content, and is repeatable", async () => {
  assert.ok(route.guards.includes("isAuthenticated"));
  const chapter = { id: 9, bookId: 2, title: "Chapter", content: "Keep every word.", isPublished: true };
  const book = { id: 2, authorUserId: "owner", status: "published", visibility: "public" };
  let writes = 0;
  const storage = {
    getChapter: async id => id === 9 ? chapter : undefined,
    getBook: async () => book,
    updateChapter: async (_id, patch) => { writes++; Object.assign(chapter, patch); return chapter; },
  };
  const handler = compileHandler(route.handlers.at(-1), { storage });
  async function call(user, id = "9") {
    const res = { code: 200, status(n) { this.code=n; return this; }, json(value) { this.body=value; return this; } };
    await handler({ params: { id }, user, body: { userId: "owner", content: "overwrite" } }, res);
    return res;
  }
  assert.equal((await call(undefined)).code, 401);
  assert.equal((await call({ id: "stranger" })).code, 403);
  assert.equal((await call({ id: "owner" }, "999")).code, 404);
  assert.equal((await call({ id: "owner" }, "bad")).code, 400);
  assert.equal(writes, 0);
  assert.equal((await call({ id: "owner" })).code, 200);
  assert.equal((await call({ id: "owner" })).code, 200);
  assert.equal(chapter.isPublished, false);
  assert.equal(chapter.content, "Keep every word.");
  assert.equal(chapter.title, "Chapter");
  assert.equal(book.status, "published");
  const guard = contentAuthorization({ ...storage, getUser: async id => ({ id }) });
  for (const user of [undefined, { id: "stranger" }, { id: "owner" }]) {
    let next = false, status;
    await guard({ path: "/api/chapters/9", method: "GET", user }, {
      locals: {}, status(n) { status=n; return this; }, json() {},
    }, () => { next=true; });
    assert.equal(next, user?.id === "owner");
    if (!next) assert.equal(status, 404);
  }
});

test("editor exposes return-to-draft and existing exports exclude drafts", () => {
  const source = readFileSync("client/src/pages/book-editor.tsx", "utf8");
  assert.match(source, /Return to draft/);
  assert.match(source, /unpublishChapterMutation\.mutate\(chapter.id\)/);
  assert.match(source, /disabled=\{unpublishChapterMutation.isPending\}/);
  assert.match(readFileSync("server/storage.ts", "utf8"), /bookChapters.filter\(chapter => chapter.isPublished\)/);
});
