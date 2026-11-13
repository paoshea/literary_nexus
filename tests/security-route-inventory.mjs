import ts from "typescript";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

export const BASE = "c781c9cc";
export function inventory(ref) {
  const files = execFileSync("git", ["ls-tree", "-r", "--name-only", ref || BASE, "server"], {encoding:"utf8"})
    .trim().split("\n").filter(f => f.endsWith(".ts"));
  const rows = [];
  for (const file of files) {
    const source = ref ? execFileSync("git", ["show", `${ref}:${file}`], {encoding:"utf8"}) : readFileSync(file,"utf8");
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    function visit(n) {
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) &&
          /^(get|post|put|patch|delete|all|head|options|use)$/.test(n.expression.name.text) &&
          n.arguments[0] && ts.isStringLiteral(n.arguments[0]) &&
          n.arguments[0].text.startsWith("/") &&
          /^(app|router|subscriptionRoutes)$/.test(n.expression.expression.getText(sf))) {
        const args = [...n.arguments].slice(1);
        rows.push({
          file, line: sf.getLineAndCharacterOfPosition(n.getStart()).line+1,
          method: n.expression.name.text.toUpperCase(), path: n.arguments[0].text,
          guards: args.filter(a=>!ts.isArrowFunction(a)&&!ts.isFunctionExpression(a)).map(a=>a.getText(sf)),
          handlers: args.filter(a=>ts.isArrowFunction(a)||ts.isFunctionExpression(a)).map(a=>a.getText(sf)),
          source: n.getText(sf),
        });
      }
      ts.forEachChild(n,visit);
    }
    visit(sf);
  }
  return rows;
}

export function compileHandler(text, dependencies) {
  const js = ts.transpile(`const handler = ${text}`, {target:ts.ScriptTarget.ES2022});
  // Keep application debug dumps out of the test runner's output/IPC stream.
  // Assertions and warnings/errors remain visible; individual tests can inject a logger.
  const scope = { console: { ...console, log() {} }, ...dependencies };
  return new Function(...Object.keys(scope), `${js}; return handler;`)(...Object.values(scope));
}
