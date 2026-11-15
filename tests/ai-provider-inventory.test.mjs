import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { providerInventory } from "./ai-provider-inventory.mjs";

test("every direct AI SDK call has an explicit instruction policy", () => {
  const observed = {};
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const path = `${dir}/${entry.name}`;
      if (entry.isDirectory()) { walk(path); continue; }
      if (!/\.(tsx?|[cm]?js)$/.test(path)) continue;
      const text = fs.readFileSync(path, "utf8");
      const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
      function visit(node) {
        if (ts.isCallExpression(node)) {
          const callee = node.expression.getText(source);
          if (callee === "callClaude" || /(?:chat\.completions|messages|responses|embeddings|images|audio\.(?:speech|transcriptions))\.(?:create|generate)$/.test(callee)) {
            (observed[path] ??= []).push(callee);
          }
        }
        ts.forEachChild(node, visit);
      }
      visit(source);
    }
  }
  for (const root of ["server", "client/src", "scripts"]) walk(root);
  assert.deepEqual(Object.keys(observed).sort(), Object.keys(providerInventory).sort(),
    "New provider file: audit and document its instruction policy");
  for (const [file, calls] of Object.entries(observed)) {
    assert.equal(calls.length, providerInventory[file].length, `Provider call count changed in ${file}; audit it`);
    for (const decision of providerInventory[file]) {
      assert.ok(decision.purpose);
      assert.ok(["include-if-authorized-project-selected", "deliberate-skip"].includes(decision.policy));
    }
  }
});
