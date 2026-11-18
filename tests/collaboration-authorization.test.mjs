import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { collaborationAuthorization } from "../server/security/collaboration-authorization.ts";
import { canContribute, contentAuthorization, familyAppendPatch, collaboratorStoryPatch, isFoundingUser, isFamilyBook, hasProtectedFields } from "../server/security/content-authorization.ts";
import { inventory, compileHandler } from "./security-route-inventory.mjs";

const members = ["contributor", "editor", "viewer"].map(role => ({ userId: role, role }));
const book = { id: 8, ownerId: "owner", collaborationSettings: { requireApproval: true } };
const story = { id: 20, userId: "owner", storyData: {
  collaborators: members.map(m => ({ id: m.userId, role: m.role })),
  quotes: [{ id: "uuid-entry", text: "Original", addedBy: "contributor", contributor: { id: "contributor" } }],
} };
const storage = {
  getBook: async id => ({ id, authorUserId: "owner", status: "draft", visibility: "private" }),
  getOrganizationMembers: async () => [],
  getUser: async id => ({ id }),
  getPhotoStory: async id => id === 20 ? structuredClone(story) : undefined,
  getPhotoBookForAuthorization: async id => id === 8 ? book : undefined,
  getPhotoBookCollaborators: async () => members,
  getPhotoForAuthorization: async id => ({ id, photoBookId: id === 10 ? 8 : 9, contributorId: "contributor" }),
};
const declarations = inventory();
const cases = [
  ["POST", "/api/photo-books/:photoBookId/invite", "/api/photo-books/8/invite", "manage", { role: "contributor" }],
  ["PUT", "/api/photo-books/:photoBookId/collaborators/:collaboratorId", "/api/photo-books/8/collaborators/contributor", "manage", { role: "viewer" }],
  ["POST", "/api/photos/:photoId/approval", "/api/photos/10/approval", "moderate", { action: "approve" }],
  ["POST", "/api/photos/:photoId/tags", "/api/photos/10/tags", "edit", { tags: ["test"] }],
  ["DELETE", "/api/photos/:photoId/tags", "/api/photos/10/tags", "edit", { tags: ["test"] }],
  ["GET", "/api/photo-books/:photoBookId/tags", "/api/photo-books/8/tags", "read"],
  ["GET", "/api/photo-books/:photoBookId/photos/search", "/api/photo-books/8/photos/search", "read"],
  ["POST", "/api/photo-books/:photoBookId/photos/bulk-tag", "/api/photo-books/8/photos/bulk-tag", "edit", { photoIds: [10], tags: ["test"], action: "add" }],
  ["GET", "/api/photos/:photoId/metadata", "/api/photos/10/metadata", "read"],
  ["POST", "/api/photos/:photoId/suggest-tags", "/api/photos/10/suggest-tags", "edit"],
  ["GET", "/api/photo-books/:photoBookId/photos", "/api/photo-books/8/photos", "read"],
  ["POST", "/api/photo-books/:photoBookId/photos", "/api/photo-books/8/photos", "add", { title: "test" }],
  ["POST", "/api/photos/:photoId/comments", "/api/photos/10/comments", "add", { content: "test" }],
  ["GET", "/api/photo-books/:photoBookId/collaborators", "/api/photo-books/8/collaborators", "read"],
  ["GET", "/api/photo-books/:photoBookId/pending-approvals", "/api/photo-books/8/pending-approvals", "moderate"],
  ["POST", "/api/photo-books/upload", "/api/photo-books/upload", "add", { photoBookId: 8 }],
  ["PATCH", "/api/photo-books/photos/:photoId", "/api/photo-books/photos/10", "edit", { title: "changed" }],
  ["DELETE", "/api/photo-books/:bookId", "/api/photo-books/8", "manage"],
  ["POST", "/api/photo-books/:bookId/share", "/api/photo-books/8/share", "manage"],
  ["POST", "/api/photo-books/:bookId/export", "/api/photo-books/8/export", "manage"],
  ["GET", "/api/quote-books/:id/comments", "/api/quote-books/20/comments", "read"],
  ["POST", "/api/quote-books/:id/comments", "/api/quote-books/20/comments", "add", { content: "test" }],
  ["GET", "/api/photo-stories/:id", "/api/photo-stories/20", "read"],
  ["PUT", "/api/photo-stories/:id", "/api/photo-stories/20", "add", { storyData: { quotes: story.storyData.quotes } }],
  ["POST", "/api/quick-quotes", "/api/quick-quotes", "add", { targetBookId: 20, quoteText: "test", author: "test", reflection: "supplied" }],
  ["POST", "/api/quote-books/:bookId/quotes-direct", "/api/quote-books/20/quotes-direct", "add"],
  ["PUT", "/api/quote-books/:bookId/quotes/:quoteId", "/api/quote-books/20/quotes/uuid-entry", "edit", { text: "updated" }],
  ["DELETE", "/api/photo-stories/:id/quotes/:quoteId", "/api/photo-stories/20/quotes/uuid-entry", "edit"],
  ["POST", "/api/quote-books/:bookId/quotes/:quoteId/approve", "/api/quote-books/20/quotes/uuid-entry/approve", "moderate"],
  ["POST", "/api/quote-books/:bookId/collaborators", "/api/quote-books/20/collaborators", "manage", { role: "viewer" }],
  ["GET", "/api/quote-reactions/:storyType/:storyId/:quoteIndex", "/api/quote-reactions/photo-story/20/0", "read"],
  ["GET", "/api/quote-reactions/user/:storyType/:storyId", "/api/quote-reactions/user/photo-story/20", "read"],
  ["POST", "/api/quote-reactions", "/api/quote-reactions", "add", { photoStoryId: 20, quoteIndex: 0 }],
  ["POST", "/api/quote-books/:bookId/quotes/:quoteId/reactions", "/api/quote-books/20/quotes/uuid-entry/reactions", "add"],
  ["POST", "/api/quote-books/:id/share", "/api/quote-books/20/share", "manage"],
  ["POST", "/api/quote-books/:id/export", "/api/quote-books/20/export", "manage"],
  ["DELETE", "/api/photo-stories/:id", "/api/photo-stories/20", "manage"],
  ["PATCH", "/api/photo-stories/:id/move-to-community", "/api/photo-stories/20/move-to-community", "manage"],
];

