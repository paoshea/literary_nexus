import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import express from "express";
import session from "express-session";
import { WebSocket, WebSocketServer } from "ws";
import mammoth from "mammoth";
import JSZip from "jszip";
import MarkdownIt from "markdown-it";

test("Express proxy hop and secure session cookie preserve Replit proxy semantics", async () => {
  assert.match(readFileSync("server/replitAuth.ts", "utf8"), /app\.set\("trust proxy", 1\)/);
  const app = express();
  app.set("trust proxy", 1);
  app.use(session({ secret: "local-test-only", resave: false, saveUninitialized: false,
    cookie: { secure: true, httpOnly: true } }));
  app.get("/probe", (req, res) => {
    req.session.probe = true;
    res.json({ ip: req.ip, protocol: req.protocol });
  });
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const r = await fetch(`http://127.0.0.1:${server.address().port}/probe`, {
      headers: { "X-Forwarded-For": "192.0.2.99, 198.51.100.12", "X-Forwarded-Proto": "https" },
    });
    assert.deepEqual(await r.json(), { ip: "198.51.100.12", protocol: "https" });
    assert.match(r.headers.get("set-cookie"), /HttpOnly; Secure/);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test("ws accepts a real signed session cookie and rejects anonymous upgrades", async () => {
  const app = express();
  const sessions = session({ secret: "local-test-only", resave: false, saveUninitialized: false });
  app.use(sessions);
  app.post("/test-login", (req, res) => { req.session.userId = "fixture-owner"; res.end(); });
  const server = app.listen(0, "127.0.0.1");
  const wss = new WebSocketServer({ noServer: true });
  server.on("upgrade", (req, socket, head) => {
    sessions(req, {}, () => {
      if (!req.session.userId) { socket.end("HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n"); return; }
      wss.handleUpgrade(req, socket, head, ws => { ws.send(req.session.userId); });
    });
  });
  await once(server, "listening");
  const url = `127.0.0.1:${server.address().port}`;
  try {
    const login = await fetch(`http://${url}/test-login`, { method: "POST" });
    const ws = new WebSocket(`ws://${url}`, { headers: { Cookie: login.headers.get("set-cookie").split(";")[0] } });
    const [message] = await once(ws, "message");
    assert.equal(message.toString(), "fixture-owner");
    ws.close(); await once(ws, "close");
    const denied = new WebSocket(`ws://${url}`);
    const [, response] = await once(denied, "unexpected-response");
    assert.equal(response.statusCode, 401);
    denied.on("error", () => {}); denied.terminate();
  } finally {
    for (const ws of wss.clients) ws.terminate();
    await new Promise(resolve => wss.close(resolve));
    await new Promise(resolve => server.close(resolve));
  }
});

test("Mammoth imports DOCX text and markdown-it renders escaped markup", async () => {
  const zip = new JSZip();
  zip.file("[Content_Types].xml", '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  zip.file("_rels/.rels", '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.file("word/document.xml", '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Document import compatibility</w:t></w:r></w:p></w:body></w:document>');
  const buffer = await zip.generateAsync({ type: "nodebuffer" });
  assert.match((await mammoth.extractRawText({ buffer })).value, /Document import compatibility/);
  assert.match((await mammoth.convertToHtml({ buffer })).value, /<p>Document import compatibility<\/p>/);
  assert.equal(new MarkdownIt().render("<script>alert(1)</script>").includes("<script>"), false);
});
