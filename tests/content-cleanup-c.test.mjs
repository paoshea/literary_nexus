import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { compileHandler } from "./security-route-inventory.mjs";
const source = fs.readFileSync("server/final-security-integration.ts", "utf8");
const ast = ts.createSourceFile("stats.ts", source, ts.ScriptTarget.Latest, true);
let handler;
function visit(node) {
  if (ts.isCallExpression(node) && node.arguments[0]?.text === "/api/founding-members/stats") handler = node.arguments[1].getText(ast);
  ts.forEachChild(node, visit);
}
visit(ast);
const response = () => ({ code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; } });
test("Public founding counts reflect actual database counts", async () => {
  const res = response();
  const stats = { totalFoundingMembers: 17, totalUsers: 20, foundingAuthors: 8, foundingReaders: 9 };
  await compileHandler(handler, { db: { execute: async () => ({ rows: [stats] }) }, sql: () => ({}) })({}, res);
  assert.equal(res.body.totalFoundingMembers, 17);
  assert.equal(res.body.totalUsers, 20);
  assert.doesNotMatch(handler, /\b750\b/);
});
test("Unavailable counts fail explicitly rather than returning fake membership", async () => {
  const res = response();
  await compileHandler(handler, { db: { execute: async () => { throw Error("unavailable"); } }, sql: () => ({}), console: { error() {} } })({}, res);
  assert.equal(res.code, 503);
  assert.equal(res.body.totalFoundingMembers, undefined);
});