async function fixture(register, store = storage) {
  const app = express();
  app.use(express.json());
  // Test harness identity, never installed in production.
  app.use((req, _res, next) => { if(req.headers["test-identity"]) req.user = { id: req.headers["test-identity"] }; next(); });
  app.use(collaborationAuthorization(store));
  register(app);
  const server = app.listen(0, "127.0.0.1"); await once(server, "listening");
  return {
    request: async (method, path, id, body) => {
      const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
        method, headers: { "content-type": "application/json", ...(id ? { "test-identity": id } : {}),
          "x-test-mode": "true", "x-user-id": "owner" },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      return { status: response.status, data: await response.json() };
    },
    close: () => new Promise(resolve => server.close(resolve)),
  };
}

test("every protected route: anonymous/non-member/contributor/editor/viewer/owner; gate runs before side effects", async () => {
  let calls = 0;
  const f = await fixture(app => {
    for (const [method, route] of cases) {
      assert.ok(declarations.some(d => d.method === method && d.path === route), `${method} ${route} exists`);
      app[method.toLowerCase()](route, (req, res) => { calls++; res.json({ reached: true, body: req.body }); });
    }
  });
  try {
    for (const [method, route, path, action, body] of cases) {
      for (const id of [undefined, "outsider", "viewer", "contributor", "editor", "owner"]) {
        const allowed = id === "owner" || ["viewer", "contributor", "editor"].includes(id) &&
          (action === "read" || id !== "viewer" && ["add", "edit"].includes(action));
        const expected = !id ? 401 : allowed ? 200 : method === "GET" ? 404 : 403;
        const before = calls;
        const result = await f.request(method, path, id, body);
        assert.equal(result.status, expected, `${method} ${route}: ${id}, ${JSON.stringify(result.data)}`);
        assert.equal(calls - before, allowed ? 1 : 0, "denied request never reaches write/provider handler");
        if (allowed && id !== "owner" && path === "/api/photo-books/8/photos" && method === "POST")
          assert.equal(result.data.body.approvalStatus, "pending");
      }
    }
  } finally { await f.close(); }
});

test("cross-book bulk IDs, role escalation, forged ownership and approval fields are rejected", async () => {
  const f = await fixture(app => app.use((req, res) => res.json(req.body)));
  try {
    for (const [path, method, body] of [
      ["/api/photo-books/8/photos/bulk-tag", "POST", { photoIds: [10, 11] }],
      ["/api/photo-books/8/photos", "POST", { contributorId: "owner" }],
      ["/api/photo-books/8/photos", "POST", { approvedBy: "owner" }],
      ["/api/photo-books/8/photos", "POST", { photoBookId: 9 }],
      ["/api/quote-books/20/comments", "POST", { authorId: "owner" }],
      ["/api/quote-books/20/quotes/uuid-entry", "PUT", { addedBy: "owner" }],
    ]) assert.equal((await f.request(method, path, "contributor", body)).status, 403, path);
    assert.equal((await f.request("POST", "/api/photo-books/8/invite", "owner", { role: "owner" })).status, 400);
    assert.equal((await f.request("POST", "/api/quote-books/20/collaborators", "owner", { role: "owner" })).status, 400);
    for (const path of ["/api/photo-books/8junk/photos", "/api/photos/10junk/tags",
      "/api/quote-books/20junk/comments", "/api/quote-reactions/photo-story/20junk/0"]) {
      assert.equal((await f.request("GET", path, "outsider")).status, 404);
    }
  } finally { await f.close(); }
});

test("contributors cannot edit other contributors' entries; membership revocation denies former authors", () => {
  assert.equal(canContribute(story, {id:"contributor"}, "edit", {addedBy:"owner"}), false);
  assert.equal(canContribute(story, {id:"outsider"}, "edit", {addedBy:"outsider"}), false);
  assert.equal(canContribute(story, {id:"editor"}, "edit", {addedBy:"owner"}), true);
  assert.equal(canContribute(story, {id:"editor"}, "moderate"), false);
});

