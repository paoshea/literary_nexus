#!/usr/bin/env node
/**
 * Sidebar coverage guardrail test.
 *
 * Enforces the platform rule from docs/TASKS.md §4:
 *   "Every sidebar item must be a discoverable dashboard card."
 *
 * Run:  node tests/sidebar-coverage.test.mjs
 *
 * Exits 1 (failing CI) if either:
 *   - the real sidebar configs contain a route with no dashboard card and
 *     no allow-list entry, OR
 *   - the underlying check itself stops detecting a known-bad case
 *     (regression guard against the script being silently broken).
 */

import {
  findMissingRoutes,
  ALLOW_LIST,
} from "../scripts/check-sidebar-coverage.mjs";

let failed = 0;

function check(name, fn) {
  try {
    fn();
    console.log(`  ok  ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL ${name}`);
    console.error(`       ${err.message}`);
  }
}

console.log("sidebar-coverage");

check("every real sidebar route is on a dashboard card or allow-listed", () => {
  const { missing, sidebarSize } = findMissingRoutes();
  if (sidebarSize === 0) {
    throw new Error(
      "Extracted 0 sidebar routes — the href regex or sidebar files moved."
    );
  }
  if (missing.length > 0) {
    throw new Error(
      `Sidebar route(s) missing from every dashboard:\n    - ${missing.join(
        "\n    - "
      )}\n  Either add a card on author-dashboard / reader-dashboard / profile, ` +
        `or add the route to ALLOW_LIST in scripts/check-sidebar-coverage.mjs.`
    );
  }
});

check("a brand-new sidebar route with no card is reported as missing", () => {
  const fake = "/__pretend_new_sidebar_page__";
  const sidebarRoutes = new Set(["/", fake]);
  const dashboardRoutes = new Set(["/"]);
  const { missing } = findMissingRoutes({ sidebarRoutes, dashboardRoutes });
  if (!missing.includes(fake)) {
    throw new Error(
      "Regression: an unmapped sidebar route was NOT flagged. " +
        "The guardrail would let new pages disappear from dashboards again."
    );
  }
});

check("an allow-listed route is never reported as missing", () => {
  const allowed = ALLOW_LIST.values().next().value;
  if (!allowed) {
    throw new Error("ALLOW_LIST is empty — nothing to test against.");
  }
  const sidebarRoutes = new Set([allowed]);
  const dashboardRoutes = new Set();
  const { missing } = findMissingRoutes({ sidebarRoutes, dashboardRoutes });
  if (missing.length !== 0) {
    throw new Error(
      `Allow-listed route ${allowed} was incorrectly flagged as missing.`
    );
  }
});

if (failed > 0) {
  console.error(`\nsidebar-coverage: ${failed} check(s) failed`);
  process.exit(1);
}

console.log("\nsidebar-coverage: all checks passed");
process.exit(0);
