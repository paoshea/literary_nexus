#!/usr/bin/env node
/**
 * Sidebar + mobile coverage guardrail test.
 *
 * Enforces the platform rule from docs/TASKS.md §4:
 *   "Every sidebar item must be a discoverable dashboard card."
 *
 * In addition to the desktop-sidebar check, this also exercises the
 * mobile/header coverage and mobile-parity checks so a page can't slip
 * out of mobile menus without being noticed.
 *
 * Run:  node tests/sidebar-coverage.test.mjs
 *
 * Exits 1 (failing CI) if any of these fail:
 *   - the real sidebar configs contain a route with no dashboard card
 *     and no allow-list entry;
 *   - the mobile/header surfaces link to a page that isn't on the
 *     desktop sidebar, isn't on a dashboard card, and isn't on
 *     MOBILE_ALLOW_LIST;
 *   - a desktop sidebar route has no mobile/header entry and isn't on
 *     DESKTOP_ONLY_ALLOW_LIST;
 *   - the underlying checks themselves stop detecting a known-bad case
 *     (regression guard against a script being silently broken).
 */

import {
  findMissingRoutes,
  findMissingMobileRoutes,
  findRoutesMissingFromMobile,
  findMissingInPageRoutes,
  findOrphanedSubPages,
  ALLOW_LIST,
  MOBILE_ALLOW_LIST,
  DESKTOP_ONLY_ALLOW_LIST,
  IN_PAGE_ALLOW_LIST,
  IN_PAGE_NAV_FILES,
  SUB_PAGES,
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

check("every real mobile/header route is reachable from sidebar/dashboard or mobile-allow-listed", () => {
  const { missing, mobileSize } = findMissingMobileRoutes();
  if (mobileSize === 0) {
    throw new Error(
      "Extracted 0 mobile/header routes — the href regex or MOBILE_NAV_FILES moved."
    );
  }
  if (missing.length > 0) {
    throw new Error(
      `Mobile/header route(s) point at pages that aren't on the desktop sidebar, ` +
        `aren't on any dashboard card, and aren't on MOBILE_ALLOW_LIST:\n    - ${missing.join(
          "\n    - "
        )}\n  Either expose the route on the desktop sidebar, add it to MOBILE_ALLOW_LIST in ` +
        `scripts/check-sidebar-coverage.mjs (with a comment), or remove the dead link.`
    );
  }
});

check("a brand-new mobile-only route with no sidebar entry is reported as missing", () => {
  const fake = "/__pretend_dead_mobile_link__";
  const mobileRoutes = new Set([fake]);
  const sidebarRoutes = new Set();
  const dashboardRoutes = new Set();
  const { missing } = findMissingMobileRoutes({
    mobileRoutes,
    sidebarRoutes,
    dashboardRoutes,
  });
  if (!missing.includes(fake)) {
    throw new Error(
      "Regression: an unmapped mobile/header route was NOT flagged. " +
        "Dead mobile links would slip through the guardrail."
    );
  }
});

check("a mobile-allow-listed route is never reported as missing-mobile", () => {
  const allowed = MOBILE_ALLOW_LIST.values().next().value;
  if (!allowed) {
    throw new Error("MOBILE_ALLOW_LIST is empty — nothing to test against.");
  }
  const mobileRoutes = new Set([allowed]);
  const sidebarRoutes = new Set();
  const dashboardRoutes = new Set();
  const { missing } = findMissingMobileRoutes({
    mobileRoutes,
    sidebarRoutes,
    dashboardRoutes,
  });
  if (missing.length !== 0) {
    throw new Error(
      `Mobile-allow-listed route ${allowed} was incorrectly flagged as missing.`
    );
  }
});

check("every real sidebar route is also on a mobile/header surface or desktop-only-allow-listed", () => {
  const { missing, sidebarSize, mobileSize } = findRoutesMissingFromMobile();
  if (sidebarSize === 0 || mobileSize === 0) {
    throw new Error(
      "Extracted 0 sidebar or mobile routes — the href regex or nav file lists moved."
    );
  }
  if (missing.length > 0) {
    throw new Error(
      `Desktop sidebar route(s) have NO mobile/header entry, leaving mobile users with no way to reach them:\n    - ${missing.join(
        "\n    - "
      )}\n  Either add the route to a mobile/header nav file, or add it to ` +
        `DESKTOP_ONLY_ALLOW_LIST in scripts/check-sidebar-coverage.mjs (with a comment).`
    );
  }
});

check("a brand-new sidebar-only route with no mobile entry is reported as missing-from-mobile", () => {
  const fake = "/__pretend_new_desktop_only_page__";
  const sidebarRoutes = new Set(["/", fake]);
  const mobileRoutes = new Set(["/"]);
  const { missing } = findRoutesMissingFromMobile({ sidebarRoutes, mobileRoutes });
  if (!missing.includes(fake)) {
    throw new Error(
      "Regression: a sidebar route absent from every mobile surface was NOT flagged. " +
        "Pages would silently disappear from mobile navigation."
    );
  }
});

check("a desktop-only-allow-listed route is never reported as missing-from-mobile", () => {
  const allowed = DESKTOP_ONLY_ALLOW_LIST.values().next().value;
  if (!allowed) {
    throw new Error("DESKTOP_ONLY_ALLOW_LIST is empty — nothing to test against.");
  }
  const sidebarRoutes = new Set([allowed]);
  const mobileRoutes = new Set();
  const { missing } = findRoutesMissingFromMobile({ sidebarRoutes, mobileRoutes });
  if (missing.length !== 0) {
    throw new Error(
      `Desktop-only-allow-listed route ${allowed} was incorrectly flagged as missing-from-mobile.`
    );
  }
});

check("every real in-page link is reachable from sidebar/dashboard/mobile or in-page-allow-listed", () => {
  const { missing, inPageSize } = findMissingInPageRoutes();
  if (inPageSize === 0) {
    throw new Error(
      "Extracted 0 in-page nav routes — the href regex or IN_PAGE_NAV_FILES moved."
    );
  }
  if (missing.length > 0) {
    throw new Error(
      `In-page link(s) (from ${IN_PAGE_NAV_FILES.join(", ")}) point at pages that ` +
        `aren't on the sidebar, dashboard, or mobile/header surfaces, and aren't on ` +
        `IN_PAGE_ALLOW_LIST:\n    - ${missing.join("\n    - ")}\n  Either add the route ` +
        `to a nav surface, add it to IN_PAGE_ALLOW_LIST in scripts/check-sidebar-coverage.mjs ` +
        `(with a comment), or remove the dead in-page link.`
    );
  }
});

check("a brand-new dead in-page link is reported as missing", () => {
  const fake = "/__pretend_dead_in_page_link__";
  const inPageRoutes = new Set([fake]);
  const sidebarRoutes = new Set();
  const dashboardRoutes = new Set();
  const mobileRoutes = new Set();
  const { missing } = findMissingInPageRoutes({
    inPageRoutes,
    sidebarRoutes,
    dashboardRoutes,
    mobileRoutes,
  });
  if (!missing.includes(fake)) {
    throw new Error(
      "Regression: an unmapped in-page link was NOT flagged. " +
        "Dead links inside settings/hub pages would slip through the guardrail."
    );
  }
});

check("an in-page-allow-listed route is never reported as missing-in-page", () => {
  const allowed = IN_PAGE_ALLOW_LIST.values().next().value;
  if (!allowed) {
    throw new Error("IN_PAGE_ALLOW_LIST is empty — nothing to test against.");
  }
  const inPageRoutes = new Set([allowed]);
  const sidebarRoutes = new Set();
  const dashboardRoutes = new Set();
  const mobileRoutes = new Set();
  const { missing } = findMissingInPageRoutes({
    inPageRoutes,
    sidebarRoutes,
    dashboardRoutes,
    mobileRoutes,
  });
  if (missing.length !== 0) {
    throw new Error(
      `In-page-allow-listed route ${allowed} was incorrectly flagged as missing.`
    );
  }
});

check("every documented sub-page is still linked from its declared parent in-page surface", () => {
  const { orphans, subPagesSize } = findOrphanedSubPages();
  if (subPagesSize === 0) {
    throw new Error(
      "SUB_PAGES is empty — nothing to verify. Add sub-page → parent mappings."
    );
  }
  if (orphans.length > 0) {
    const lines = orphans
      .map((o) => `${o.route}  (expected in ${o.parent})`)
      .join("\n    - ");
    throw new Error(
      `Documented sub-page(s) are no longer linked from their declared parent in-page ` +
        `file:\n    - ${lines}\n  Either restore the link in the parent file, change ` +
        `SUB_PAGES in scripts/check-sidebar-coverage.mjs to point at the new parent, or ` +
        `remove the entry if the sub-page is gone.`
    );
  }
});

check("a sub-page whose parent doesn't link to it is reported as orphaned", () => {
  const fakeRoute = "/__pretend_orphaned_subpage__";
  const fakeParent = "client/src/pages/collaboration-hub.tsx"; // exists, won't contain the fake route
  const subPages = { [fakeRoute]: fakeParent };
  const { orphans } = findOrphanedSubPages({ subPages });
  if (!orphans.some((o) => o.route === fakeRoute)) {
    throw new Error(
      "Regression: a sub-page absent from its declared parent file was NOT flagged. " +
        "Sub-pages would silently orphan when someone removes the link."
    );
  }
});

check("a sub-page whose parent DOES link to it is not reported as orphaned", () => {
  const realPair = Object.entries(SUB_PAGES)[0];
  if (!realPair) {
    throw new Error("SUB_PAGES is empty — cannot exercise the linked path.");
  }
  const [route, parent] = realPair;
  const subPages = { [route]: parent };
  const parentHrefs = new Map([[parent, new Set([route])]]);
  const { orphans } = findOrphanedSubPages({ subPages, parentHrefs });
  if (orphans.length !== 0) {
    throw new Error(
      `Sub-page ${route} was incorrectly flagged as orphaned even though its parent ` +
        `file links to it.`
    );
  }
});

if (failed > 0) {
  console.error(`\nsidebar-coverage: ${failed} check(s) failed`);
  process.exit(1);
}

console.log("\nsidebar-coverage: all checks passed");
process.exit(0);
