import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { canShowFeature, comingSoonFeature, featureLabel, isPlatformOwner, MARKETPLACE_PURCHASING_ENABLED } from "../lib/feature-availability";
import { getUserTier } from "../lib/subscription-utils";

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("owner tools are hidden from normal users, irrespective of email or subscription", () => {
  for (const path of ["/enterprise-analytics", "/organization-dashboard"]) {
    assert.equal(canShowFeature({ platformRole: "user" }, path), false);
  }
  const spoofedOwner = { email: "philip.a.oshea@gmail.com", subscriptionTier: "platform_owner", platformRole: "reader" };
  assert.equal(isPlatformOwner(spoofedOwner), false);
  assert.equal(getUserTier(spoofedOwner as any), "free");
  for (const path of ["/vip-lounge", "/platform-admin", "/admin-distribution-queue", "/platform-settings", "/user-management", "/author-management", "/database-monitoring", "/content-management", "/email-broadcast", "/email-templates", "/ai-testing-zone", "/api-key-testing", "/debug", "/analytics-dashboard", "/analytics"]) {
    assert.equal(canShowFeature(spoofedOwner, path), false, path);
    assert.equal(canShowFeature(null, path), false, path);
    assert.equal(canShowFeature({ platformRole: "platform_owner" }, path), true, path);
  }
});

test("paused features cannot mount; repaired Co-Reading remains available", () => {
  assert.equal(comingSoonFeature("/learning-center"), "Learning Center");
  assert.match(featureLabel("/learning-center", "Learning Center"), /Coming soon/);
  assert.equal(comingSoonFeature("/co-reading"), null);
  assert.equal(comingSoonFeature("/co-reading/42"), null);
  assert.equal(canShowFeature(null, "/books"), true);
  assert.equal(canShowFeature(null, "/voice-ai"), false);
  const app = read("App.tsx");
  assert.ok(app.indexOf("const pausedFeature =") < app.indexOf('path="/learning-center"'));
  assert.match(app, /!canShowFeature\(user, path\)/);
  assert.match(read("pages/book-reader.tsx"), /<ChapterNarrationControls/);
});

test("desktop/mobile menus, home and reader/author hubs use the common visibility policy", () => {
  for (const file of ["components/desktop-sidebar.tsx", "components/ultra-deployment-safe-header.tsx", "components/bulletproof-navigation.tsx", "pages/home.tsx", "pages/author-dashboard.tsx", "pages/reader-dashboard.tsx"]) {
    assert.match(read(file), /canShowFeature\(user, /, file);
  }
});

test("marketplace purchase entry points are disabled and mutations fail closed", () => {
  assert.equal(MARKETPLACE_PURCHASING_ENABLED, false);
  for (const file of ["pages/self-publishing-marketplace.tsx", "pages/marketplace/item-detail.tsx"]) {
    const source = read(file);
    assert.match(source, /if \(!MARKETPLACE_PURCHASING_ENABLED\) throw new Error/);
    assert.match(source, /disabled=\{!MARKETPLACE_PURCHASING_ENABLED/);
    assert.match(source, /Purchasing — Coming soon/);
  }
  const marketplace = read("pages/self-publishing-marketplace.tsx");
  assert.doesNotMatch(marketplace, /user\?\.email ===/);
  assert.match(marketplace, /Boolean\(false\) && \(\s*<TabsContent value="tests"/);
  assert.doesNotMatch(read("pages/learning-center.tsx"), /Math\.floor\(Math\.random\(\) \* 30\) \+ 70/);
});

test("analytics handles the backend no-data response without reading nonexistent metrics", () => {
  assert.match(read("pages/analytics-dashboard.tsx"), /No verified historical analytics data yet/);
  assert.match(read("pages/analytics-dashboard.tsx"), /if \(isError \|\| !platformStats/);
});
