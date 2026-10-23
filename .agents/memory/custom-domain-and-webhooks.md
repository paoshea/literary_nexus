---
name: Custom domain, public URLs and Stripe webhooks
description: Rules for building absolute links, trusted hosts/CORS, and Stripe webhook signature/idempotency handling; known webhook hazards and secret findings.
---

Canonical domain (user-stated, 2026-10-22): https://bookbridge.milagro-nexus.com. Hosting stays on Replit (autoscale); GitHub is source only; DNS is managed at Netlify.

Rule: any link that leaves the app (email, notification, tracking pixel, persistent share link) must be built from the server APP_URL helper, never from req host, hardcoded domains, or REPLIT_DEV_DOMAIN. Redirects that must land on the same host as the session cookie (host-only) use the validated request-origin helper instead.
**Why:** before this, emails had relative links, `undefined/...`, dev-domain links, or made-up bookbridge.app URLs; request-host links allowed Host-header poisoning.
**How to apply:** new email/share code -> canonical helper; Stripe portal/checkout return URLs -> request-origin helper (or window.location.origin client-side).

Rule: APP_URL must only be set to the custom domain in production after DNS + TLS are verified; unset falls back to the first REPLIT_DOMAINS entry.

Rule: every Stripe webhook route must go through the shared webhook pipeline: raw-body verification, fail-closed whsec_ check, Stripe's CURRENT subscription fetched before any transaction, then ONE DB transaction (per-customer advisory lock + ledger claim + effects + snapshot watermark + completion). Any failure rolls back and returns 500 so Stripe retries. Add new webhook paths to the raw-body path list too.
**Why:** routes once verified parsed JSON, accepted unsigned events, and a ledger-write failure after effects could double-apply; event payload order/`created` is unreliable (same-second, out of order).
**How to apply:** never hold the transaction open across a Stripe API call; order snapshots by DB clock read before the fetch, not by event.created.

Rule (Phase 1D): Stripe may only change a tier it "owns" (the per-subscription state row records lastAppliedTier/baselineTier). Revocation restores the baseline, never blindly "free"; lifetime/founding/platform-owner/unknown tiers are never touched; a higher manual tier is never lowered. Prices map to tiers only via STRIPE_PRICE_* (one price -> one plan); an unknown price fails the event (retryable), never falls back.
**Why:** user required protecting manual, founding and lifetime entitlements and rejecting unknown prices.

Decision (user, Phase 1B): do not activate previously dormant entitlement logic without separate proof + approval. The /api/subscription/webhook revenue-ledger handler is kept unmounted; that path is verified acknowledge-only.

Finding (2026-10-22): the development STRIPE_WEBHOOK_SECRET holds a Stripe API secret key (sk_...), not a whsec_ signing secret, so webhook verification could never succeed in dev. Production value unverified. Endpoint-specific overrides exist (STRIPE_WEBHOOK_SECRET_TIER_SYNC / _ORG_BILLING / _SUBSCRIPTION / _LEGACY).

Unverified: which endpoint(s) the Stripe Dashboard targets; whether production has the stripe_events table.

Client: "external browser" detection uses the shared host list; the custom domain must behave like *.replit.app. Keep the shared host list in sync if domains change.
