import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

// Only maintained node:test suites. Never execute legacy subscription scripts,
// setup/seed scripts, or opt-in live tests against the shared database.
const suites = readdirSync("tests").filter(f => f.endsWith(".test.mjs")).sort();
for (const file of suites) {
  console.log(`\n=== ${file} ===`);
  const result = spawnSync(process.execPath, ["--import", "tsx", "--test", "--test-force-exit", `tests/${file}`], {
    stdio: "inherit", timeout: 180000,
  });
  if (result.error || result.status !== 0) process.exit(1);
}
console.log(`All ${suites.length} routine suites passed.`);
