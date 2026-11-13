import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { once } from "node:events";
import ts from "typescript";
import express from "express";
import WebSocket from "ws";
import * as orm from "drizzle-orm";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { MetricsCache, METRICS_TTL_MS, backgroundMetricsEnabled } from "../server/metrics-cache.ts";
import { runMetricsQuery } from "../server/metrics-query.ts";

// Execute the actual modules with explicit dependency injection: importing the
// application db module would also start unrelated monitoring/worker services.
function load(file, dependencies) {
  const code = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", code)(name => {
    assert.ok(name in dependencies, `Unexpected import ${name}`);
    return dependencies[name];
  }, module, module.exports);
  return module.exports;
}
const policy = { MetricsCache, METRICS_TTL_MS, backgroundMetricsEnabled };
const { ComprehensiveAnalyticsService } = load("server/comprehensive-analytics-service.ts", {
  ws: WebSocket, "./metrics-cache": policy,
  "./owner-metrics-snapshot": { collectOwnerSnapshot: () => { throw new Error("Unexpected real collection"); } },
});
const { RealTimeAnalyticsEngine } = load("server/real-time-analytics-engine.ts", {
  ws: WebSocket, "./metrics-cache": policy, "./db": { db: {} }, "@shared/schema": {},
  "drizzle-orm": orm, "./enhanced-predictive-analytics-service": { enhancedPredictiveAnalyticsService: {} },
});
const { setupPlatformAnalyticsAPI } = load("server/platform-analytics-api.ts", {
  "./comprehensive-analytics-service": {}, "./db": { db: {} }, "@shared/schema": {}, "drizzle-orm": orm,
});

test("both collectors start no timers in production, even with the flag enabled; development requires explicit opt-in", () => {
  const originalTimeout = global.setTimeout, originalInterval = global.setInterval;
  let timers = 0;
  global.setTimeout = global.setInterval = () => { timers++; return { unref() {} }; };
  try {
    for (const env of [{ NODE_ENV: "production", ENABLE_BACKGROUND_METRICS: "true" },
      { NODE_ENV: "production" }, { NODE_ENV: "development" }, { NODE_ENV: "test", ENABLE_BACKGROUND_METRICS: "true" }]) {
      new ComprehensiveAnalyticsService(async () => ({}), env);
      new RealTimeAnalyticsEngine(env);
    }
    assert.equal(timers, 0);
    const dev = { NODE_ENV: "development", ENABLE_BACKGROUND_METRICS: "true" };
    new ComprehensiveAnalyticsService(async () => ({}), dev);
    new RealTimeAnalyticsEngine(dev);
    assert.equal(timers, 3);
  } finally { global.setTimeout = originalTimeout; global.setInterval = originalInterval; }
});

test("concurrent refreshes share one promise; reads and fresh-cache refreshes never collect", async () => {
  let now = 1000, calls = 0, finish;
  const cache = new MetricsCache(() => { calls++; return new Promise(r => { finish = r; }); }, () => now);
  assert.equal(cache.read().data, null); assert.equal(calls, 0);
  const first = cache.refresh();
  assert.equal(cache.refresh(), first);
  await Promise.resolve();
  finish({ count: 12 }); await first;
  const stamp = cache.read().lastUpdated;
  for (let i = 0; i < 20; i++) { cache.read(); await cache.refresh(); }
  assert.equal(calls, 1); assert.equal(cache.read().lastUpdated, stamp);
  now += METRICS_TTL_MS;
  assert.equal(cache.read().stale, true); assert.equal(calls, 1);
  const next = cache.refresh(); await Promise.resolve(); finish({ count: 13 }); await next;
  assert.equal(calls, 2); assert.equal(cache.read().data.count, 13);
});

test("failures count once per collection, preserve last success and timestamp, and circuit-break without timers", async () => {
  let now = 0, fails = false, calls = 0;
  const cache = new MetricsCache(async () => { calls++; if (fails) throw new Error("database unavailable"); return { real: 10 }; }, () => now);
  await cache.refresh(); const updated = cache.read().lastUpdated;
  now += METRICS_TTL_MS; fails = true;
  for (let i = 0; i < 5; i++) {
    const first = cache.refresh();
    const second = cache.refresh();
    assert.equal(first, second);
    await assert.rejects(first, /database unavailable/);
  }
  assert.equal(cache.read().consecutiveFailures, 5);
  assert.equal(cache.read().lastUpdated, updated);
  assert.deepEqual(cache.read().data, { real: 10 });
  await assert.rejects(cache.refresh(), /retry in one minute/);
  assert.equal(calls, 6);
  now += 60_000; fails = false; await cache.refresh();
  assert.equal(cache.read().consecutiveFailures, 0);
  assert.equal(cache.read().error, null);
});

