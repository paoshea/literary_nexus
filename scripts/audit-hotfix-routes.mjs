// Read-only source inventory. Does not import/start the application.
// node --import tsx scripts/audit-hotfix-routes.mjs > /tmp/hotfix-route-inventory.md
import { inventory, BASE } from "../tests/security-route-inventory.mjs";
import { isDevelopmentRoute, removedRoutes } from "../server/security/route-policy.ts";

const base=inventory(BASE), current=inventory();
const mounts={
  "server/routes.ts":"",
  "server/replitAuth.ts":"",
  "server/database-health-api.ts":"",
  "server/platform-analytics-api.ts":"",
  "server/final-security-integration.ts":"",
  "server/security-route-override.ts":"",
  "server/routes/organizationRoutes.ts":"/api/organizations",
  "server/routes/subscription-routes.ts":"/api/subscription",
  "server/routes/ai-systems-routes.ts":"/api/ai-systems",
  "server/routes/ai-credit-routes.ts":"/api/ai-credits",
  "server/routes/engagement-routes.ts":"/api/engagement",
  "server/routes/family-routes.ts":"/api/family",
  "server/routes/marketplace-routes.ts":"/api/marketplace",
};
const knownPublic=[
  /^\/api\/(?:login|callback|logout|health)$/,
  /^\/api\/auth\/(?:login|logout|register|forgot-password|reset-password)$/,
  /^\/api\/(?:search|forum|annotations\/public|quote-reactions|achievements\/leaderboard|community-challenges|live-sessions|qa-sessions|marketplace|onboarding\/weekly-features|founding-members\/public-stats|subscription-plans)/,
  /^\/api\/(?:subscription\/plans|self-publishing\/plans|public\/books|marketing\/track|demo\/|referrals\/validate)/,
];
const fixedAuth=new Set(["/api/writing/mood-entries","/api/books/:bookId/reading-heatmap","/api/upload/document","/api/upload/media"]);
function disposition(r,path) {
  if(!(r.file in mounts)) return "UNMOUNTED: no entrypoint registration found; not claimed reachable";
  if(["/api/subscription/webhook","/api/stripe-webhook","/api/organizations/billing/webhook","/api/webhooks/stripe"].includes(path)) return "FIXED: retired, HTTP 410 before legacy routers";
  if(path==="/api/stripe/webhook") return "FIXED: exact raw-body signature required; idempotent audit only, no entitlement grants";
  if(removedRoutes.has(path)) return "FIXED: removed; 404 in all environments";
  if(isDevelopmentRoute(path)) return "FIXED: production 404/unregistered; development stored-admin guard";
  if(path.startsWith("/api/admin/database/")) return "FIXED: authenticated stored-admin, all environments";
  if(path.startsWith("/api/ai-systems/")) return "FIXED: authenticated router mount; ownership still requires review";
  if(fixedAuth.has(path)) return "FIXED: authentication; mood/heatmap identity from session";
  if(r.file==="server/routes.ts"&&path.startsWith("/api/ai/favorites")) return "FIXED: unsafe duplicates removed; authenticated session-scoped create/list retained";
  if(r.guards.some(g=>/isAuthenticated|withAuth|requireAuth|requirePlatform|authenticate/.test(g))) return "EXISTING AUTH: see middleware; not independently ownership-audited";
  if(/webhook/.test(path)) return /constructEvent/.test(r.source)
    ? "INTENDED-PUBLIC: signature verification present; body-parser/registration ordering needs payment review"
    : "UNSURE / SECURITY BLOCKER: no signature verification in this handler; do not call this signed";
  if(/req\.user|getAuthenticatedUser|req\.session/.test(r.source)) return "INLINE AUTH/SESSION CHECK: inspect listed handler; not a fabricated identity";
  if(knownPublic.some(re=>re.test(path))) return "INTENDED-PUBLIC: discovery/auth recovery/referral validation/demo/tracking; not an authorization bypass";
  return "UNSURE: no proven auth guard; requires product/access-policy review";
}
const esc=s=>String(s).replaceAll("|","\\|").replaceAll("\n"," ");
console.log(`# Hotfix route inventory\n\nBase: ${BASE}. Live deployment SHA unverified. All entries below exist in the chosen base, NOT verified live code.\n`);
console.log("Scope: every literal Express app/router/subscriptionRoutes registration in tracked server TypeScript. Includes duplicate registrations and unmounted modules. USE rows show mounts. Dynamic paths, WebSocket messages, object-level ownership and external consumers are not proven by this static inventory. Source locations refer to the base. Potential effects are conservative source-call indicators, not proof a call completed. Read-only/authentication endpoints may contain writes in helpers; public routes below must not be interpreted as abuse-free.\n");
console.log("## Remaining boundaries\n\n- The base had unsigned payment handlers. The hotfix now retires duplicate URLs with 410 and verifies exact raw-body signatures on /api/stripe/webhook before idempotent audit persistence. It does not activate paid entitlements.\n- Public manuscript/chapter/export access, collaboration aggregates, profile/follower reads, and some health/status endpoints have no uniform policy; marked UNSURE rather than guessed public.\n- Unmounted enhanced-publishing and performance/notification routers are listed separately; adding a mount later requires an auth audit.\n- No external-service configuration or mobile deployment was available to prove absence of an out-of-repository referral caller. No in-repository caller was found; signup handles conversion internally.\n");
console.log("| Method | Base path (mount resolved where known) | Base file:line | Existing middleware / checks | Potential effects / call evidence | Hotfix classification |");
console.log("|---|---|---|---|---|---|");
for(const r of base) {
  const path=(mounts[r.file]??"")+r.path;
  const calls=[...new Set(r.source.match(/\b(?:send\w*Email\w*|notify\w+|create\w+|update\w+|delete\w+|insert|generate\w+|record\w+|track\w+|seed\w+|constructEvent|openai|anthropic|deepseek)\b/g)||[])].slice(0,15);
  let guard=r.guards.join(", ")||"No explicit middleware";
  if(/req\.user|getAuthenticatedUser|req\.session/.test(r.source))guard+="; inline user/session references";
  if(r.file.endsWith("subscription-routes.ts")&&/\/(seed-data|cleanup-data|test-analytics)$/.test(path))guard+="; base development-only outer condition";
  console.log(`| ${r.method} | \`${esc(path)}\` | ${r.file}:${r.line} | ${esc(guard)} | ${esc(calls.join(", ")||"No mutating/provider call identified directly")} | ${esc(disposition(r,path))} |`);
}
console.log(`\nTotal base registrations: ${base.length}. Current registrations: ${current.length}.`);
