import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import nodemailer from "nodemailer";

function service(transport) {
  const source = ts.transpile(readFileSync("server/email-service.ts", "utf8"), {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
  });
  const mod = { exports: {} };
  const require = name => {
    if (name === "nodemailer") return { createTransport: () => transport };
    if (name === "./config/app-url") return { buildAppUrl: path => `https://example.invalid${path}` };
    throw new Error(`Unexpected dependency: ${name}`);
  };
  new Function("require", "module", "exports", "process", "console", source)(
    require, mod, mod.exports,
    { env: { GMAIL_USER: "sender@example.invalid", GMAIL_APP_PASSWORD: "mock", FROM_EMAIL: "sender@example.invalid" } },
    { log() {}, warn() {}, error() {} });
  return mod.exports.emailService;
}

test("real email writer uses Nodemailer mock transport with content and attachment intact", async () => {
  const transport = nodemailer.createTransport({ jsonTransport: true });
  let captured;
  const writer = service({ sendMail: async options => {
    const result = await transport.sendMail(options);
    captured = JSON.parse(result.message);
    return result;
  } });
  assert.equal(await writer.sendEmail({
    to: "recipient@example.invalid", subject: "Compatibility", html: "<p>Mock mail</p>",
    text: "Mock mail", attachments: [{ filename: "test.txt", content: Buffer.from("test bytes").toString("base64"), contentType: "text/plain" }],
  }), true);
  assert.equal(captured.subject, "Compatibility");
  assert.equal(captured.to[0].address, "recipient@example.invalid");
  assert.equal(captured.html, "<p>Mock mail</p>");
  assert.equal(captured.text, "Mock mail");
  assert.equal(Buffer.from(captured.attachments[0].content, "base64").toString(), "test bytes");
  transport.close();
});

test("email writer reports transport rejection rather than false success", async () => {
  const writer = service({ sendMail: async () => { throw new Error("Mock rejection"); } });
  assert.equal(await writer.sendEmail({ to: "recipient@example.invalid", subject: "Failure", html: "<p>test</p>" }), false);
});
