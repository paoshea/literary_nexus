import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { legacyAppDestination } from "../client/src/lib/legacy-app-links.ts";
import { comingSoonFeature } from "../client/src/lib/feature-availability.ts";

function literal(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map(s => "123" + s.literal.text).join("");
  if (ts.isJsxExpression(node) && node.expression) return literal(node.expression);
  return null;
}

export function auditAppLinks() {
  const router = fs.readFileSync("client/src/App.tsx", "utf8");
  const routes = [...router.matchAll(/<Route\s+path=["']([^"']+)["']/g)].map(m => m[1]);
  const patterns = routes.map(p => new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/:\w+/g, "[^/]+").replace(/\*/g, ".*") + "/?$"));
  const guardedAliases = new Set(["/login", "/auth-register"]);
  const missing = [];
  let files = 0, links = 0;
  function resolves(destination, depth = 0) {
    if (depth > 4) return false;
    if (guardedAliases.has(destination) || comingSoonFeature(destination)) return true;
    const redirect = legacyAppDestination(destination);
    if (redirect) return resolves(redirect, depth + 1);
    return patterns.some(pattern => pattern.test(destination));
  }
  function scan(file) {
    files++;
    const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    function check(node) {
      if (ts.isConditionalExpression(node)) { check(node.whenTrue); check(node.whenFalse); return; }
      if (ts.isJsxExpression(node) && node.expression) { check(node.expression); return; }
      const value = literal(node);
      if (!value?.startsWith("/") || value.startsWith("//")) return;
      const pathname = value.split(/[?#]/)[0];
      // API/download/static URLs are not client-side page navigation.
      if (/^\/(api|uploads|assets|docs|images|fonts|icons)\b/.test(pathname)) return;
      if (["public", "client/public"].some(dir => fs.existsSync(dir + pathname) && fs.statSync(dir + pathname).isFile())) return;
      links++;
      if (!resolves(pathname)) missing.push({ file, line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1, destination: value });
    }
    function walk(node) {
      if (ts.isJsxAttribute(node) && ["href", "to"].includes(node.name.getText(source)) && node.initializer) check(node.initializer);
      if (ts.isPropertyAssignment(node) && ["href", "to"].includes(node.name.getText(source).replace(/["']/g, ""))) check(node.initializer);
      if (ts.isCallExpression(node) && /^(navigate|setLocation|setLocationPath|window\.location\.(assign|replace))$/.test(node.expression.getText(source)) && node.arguments[0]) check(node.arguments[0]);
      ts.forEachChild(node, walk);
    }
    walk(source);
  }
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) { if (!["tests", "__tests__"].includes(entry.name)) visit(file); }
      else if (/\.[tj]sx?$/.test(file) && !file.includes(".test.")) scan(file);
    }
  }
  visit("client/src");
  return { files, links, routes: routes.length, missing };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = auditAppLinks();
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.missing.length ? 1 : 0;
}
