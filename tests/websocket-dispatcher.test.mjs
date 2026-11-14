import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import session from "express-session";
import { WebSocket, WebSocketServer } from "ws";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { registerWebSocket, adoptViteUpgrade, VITE_HMR_PATH } from "../server/websocket-dispatcher.ts";
import { setSocketSessionMiddleware } from "../server/security/socket-session.ts";

test("single dispatcher: real signed sessions, five paths, unknown paths, and isolated Vite delegation", async t => {
  const originalEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  const app = express();
  const sessions = session({ secret: "dispatcher-unit-test-secret", resave: false, saveUninitialized: false });
  app.use(sessions);
  app.post("/login", (req, res) => { req.session.userId = "normal-fixture"; res.end(); });
  setSocketSessionMiddleware([sessions, (req, _res, next) => {
    req.isAuthenticated = () => !!req.session.userId;
    req.user = req.session.userId ? { id: req.session.userId } : undefined;
    next();
  }]);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `127.0.0.1:${server.address().port}`;
  const targets = [];
  const paths = ["/realtime-ws", "/ws/collaboration", "/ws", "/main-ws", "/analytics-ws"];
  for (const path of paths) {
    const wss = new WebSocketServer({ noServer: true });
    targets.push(wss);
    wss.on("connection", (ws, req) => {
      ws.send(JSON.stringify({ path, userId: req.verifiedUserId }));
      ws.on("message", () => ws.send(JSON.stringify({ userId: req.verifiedUserId })));
    });
    registerWebSocket(server, path, wss);
  }
  const login = await fetch(`http://${base}/login`, { method: "POST" });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  async function denied(path, status, options = {}) {
    const ws = new WebSocket(`ws://${base}${path}`, options);
    ws.on("error", () => {});
    const [, response] = await once(ws, "unexpected-response");
    assert.equal(response.statusCode, status);
    response.resume();
    ws.terminate();
  }
  try {
    assert.equal(server.listenerCount("upgrade"), 1);
    for (const path of paths) {
      await t.test(`${path}: 401 anonymous; 101 authenticated; session identity wins`, async () => {
        await denied(path, 401);
        await denied(path, 401, { headers: { Cookie: "connect.sid=s%3Aforged.signature", "x-test-mode": "true" } });
        const ws = new WebSocket(`ws://${base}${path}?userId=forged`, { headers: { Cookie: cookie } });
        let status;
        ws.on("upgrade", response => { status = response.statusCode; });
        const [data] = await once(ws, "message");
        assert.equal(status, 101);
        assert.deepEqual(JSON.parse(data), { path, userId: "normal-fixture" });
        ws.send(JSON.stringify({ userId: "forged", sessionToken: "fake" }));
        assert.equal(JSON.parse((await once(ws, "message"))[0]).userId, "normal-fixture");
        ws.close(); await once(ws, "close");
      });
    }
    await t.test("unknown paths and HMR in production return 404", async () => {
      await denied("/unknown", 404);
      await denied("/ws/collaboration/extra", 404);
      await denied(VITE_HMR_PATH, 404);
    });
    await t.test("Vite alone owns the dev HMR handshake, not application sockets", async () => {
      process.env.NODE_ENV = "development";
      const hmr = new WebSocketServer({ noServer: true });
      targets.push(hmr);
      const handler = (req, socket, head) => hmr.handleUpgrade(req, socket, head, ws => ws.send("vite-only"));
      server.on("upgrade", handler);
      adoptViteUpgrade(server, [handler]);
      assert.equal(server.listenerCount("upgrade"), 1);
      const ws = new WebSocket(`ws://${base}${VITE_HMR_PATH}`, "vite-hmr");
      assert.equal((await once(ws, "message"))[0].toString(), "vite-only");
      ws.close(); await once(ws, "close");
      await denied(VITE_HMR_PATH, 404);
      await denied("/ws/collaboration", 401);
      process.env.NODE_ENV = "production";
      await denied(VITE_HMR_PATH, 404);
    });
  } finally {
    setSocketSessionMiddleware([]);
    process.env.NODE_ENV = originalEnv;
    for (const wss of targets) {
      for (const ws of wss.clients) ws.terminate();
      await new Promise(resolve => wss.close(resolve));
    }
    await new Promise(resolve => server.close(resolve));
  }
});

