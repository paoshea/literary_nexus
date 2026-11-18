import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { inventory, compileHandler } from "./security-route-inventory.mjs";
import {
  contentAuthorization, canReadBook, isFoundingUser, isFamilyBook,
  familyAppendPatch, collaboratorStoryPatch, sessionUserId, hasProtectedFields, canContribute,
} from "../server/security/content-authorization.ts";
import { setSocketSessionMiddleware, socketSessionUser } from "../server/security/socket-session.ts";
import { IncomingMessage } from "node:http";
import { Socket } from "node:net";
import ts from "typescript";
import { and, eq, sql, desc } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import { books as bookTable, chapters, users as userTable, photoStories } from "../shared/schema.ts";

const declarations = inventory();
const users = {
  owner: { id: "owner", isFoundingMember: true },
  other: { id: "other" },
  founder: { id: "founder", isFoundingAuthor: true },
  reader: { id: "reader", isFoundingReader: true },
  member: { id: "member", isFoundingMember: true },
  lifetime: { id: "lifetime", lifetimeMembership: true },
  numbered: { id: "numbered", foundingMemberNumber: 1 },
  admin: { id: "admin", isPlatformAdmin: true },
  reviewer: { id: "reviewer" }, outsider: { id: "outsider" },
};
const books = {
  1: { id: 1, authorUserId: "owner", status: "draft", visibility: "public" },
  2: { id: 2, authorUserId: "owner", status: "published", visibility: "public" },
  3: { id: 3, authorUserId: "owner", status: "published", visibility: "private" },
  4: { id: 4, authorUserId: "owner", status: "published", visibility: "organization", organizationId: 9 },
  5: { id: 5, authorUserId: "owner", status: "submitted", visibility: "private", organizationId: 9 },
};
const original = { id: "old", text: "Keep me", author: "Original", addedBy: "owner" };
const story = { id: 12, userId: "owner", title: "Renamed Family Book", storyData: { quotes: [original], settings: { private: true } } };
const storage = {
  getCollaboratingPhotoStories: async () => [],
  getUser: async id => users[id], getUserById: async id => users[id],
  getBook: async id => books[id], getBookByISBN: async isbn => books[Number(isbn)],
  getChapter: async id => ({ id, bookId: id, content: "secret" }),
  getPhotoStory: async id => id === 12 ? structuredClone(story) :
    { id, userId: "owner", title: "Family Book of Favorite Quotes", storyData: {} },
  getOrganizationMembers: async id => id === 9 ? [{ userId: "reviewer", role: "admin" }, { userId: "member", role: "member" }] : [],
};
const authenticate = (req, res, next) => req.user ? next() : res.sendStatus(401);
const dependencies = {
  storage, isFoundingUser, isFamilyStory: isFamilyBook, familyAppendPatch, collaboratorStoryPatch, sessionUserId, hasProtectedFields, canReadBook, canContribute,
  getAuthenticatedUser: req => req.user,
};
async function fixture(identity, register) {
  const app = express(); app.use(express.json());
  app.use((req, _res, next) => { req.user = identity; next(); });
  app.use(contentAuthorization(storage));
  register?.(app);
  app.use((_req, res) => res.json({ reached: true }));
  const server = app.listen(0, "127.0.0.1"); await once(server, "listening");
  return {
    request: (path, method = "GET", body) => fetch(`http://127.0.0.1:${server.address().port}${path}`, {
      method, headers: { "content-type": "application/json", "x-test-mode": "true", "x-user-id": "owner" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }),
    close: () => new Promise(resolve => server.close(resolve)),
  };
}
function actualRoute(app, method, path, deps = {}) {
  const route = declarations.find(r => r.file === "server/routes.ts" && r.path === path && r.method === method);
  assert.ok(route, path);
  app[method.toLowerCase()](path, ...route.guards.map(() => authenticate),
    compileHandler(route.handlers.at(-1), { ...dependencies, ...deps }));
}

test("content fence is installed after auth and before content routes", () => {
  const source = readFileSync("server/routes.ts", "utf8");
  const i = source.indexOf("app.use(contentAuthorization(storage))");
  assert.ok(i > source.indexOf("await setupAuth(app)"));
  assert.ok(i < source.indexOf("app.get('/api/books'"));
});
for (const flag of ["isFoundingAuthor", "isFoundingReader", "isFoundingMember", "lifetimeMembership"]) {
  test(`${flag} alone qualifies; truthy strings and membership numbers do not`, () => {
    assert.equal(isFoundingUser({ [flag]: true }), true);
    assert.equal(isFoundingUser({ [flag]: "true" }), false);
    assert.equal(isFoundingUser(users.numbered), false);
  });
}
test("Family Book identity cannot be acquired by copying its title", () => {
  assert.equal(isFamilyBook({ id: 99, title: "Family Book of Favorite Quotes" }), false);
  assert.equal(isFamilyBook(story), true);
});
for (const identity of [undefined, users.other, users.numbered, users.admin]) {
  test(`Family reads 404 and writes 403 for ${identity?.id ?? "anonymous"} across aliases`, async () => {
    const f = await fixture(identity);
    try {
      for (const path of ["/api/photo-stories/12", "/api/quote-books/12/comments", "/api/quote-reactions/photo-story/12/0",
        "/api/repository/family-book-stats", "/api/repository/family-quote-exports/1/download", "/api/featured-content"]) {
        assert.equal((await f.request(path)).status, 404, path);
      }
      for (const [path, method, body] of [
        ["/api/photo-stories/12", "PUT", { storyData: { quotes: [] } }],
        ["/api/quick-quotes", "POST", { targetBookId: 12, userId: "founder", isFoundingMember: true }],
        ["/api/quote-books/12/quotes-direct", "POST", {}],
        ["/api/quote-reactions", "POST", { photoStoryId: 12 }],
      ]) assert.equal((await f.request(path, method, body)).status, 403, path);
    } finally { await f.close(); }
  });
}
for (const key of ["founder", "reader", "member", "lifetime"]) {
  test(`${key} can read the real Family handler and pass the contribution guard`, async () => {
    const f = await fixture(users[key], app => actualRoute(app, "GET", "/api/photo-stories/:id"));
    try {
      assert.equal((await f.request("/api/photo-stories/12")).status, 200);
      assert.equal((await f.request("/api/quick-quotes", "POST", { targetBookId: 12 })).status, 200);
      assert.equal((await f.request("/api/photo-stories/77")).status, 404);
      assert.equal((await f.request("/api/photo-stories/12", "DELETE")).status, 403);
      assert.equal((await f.request("/api/quote-books/12/share", "POST", {})).status, 403);
    } finally { await f.close(); }
  });
}
test("real Family PUT appends, stamps session contributor, preserves prior data; stale saves fail 409", async () => {
  let patch, stale = false;
  const f = await fixture(users.founder, app => actualRoute(app, "PUT", "/api/photo-stories/:id", {
    storage: { ...storage, updatePhotoStoryIfUnchanged: async (_id, previous, value) => {
      assert.deepEqual(previous, story.storyData); patch = value;
      return stale ? undefined : { ...story, ...value };
    } },
  }));
  try {
    const body = { storyData: { settings: story.storyData.settings,
      quotes: [original, { id: "forged", quoteText: "New", addedBy: "owner", contributor: { id: "owner" } }] } };
    assert.equal((await f.request("/api/photo-stories/12", "PUT", body)).status, 200);
    assert.deepEqual(patch.storyData.quotes[0], original);
    assert.deepEqual(patch.storyData.settings, story.storyData.settings);
    assert.equal(patch.storyData.quotes[1].addedBy, "founder");
    assert.equal(patch.storyData.quotes[1].quoteText, "New");
    assert.equal(patch.storyData.quotes[1].contributor.id, "founder");
    assert.notEqual(patch.storyData.quotes[1].id, "forged");
    stale = true;
    assert.equal((await f.request("/api/photo-stories/12", "PUT", body)).status, 409);
    for (const invalid of [
      { userId: "founder", ...body }, { storyData: { quotes: [] } },
      { storyData: { quotes: [{ ...original, text: "Overwritten" }] } },
      { storyData: { ...body.storyData, collaborators: [{ id: "founder" }] } },
    ]) assert.equal((await f.request("/api/photo-stories/12", "PUT", invalid)).status, 403);
  } finally { await f.close(); }
});
test("no tag processing or storage writes before authorization for other personal stories", async () => {
  const f = await fixture(users.other, app => actualRoute(app, "PUT", "/api/photo-stories/:id", {
    storage: { ...storage, updatePhotoStory: async () => assert.fail("unauthorized write") },
  }));
  try { assert.equal((await f.request("/api/photo-stories/77", "PUT", { storyData: { quotes: [{ text: "no" }] } })).status, 403); }
  finally { await f.close(); }
});
test("draft/private book, ISBN, chapter lists and Markdown exports conceal content", async () => {
  for (const identity of [undefined, users.other, users.owner, users.admin]) {
    const f = await fixture(identity);
    try {
      for (const id of [1, 3]) for (const path of [
        `/api/books/${id}`, `/api/books/isbn/${id}`, `/api/books/${id}/chapters`,
        `/api/books/${id}/markdown`, `/api/chapters/${id}`,
      ]) assert.equal((await f.request(path)).status, ["owner", "admin"].includes(identity?.id) ? 200 : 404, path);
      assert.equal((await f.request("/api/books/2")).status, 200);
    } finally { await f.close(); }
  }
});
test("organization published books and reviews require actual membership and reviewer role", async () => {
  for (const identity of [undefined, users.other, users.owner, users.member, users.reviewer, users.admin]) {
    const f = await fixture(identity);
    try {
      const id = identity?.id;
      assert.equal((await f.request("/api/books/4")).status, ["owner", "member", "reviewer", "admin"].includes(id) ? 200 : 404);
      assert.equal((await f.request("/api/books/5/review", "POST", { status: "published", userId: "reviewer" })).status,
        ["reviewer", "admin"].includes(id) ? 200 : 403);
      assert.equal((await f.request("/api/books/5/submission-history")).status,
        ["reviewer", "admin", "owner"].includes(id) ? 200 : 404);
    } finally { await f.close(); }
  }
});
test("real review handler performs no status write for ordinary users; scoped reviewer can review", async () => {
  for (const identity of [users.other, users.reviewer]) {
    let writes = 0;
    const f = await fixture(identity, app => actualRoute(app, "POST", "/api/books/:bookId/review", {
      storage: { ...storage, updateBookStatus: async () => { writes++; return { status: "approved" }; } },
    }));
    try {
      const result = await f.request("/api/books/5/review", "POST", { status: "approved", userId: "reviewer" });
      assert.equal(result.status, identity === users.reviewer ? 200 : 403);
      assert.equal(writes, identity === users.reviewer ? 1 : 0);
    } finally { await f.close(); }
  }
});
test("chapter owner cannot reparent chapter through mass assignment", async () => {
  const f = await fixture(users.owner);
  try {
    for (const key of ["id", "bookId", "book_id", "userId", "authorUserId"]) {
      assert.equal((await f.request("/api/chapters/1", "PUT", { [key]: 2 })).status, 403);
    }
    assert.equal((await f.request("/api/chapters/1", "PUT", { title: "Allowed" })).status, 200);
  } finally { await f.close(); }
});
test("real book listing and search handlers omit other users' drafts and private books", async () => {
  for (const path of ["/api/books", "/api/books/search"]) {
    const f = await fixture(users.other, app => actualRoute(app, "GET", path, {
      storage: { ...storage, getAllBooks: async () => Object.values(books), searchBooks: async () => Object.values(books) },
    }));
    try { assert.deepEqual((await (await f.request(`${path}?q=book`)).json()).map(b => b.id), [2]); }
    finally { await f.close(); }
  }
});
test("real chapter list hides unpublished chapters; public manuscript exports are denied", async () => {
  const f = await fixture(undefined, app => actualRoute(app, "GET", "/api/books/:bookId/chapters", {
    storage: { ...storage, getBookChapters: async () => [{ id: 1, isPublished: true }, { id: 2, isPublished: false }] },
  }));
  try {
    assert.deepEqual(await (await f.request("/api/books/2/chapters")).json(), [{ id: 1, isPublished: true }]);
    assert.equal((await f.request("/api/chapters/2")).status, 404);
    assert.equal((await f.request("/api/books/2/markdown")).status, 404);
  } finally { await f.close(); }
});
test("actual story listing includes Family Book for all four founding flags, never for a non-founder", async () => {
  for (const key of ["other", "founder", "reader", "member", "lifetime"]) {
    const f = await fixture(users[key], app => actualRoute(app, "GET", "/api/photo-stories", {
      storage: { ...storage, getUserPhotoStories: async () => [structuredClone(story)] },
    }));
    try {
      const rows = await (await f.request("/api/photo-stories")).json();
      assert.equal(rows.some(r => r.id === 12), key !== "other");
    } finally { await f.close(); }
  }
});
test("real setup-role endpoint never accepts or resets platform privilege or founding status", async () => {
  let change;
  const f = await fixture(users.other, app => actualRoute(app, "POST", "/api/user/setup-role", {
    storage: { ...storage, updateUserRole: async (_id, patch) => { change = patch; return patch; } },
  }));
  try {
    for (const field of ["platformRole", "isPlatformAdmin", "tier", "isFoundingMember", "lifetimeMembership"]) {
      assert.equal((await f.request("/api/user/setup-role", "POST", { [field]: "platform_owner" })).status, 403);
      assert.equal(change, undefined);
    }
    assert.equal((await f.request("/api/user/setup-role", "POST", { isAuthor: true })).status, 200);
    assert.deepEqual(change, { isAuthor: true });
  } finally { await f.close(); }
});
test("socket authentication fails closed and uses only HTTP-verified sessions", async () => {
  const req = new IncomingMessage(new Socket());
  req.user = { id: "forged" };
  assert.equal(await socketSessionUser(req), undefined);
  setSocketSessionMiddleware([(r, _res, next) => { r.user = users.founder; r.isAuthenticated = () => true; next(); }]);
  assert.equal((await socketSessionUser(req)).id, "founder");
  setSocketSessionMiddleware([(r, _res, next) => { r.isAuthenticated = () => false; next(); }]);
  assert.equal(await socketSessionUser(req), undefined);
  setSocketSessionMiddleware([]);
});
test("websocket messages cannot override session identity, and subscriptions/join both check document access", () => {
  const source = readFileSync("server/realtime-manager.ts", "utf8");
  assert.match(source, /authenticateUser\(ws, \{ userId: \(req as any\)\.verifiedUserId \}\)/);
  assert.doesNotMatch(source, /userRole: userRole \|\|/);
  assert.match(source, /canAccessDocumentChannel\(channelName, client.userId\)/);
  assert.match(source, /canAccessDocumentChannel\(sessionId, client.userId\)/);
});
test("real socket connection ignores forged identity/role and denies non-founder Family subscriptions", async () => {
  const source = readFileSync("server/realtime-manager.ts", "utf8");
  const ast = ts.createSourceFile("realtime.ts", source, ts.ScriptTarget.Latest, true);
  const declaration = ast.statements.find(node => ts.isClassDeclaration(node) && node.name?.text === "RealTimeManager");
  const text = declaration.getText(ast).replace(/^export /, "");
  let wsServer;
  class FakeServer {
    handlers = {};
    constructor(options) { this.options = options; wsServer = this; }
    on(event, callback) { this.handlers[event] = callback; }
  }
  const deps = { WebSocketServer: FakeServer, WebSocket: { OPEN: 1 }, storage,
    registerWebSocket: (_server, path, target) => { assert.equal(path, "/realtime-ws"); assert.equal(target, wsServer); },
    isFoundingUser, canReadBook, setInterval: () => 0 };
  const Manager = new Function(...Object.keys(deps),
    ts.transpile(text, { target: ts.ScriptTarget.ES2022 }) + ";return RealTimeManager;")(...Object.values(deps));
  new Manager({});
  setSocketSessionMiddleware([(r, _res, next) => {
    r.user = users.other; r.isAuthenticated = () => true; next();
  }]);
  const req = new IncomingMessage(new Socket());
  try {
    // The shared dispatcher's signed-cookie handshake is covered by websocket-dispatcher.test.mjs.
    req.verifiedUserId = (await socketSessionUser(req)).id;
    assert.equal(wsServer.options.noServer, true);
    const messages = [], handlers = {};
    const ws = { readyState: 1, on: (event, cb) => { handlers[event] = cb; }, send: data => messages.push(JSON.parse(data)) };
    wsServer.handlers.connection(ws, req);
    await handlers.message(Buffer.from(JSON.stringify({ type: "authenticate", data: { userId: "owner", userRole: "platform_owner" } })));
    assert.equal(messages.at(-1).data.userId, "other");
    assert.equal(messages.at(-1).data.userRole, "user");
    await handlers.message(Buffer.from(JSON.stringify({ type: "subscribe", data: { channel: "family_book" } })));
    assert.equal(messages.at(-1).type, "error");
    await handlers.message(Buffer.from(JSON.stringify({ type: "join_collaboration", data: { documentType: "quote_book", documentId: 12 } })));
    assert.equal(messages.at(-1).type, "error");
    setSocketSessionMiddleware([(r, _res, next) => { r.isAuthenticated = () => false; next(); }]);
    assert.equal(await socketSessionUser(req), undefined);
  } finally { setSocketSessionMiddleware([]); }
});

function storageMethod(name, rows = []) {
  const source = readFileSync("server/storage.ts", "utf8");
  const ast = ts.createSourceFile("storage.ts", source, ts.ScriptTarget.Latest, true);
  let method;
  function visit(node) {
    if (ts.isMethodDeclaration(node) && node.name.getText(ast) === name) method = node.getText(ast);
    ts.forEachChild(node, visit);
  }
  visit(ast);
  assert.ok(method, name);
  const filters = [];
  const chain = {
    select() { return this; }, from() { return this; }, innerJoin() { return this; },
    where(value) { filters.push(new PgDialect().sqlToQuery(value)); return this; },
    orderBy() { return this; }, limit() { return this; }, offset() { return this; },
    then(resolve) { return Promise.resolve(rows).then(resolve); },
  };
  const deps = { db: chain, books: bookTable, chapters, users: userTable, photoStories, and, eq, sql, desc };
  const compiled = ts.transpile(`const subject = {${method}};`, { target: ts.ScriptTarget.ES2022 });
  const run = new Function(...Object.keys(deps), `${compiled}; return subject.${name};`)(...Object.values(deps));
  return { run, filters };
}
test("real photo search combines owner, search and template in one SQL predicate", async () => {
  const f = storageMethod("searchPhotoStories");
  await f.run("owner", "family", "quote_book");
  assert.equal(f.filters.length, 1);
  assert.match(f.filters[0].sql, /user_id.*and.*title.*and.*template/s);
  assert.ok(f.filters[0].params.includes("owner"));
});
test("real global search and suggestions query only published public books/chapters", async () => {
  for (const type of ["books", "chapters"]) {
    const f = storageMethod("globalSearch");
    await f.run("query", { type, limit: 20, offset: 0 });
    assert.ok(f.filters[0].params.includes("published"));
    assert.ok(f.filters[0].params.includes("public"));
  }
  const f = storageMethod("getSearchSuggestions");
  await f.run("query", 10);
  assert.ok(f.filters[0].params.includes("published"));
  assert.ok(f.filters[0].params.includes("public"));
});
test("real global author results do not expose password, email, tokens or founding flags", async () => {
  const f = storageMethod("globalSearch", [{
    id: "author", firstName: "Example", lastName: "Author", profileImageUrl: null,
    password: "not-a-real-hash", email: "private@example.invalid", accessToken: "fake",
    isFoundingMember: true, anthropicApiKey: "fixture-only",
  }]);
  const result = await f.run("Example", { type: "authors", limit: 20, offset: 0 });
  assert.deepEqual(Object.keys(result.authors[0]).sort(),
    ["id", "firstName", "lastName", "profileImageUrl", "relevanceScore"].sort());
});
