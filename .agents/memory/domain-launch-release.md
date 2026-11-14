---
name: Domain launch release facts
description: Branch split between domain launch and Stripe work, how publish/DB migration works here, and custom-domain auth prerequisites.
---

Decision (2026-10-22): the custom-domain release lives on its own branch cut from main; the full Stripe pipeline (ledger, price config, tier ownership) stays on the separate readiness branch. On the domain branch every Stripe webhook is verified + acknowledge-only (no side effects).
**Why:** user deferred Stripe commercialization; only security / unintended-entitlement fixes allowed.
**How to apply:** do not port ledger/tier logic into the domain branch; new webhook paths must be added to the raw-body path list.

Fact: Publish deploys whatever branch is checked out in the workspace, not GitHub main. To release "from main", merge, check out main in the workspace, then publish.

Fact: production uses Replit-managed Postgres (dev DATABASE_URL is the Replit dev DB, not NEON_DATABASE_URL). Post-merge db:push --force only hits dev; prod schema changes come only from the Publish diff (dev vs prod). Dev/prod schemas were identical on 2026-10-22; re-check before publishing if task merges happen in between.

Fact: Replit Auth strategies exist only for REPLIT_DOMAINS hosts; a linked custom domain is added there after a republish. Google OAuth callback is host-derived, so the custom domain's /auth/google/callback must be registered in Google Cloud Console.

Finding: production users have no Stripe customer/subscription IDs (2026-10-22) — tiers are DB-only; STRIPE_SECRET_KEY must stay set because server startup throws without it.

After merging a release, prune its fully merged feature branches locally and on origin as part of release housekeeping.
**Why:** the user explicitly corrected retaining merged branches after a release.
**How to apply:** verify both local and remote tips are ancestors of main before deleting; use safe local deletion, never force-delete unmerged work, and leave unrelated branches alone.
