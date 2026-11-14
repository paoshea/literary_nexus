import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canShowAnalytics, canShowFeature } from "../lib/feature-availability";
const read = (path: string) => readFileSync(path, "utf8");
test("normal Analytics navigation contains only audited personal reading metrics", () => {
  const normal = { platformRole: "user" };
  assert.equal(canShowAnalytics(normal, "/reading-stats"), true);
  for (const path of ["/achievements", "/achievements-dashboard", "/reading-wrapped", "/blog-analytics", "/writing-analytics", "/revenue-analytics", "/publisher-dashboard", "/tag-intelligence-dashboard", "/real-time-analytics", "/predictive-analytics", "/collaboration-analytics", "/prediction-reports", "/writing-productivity"]) {
    assert.equal(canShowAnalytics(normal, path), false, path);
  }
  for (const path of ["/real-time-analytics", "/predictive-analytics", "/prediction-reports", "/collaboration-analytics"])
    assert.equal(canShowFeature(normal, path), false);
  for (const file of ["desktop-sidebar", "bulletproof-navigation", "ultra-deployment-safe-header"])
    assert.match(read(`client/src/components/${file}.tsx`), /canShowAnalytics\(user, item\.(href|path)\)/);
});
test("Spotlight renders each feature's status, and What's New calls Learning Center coming soon", () => {
  assert.match(read("client/src/pages/home.tsx"), /\{feature\.badge\}<\/Badge>/);
  assert.match(read("client/src/pages/whats-new.tsx"), /shippedOn: "Coming soon"/);
});
test("personal reading summary avoids synthetic totals and targets", () => {
  const source = read("client/src/pages/reading-stats.tsx");
  assert.match(source, /Chapters Recorded/);
  assert.match(source, /\{readingStats.inProgress\}/);
  assert.doesNotMatch(source, /chaptersRead.*\* 25|value="goals".*>Goals<\/TabsTrigger>|readingStats.hoursRead\}h/);
  const server = read("server/routes.ts");
  const handler = server.slice(server.indexOf("app.get('/api/reading/stats'"), server.indexOf("app.get('/api/reading-progress/:bookId'"));
  assert.match(handler, /WHERE user_id = \$\{userId\}/);
  assert.match(handler, /const userId = req.user.id/);
  assert.doesNotMatch(handler, /readingGoal: 24|req.query.userId|req.body.userId/);
});
