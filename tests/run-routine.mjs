import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

// Excludes *.live.mjs. Unsafe obsolete Vitest suites have been deleted.
// See docs/obsolete-subscription-tests.md and docs/book-instructions-follow-up.md.
if (process.env.NODE_ENV === "production") throw new Error("Routine DB tests are development-only");
if (!process.env.DATABASE_URL) throw new Error("npm test requires development DATABASE_URL and current schema");
const suites = readdirSync("tests").filter(f => f.endsWith(".test.mjs")).map(f => `tests/${f}`);
function collect(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) collect(p);
    else if (/\.test\.tsx?$/.test(e.name)) suites.push(p);
  }
}
collect("client/src");
for (const file of suites.sort()) {
  console.log(`\n=== ${file} ===`);
  const child = spawnSync(process.execPath, ["--import", "tsx", "--test", "--test-force-exit", file], {
    stdio: "inherit", timeout: 180000, env: { ...process.env, NODE_ENV: "test" },
  });
  if (child.error || child.status !== 0) {
    console.error(`Routine suite failed: ${file}`);
    process.exit(1);
  }
}
console.log(`\nAll ${suites.length} routine suites passed. No live provider tests were run.`);