test("owner routes reject anonymous/non-admin users and polling never triggers collection", async () => {
  let user, calls = 0, finish;
  const service = new ComprehensiveAnalyticsService(() => { calls++; return new Promise(r => { finish = r; }); }, { NODE_ENV: "test" });
  const app = express();
  app.use((req, _res, next) => { req.user = user; next(); });
  setupPlatformAnalyticsAPI(app, service);
  const server = app.listen(0, "127.0.0.1"); await once(server, "listening");
  const url = `http://127.0.0.1:${server.address().port}`;
  const paths = ["/metrics/live", "/metrics/users/active", "/metrics/content/live", "/metrics/system/health", "/dashboard/summary", "/analytics/subscribe", "/metrics/revenue/live"];
  try {
    for (const [identity, status] of [[undefined, 401], [{ id: "reader", isAdmin: true }, 403]]) {
      user = identity;
      for (const path of paths) assert.equal((await fetch(url + "/api/platform-admin" + path)).status, status);
      assert.equal((await fetch(url + "/api/platform-admin/metrics/refresh", { method: "POST", headers: { "x-test-mode": "true" } })).status, status);
    }
    user = { id: "owner", platformRole: "platform_owner" };
    for (const path of paths.slice(0, 5)) {
      const response = await fetch(url + "/api/platform-admin" + path);
      assert.equal(response.status, 200); assert.equal((await response.json()).data, null);
    }
    assert.equal(calls, 0);
    const requests = Array.from({ length: 8 }, () => fetch(url + "/api/platform-admin/metrics/refresh", { method: "POST" }));
    while (!finish) await new Promise(r => setTimeout(r, 5));
    finish({ live: { platform: { totalUsers: 10 } }, user: {}, content: {}, system: {}, summary: {} });
    assert.ok((await Promise.all(requests)).every(r => r.status === 200));
    assert.equal(calls, 1);
    user = { id: "admin", isPlatformAdmin: true };
    await fetch(url + "/api/platform-admin/metrics/refresh", { method: "POST" });
    assert.equal(calls, 1);
    for (const path of paths.slice(0, 5)) await fetch(url + "/api/platform-admin" + path);
    assert.equal(calls, 1);
  } finally { await new Promise(r => server.close(r)); service.destroy(); }
});

test("query runner destroys a failed or network-timed-out connection and never reuses it", async () => {
  const commands = [], releases = [];
  const fakePool = { connect: async () => ({
    query: async q => { commands.push(q); if (q.text === "SELECT expensive") throw new Error("Query read timeout"); return { rows: [] }; },
    release: destroy => releases.push(destroy),
  }) };
  await assert.rejects(runMetricsQuery(fakePool, "SELECT expensive"), /timeout/);
  assert.deepEqual(releases, [true]);
  assert.ok(commands.every(q => q.query_timeout === 15_000));
  assert.ok(!commands.some(q => q.text === "COMMIT"));
});

test("real development PostgreSQL cancels overdue SELECT; query settings are session-local; snapshot SQL executes read-only", async () => {
  assert.notEqual(process.env.NODE_ENV, "production");
  assert.ok(process.env.DATABASE_URL, "Development database required");
  neonConfig.webSocketConstructor = WebSocket;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 15000 });
  try {
    const before = (await pool.query("SHOW statement_timeout")).rows[0].statement_timeout;
    await assert.rejects(runMetricsQuery(pool, "SELECT pg_sleep(0.3)", [], 40), error => error.code === "57014");
    assert.equal((await pool.query("SHOW statement_timeout")).rows[0].statement_timeout, before);
    const { collectOwnerSnapshot } = load("server/owner-metrics-snapshot.ts", { "./db": { pool }, "./metrics-query": { runMetricsQuery } });
    const snapshot = await collectOwnerSnapshot();
    assert.ok(Number.isInteger(snapshot.user.totalUsers));
    assert.equal(snapshot.summary.cards[0].value, snapshot.user.totalUsers);
    assert.equal(snapshot.live.platform.totalUsers, snapshot.user.totalUsers);
    assert.equal(snapshot.live.predictions, undefined);
    assert.equal(snapshot.system.api, undefined);
    assert.equal((await pool.query("SHOW statement_timeout")).rows[0].statement_timeout, before);
    assert.equal((await pool.query("SHOW transaction_read_only")).rows[0].transaction_read_only, "off");
  } finally { await pool.end(); }
});

test("dashboard defaults to no live polling, manual refresh uses POST, and timestamp comes from server", () => {
  const source = readFileSync("client/src/pages/PlatformOwnerDashboard.tsx", "utf8");
  assert.match(source, /\[isLiveMode, setIsLiveMode\] = useState\(false\)/);
  assert.match(source, /apiRequest\('POST', '\/api\/platform-admin\/metrics\/refresh'\)/);
  assert.match(source, /new Date\(liveMetrics\.lastUpdated\)/);
  assert.doesNotMatch(source, /Math\.random|data\.api\.|estimatedWordsToday|foundingMemberProgress/);
  assert.match(source, /DatabaseMonitoringPanel onDemand/);
});