test("all application upgrade servers use the dispatcher; legacy token decoder is gone", () => {
  for (const file of ["routes", "realtime-manager", "realtime-collaboration-service"]) {
    const source = readFileSync(`server/${file}.ts`, "utf8");
    assert.doesNotMatch(source, /\.on\(['"]upgrade['"]/);
    assert.match(source, /registerWebSocket/);
    assert.doesNotMatch(source, /new WebSocketServer\(\{\s*server[, ]/);
  }
  const service = readFileSync("server/realtime-collaboration-service.ts", "utf8");
  assert.doesNotMatch(service, /validateJWTToken|validateSessionAuthentication/);
  assert.match(service, /message\.userId = client\.userId/);
  assert.match(service, /validateDocumentAccess\(client.userId, message.documentId\)/);
});

test("collaboration handler binds messages to cookie identity and enforces document permissions", async () => {
  const source = readFileSync("server/realtime-collaboration-service.ts", "utf8");
  const ast = ts.createSourceFile("service.ts", source, ts.ScriptTarget.Latest, true);
  const declaration = ast.statements.find(n => ts.isClassDeclaration(n) && n.name?.text === "RealtimeCollaborationService");
  let wss;
  class FakeServer {
    handlers = {};
    constructor(options) { assert.equal(options.noServer, true); wss = this; }
    on(event, fn) { this.handlers[event] = fn; }
  }
  const document = { id: 7, ownerId: "owner" };
  const edits = [];
  const storage = {
    getUser: async id => ({ id, firstName: id, lastName: "", subscriptionTier: "free" }),
    getCollaborativeDocument: async id => id === 7 ? document : undefined,
    getDocumentCollaborators: async () => [
      { userId: "editor", role: "editor", permissions: { canEdit: true } },
      { userId: "viewer", role: "viewer", permissions: { canEdit: false } },
    ],
    applyDocumentEdit: async edit => { edits.push(edit); return 2; },
  };
  const dependencies = { WebSocketServer: FakeServer, WebSocket: { OPEN: 1 }, storage,
    registerWebSocket: (_server, path) => assert.equal(path, "/ws/collaboration"),
    setInterval: () => 0 };
  const Service = new Function(...Object.keys(dependencies),
    ts.transpile(declaration.getText(ast).replace(/^export /, ""), { target: ts.ScriptTarget.ES2022 }) +
    ";return RealtimeCollaborationService;")(...Object.values(dependencies));
  new Service({});
  for (const id of ["outsider", "viewer", "editor", "owner"]) {
    const handlers = {}, messages = [];
    const ws = { readyState: 1, on: (event, fn) => { handlers[event] = fn; },
      send: data => messages.push(JSON.parse(data)), close() {} };
    wss.handlers.connection(ws, { headers: {}, socket: { remoteAddress: `fixture-${id}` }, verifiedUserId: id });
    await handlers.message(Buffer.from(JSON.stringify({ type: "authenticate", userId: "owner", sessionToken: "fake" })));
    assert.equal(messages.at(-1).userId, id);
    await handlers.message(Buffer.from(JSON.stringify({ type: "collaborative_edit", documentId: 7,
      userId: "owner", operation: "insert", position: 0, content: "test", version: id === "owner" ? 2 : 1 })));
    if (id === "outsider" || id === "viewer") {
      assert.equal(messages.at(-1).type, "error");
      assert.equal(edits.length, 0);
    }
  }
  assert.equal(edits.length, 2);
  assert.equal(edits[0].userId, "editor");
  assert.equal(edits[1].userId, "owner");
});
