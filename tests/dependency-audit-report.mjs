// Usage: node tests/dependency-audit-report.mjs LOCKFILE AUDIT_JSON PROD_AUDIT_JSON
// Package-level findings, not advisory counts or proof of exploitability.
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
const [lockFile, auditFile, prodFile] = process.argv.slice(2);
const lock = JSON.parse(fs.readFileSync(lockFile)).packages;
const audit = JSON.parse(fs.readFileSync(auditFile)).vulnerabilities;
const prod = JSON.parse(fs.readFileSync(prodFile)).vulnerabilities;
const buildResult = await build({ entryPoints: ["server/index.ts"], bundle: true,
  packages: "external", platform: "node", format: "esm", write: false, metafile: true });
const developmentOnlyRoots = new Set(["vite", "@replit/vite-plugin-cartographer",
  "@replit/vite-plugin-runtime-error-modal", "@vitejs/plugin-react"]);
const packageName = name => name.startsWith("@") ? name.split("/").slice(0, 2).join("/") : name.split("/")[0];
const roots = new Set(Object.values(buildResult.metafile.outputs).flatMap(output =>
  output.imports.filter(i => i.external).map(i => packageName(i.path)))
  .filter(name => !developmentOnlyRoots.has(name) && lock[`node_modules/${name}`]));
function resolve(from, name) {
  let dir = from;
  while (true) {
    const candidate = `${dir ? dir + "/" : ""}node_modules/${name}`;
    if (lock[candidate]) return candidate;
    if (!dir) return null;
    dir = path.posix.dirname(dir);
    if (dir === ".") dir = "";
  }
}
const reachable = new Set();
function visit(key) {
  if (!key || reachable.has(key)) return;
  reachable.add(key);
  const p = lock[key];
  for (const name of Object.keys({ ...p.dependencies, ...p.optionalDependencies, ...p.peerDependencies })) {
    visit(resolve(key, name));
  }
}
for (const root of roots) visit(`node_modules/${root}`);
const groups = { serverReachable: [], otherProductionInstalled: [], developmentOnly: [] };
for (const [name, finding] of Object.entries(audit)) {
  const group = !prod[name] ? "developmentOnly" :
    finding.nodes.some(node => reachable.has(node)) ? "serverReachable" : "otherProductionInstalled";
  groups[group].push({ name, severity: finding.severity });
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(groups).map(([name, findings]) =>
  [name, { counts: Object.fromEntries(["critical", "high", "moderate", "low"].map(severity =>
    [severity, findings.filter(f => f.severity === severity).length])), findings }])), null, 2));