test("published-reaction aliases cannot expose private photo stories or private books", async () => {
  const f = await fixture(app => app.use((_req, res) => res.json({ reached: true })));
  try {
    for (const id of [undefined, "outsider", "contributor", "owner"]) {
      const result = await f.request("GET", "/api/quote-reactions/published-story/20/0", id);
      assert.equal(result.status, !id ? 401 : id === "owner" ? 200 : 404);
    }
    assert.equal((await f.request("POST", "/api/quote-reactions", "owner",
      { photoStoryId: 20, publishedStoryId: 20 })).status, 400);
  } finally { await f.close(); }
  const source = readFileSync("server/storage.ts", "utf8");
  assert.match(source, /eq\(storyType === 'photo-story' \? quoteReactions.photoStoryId : quoteReactions.publishedStoryId, storyId\)/);
});

test("whole-story saves reject edits and deletions of another contributor's quotes", () => {
  const other = structuredClone(story);
  other.storyData.quotes[0].addedBy = "owner";
  other.storyData.quotes[0].contributor.id = "owner";
  const body = { storyData: structuredClone(other.storyData) };
  body.storyData.quotes[0].text = "Changed";
  assert.throws(() => collaboratorStoryPatch(other, body, { id: "contributor" }));
  body.storyData.quotes = [];
  assert.throws(() => collaboratorStoryPatch(other, body, { id: "contributor" }));
  assert.doesNotThrow(() => collaboratorStoryPatch(other, body, { id: "editor" }));
});

test("actual story PUT stamps additions, permits own edits, rejects forged attribution", async () => {
  let saved;
  const route = declarations.find(d => d.method === "PUT" && d.path === "/api/photo-stories/:id");
  const store = { ...storage, updatePhotoStoryIfUnchanged: async (_id, _old, patch) => { saved = patch; return patch; } };
  const handler = compileHandler(route.handlers.at(-1), {
    storage: store, isFamilyStory: isFamilyBook, isFoundingUser, familyAppendPatch, collaboratorStoryPatch, canContribute, hasProtectedFields,
  });
  const f = await fixture(app => app.put(route.path, handler), store);
  try {
    const body = { storyData: { ...structuredClone(story.storyData), quotes: [...structuredClone(story.storyData.quotes), { text:"New", contributor:{id:"owner"} }] } };
    assert.equal((await f.request("PUT", "/api/photo-stories/20", "contributor", body)).status, 200);
    assert.equal(saved.storyData.quotes[1].contributor.id, "contributor");
    assert.deepEqual(saved.storyData.quotes[0], story.storyData.quotes[0]);
    body.storyData.quotes[0].text = "Overwrite";
    assert.equal((await f.request("PUT", "/api/photo-stories/20", "contributor", body)).status, 200);
    body.storyData.quotes[0].addedBy = "owner";
    assert.equal((await f.request("PUT", "/api/photo-stories/20", "contributor", body)).status, 403);
  } finally { await f.close(); }
});

test("actual UUID quote update/delete/approve and comment writes use the shared gate", async () => {
  let writes = 0;
  const store = { ...storage, updatePhotoStory: async () => { writes++; },
    createQuoteComment: async data => { writes++; return data; } };
  const f = await fixture(app => {
    for (const [method, path] of [
      ["PUT", "/api/quote-books/:bookId/quotes/:quoteId"],
      ["DELETE", "/api/photo-stories/:id/quotes/:quoteId"],
      ["POST", "/api/quote-books/:bookId/quotes/:quoteId/approve"],
      ["POST", "/api/quote-books/:id/comments"],
    ]) {
      const route = declarations.find(d => d.method === method && d.path === path);
      app[method.toLowerCase()](path, compileHandler(route.handlers.at(-1), { storage: store, canContribute }));
    }
  }, store);
  try {
    assert.equal((await f.request("PUT", "/api/quote-books/20/quotes/uuid-entry", "contributor", {text:"Edit"})).status, 200);
    assert.equal((await f.request("DELETE", "/api/photo-stories/20/quotes/uuid-entry", "contributor")).status, 200);
    assert.equal((await f.request("POST", "/api/quote-books/20/quotes/uuid-entry/approve", "owner")).status, 200);
    assert.equal((await f.request("POST", "/api/quote-books/20/comments", "contributor", {content:"Comment"})).status, 200);
    assert.equal(writes, 4);
  } finally { await f.close(); }
});

test("guard precedes every route; availability gate runs before dead-end screens; schema untouched by policy", () => {
  const source = readFileSync("server/routes.ts","utf8");
  assert.ok(source.indexOf("app.use(collaborationAuthorization(") < source.indexOf("app.post('/api/photo-books/"));
  assert.ok(source.indexOf("app.use(contentAuthorization(storage))") < source.indexOf("app.use(collaborationAuthorization("));
  assert.ok(!readFileSync("server/security/collaboration-authorization.ts","utf8").match(/CREATE TABLE|ALTER TABLE/));
});
