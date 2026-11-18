import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { comingSoonFeature, featureLabel } from "../lib/feature-availability";

test("legacy document editing is coming soon, including deep links; co-reading stays available", () => {
  for (const path of ["/real-time-collaboration", "/real-time-collaboration?session=7", "/real-time-collaboration/7"]) {
    assert.equal(comingSoonFeature(path), "Live document editing");
    assert.match(featureLabel(path, "Collaboration"), /Coming soon/);
  }
  for (const path of ["/co-reading", "/co-reading/7", "/collaborative-quote-book"])
    assert.equal(comingSoonFeature(path), null);
  const app = readFileSync("client/src/App.tsx", "utf8");
  assert.ok(/if \(pausedFeature\) \{/.test(app), "Router checks paused features");
  assert.ok(/<FeatureUnavailable title=\{pausedFeature\}/.test(app), "Router renders the unavailable notice");
  assert.ok(/isAuthenticated \? <AppLayout>\{notice\}<\/AppLayout> : notice/.test(app), "Signed-in notices retain the shared header");
});

test("legacy editor promotional links no longer claim availability", () => {
  assert.match(readFileSync("client/src/pages/collaboration-hub.tsx", "utf8"), /Live document editing — Coming soon/);
  for (const file of ["landing", "onboarding-showcase", "enhanced-onboarding-flow"])
    assert.match(readFileSync(`client/src/pages/${file}.tsx`, "utf8"), /COMING SOON/);
});

test("unimplemented chapter invitation and assignment screens are unavailable, including deep links", () => {
  for (const path of ["/book-collaborate", "/book-collaborate/79", "/chapter-collaborate",
    "/chapter-collaborate/32?tab=history"]) {
    assert.equal(comingSoonFeature(path), "Chapter invitations and assignments");
    assert.match(featureLabel(path, "Collaborate"), /Coming soon/);
  }
});
