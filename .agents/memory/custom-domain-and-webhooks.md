---
name: Custom domain, public URLs and Stripe webhooks
description: Rules for building absolute links, trusted hosts/CORS, and Stripe webhook signature handling; known webhook-route hazards.
---

Canonical domain (user-stated, 2026-10-22): https://bookbridge.milagro-nexus.com. Hosting stays on Replit (autoscale); GitHub is source only; DNS is managed at Netlify.

Rule: any link that leaves the app (email, notification, tracking pixel, persistent share link) must be built from the server APP_URL helper, never from req host, hardcoded domains, or REPLIT_DEV_DOMAIN. Redirects that must land on the same host as the session cookie (host-only) use the validated request-origin helper instead.
**Why:** before this, emails had relative links, `undefined/...`, dev-domain links, or made-up bookbridge.app URLs; request-host links allowed Host-header poisoning.
**How to apply:** new email/share code -> canonical helper; Stripe portal/checkout return URLs -> request-origin helper (or window.location.origin client-side).

Rule: APP_URL must only be set to the custom domain in production after DNS + TLS are verified; unset falls back to the first REPLIT_DOMAINS entry.

Rule: Stripe constructEvent must receive the captured raw body, not req.body. The global express.json parser runs first; raw bytes are captured only for paths listed in the webhook-payload module — add new webhook paths there.

Known hazards (left unchanged, need owner decision):
- /api/subscription/webhook: an unsigned no-op router handler mounted earlier shadows the signature-verified handler (and a third duplicate).
- /api/stripe/webhook accepts UNSIGNED events and updates subscription status — security risk.
- Which endpoint Stripe Dashboard actually targets is unverified; a status endpoint advertises /api/stripe-webhook.

Client: "external browser" detection uses the shared host list; the custom domain must behave like *.replit.app. Keep the shared host list in sync if domains change.
