# Stripe hardening and development smoke-test review

## Scope and source

Adapted domain-launch's Stripe safety commit onto hotfix-test-routes, without
merging any feature branch or publishing. The approved base remains main at
c781c9cc; the live deployment Git SHA is still unverified.

The original safety patch removed unsigned entitlement changes and stopped
create-subscription from assigning a client-requested tier before payment.
This adaptation additionally consolidates endpoints and records verified events
idempotently in the existing stripe_events table.

## Endpoint contract

Keep **POST /api/stripe/webhook**, using exactly **STRIPE_WEBHOOK_SECRET**.
No endpoint-specific override or fallback is used by this canonical route.

Return **410 Gone** for:

- /api/stripe-webhook
- /api/subscription/webhook
- /api/organizations/billing/webhook
- /api/webhooks/stripe

The early body-parser registration handles retired paths before legacy routers
or the SPA fallback. Both server entrypoints capture exact raw bytes. The Stripe
Dashboard endpoint must be updated to the canonical URL before rollout; signing
secrets belong to individual Stripe webhook endpoints. No Stripe Dashboard
configuration was changed by the agent.

| Request | Outcome |
|---|---|
| Missing signature | 400, processor never invoked |
| Wrong signature, wrong secret or tampered raw bytes | 400, processor never invoked |
| Missing/empty/malformed signing-secret configuration | 500, fails closed |
| Valid signature | Audit record persisted, 200 with received:true, processed:true |
| Duplicate valid event ID | Existing unique constraint prevents duplicate record |
| Audit persistence failure | 500 so Stripe can retry |

**Processed means audit persistence, not paid-tier activation.** No webhook here
grants a user tier, updates organization subscriptions or applies billing
entitlements. Those require a separately validated price-to-tier/payment
reconciliation implementation. The create-subscription route records customer
and incomplete subscription IDs but leaves the user's tier unchanged.

Production secret metadata reports STRIPE_WEBHOOK_SECRET **present**. Its value
was not read or printed. Presence does not prove that it contains a valid whsec_
signing secret or matches the canonical Stripe endpoint.

## Production subscription audit (read-only)

Checked users and matching user_subscriptions records for stored customer and
subscription IDs. No Stripe account API was called, and production was unchanged.

| Tier | Missing either ID | Missing both IDs | Founding/lifetime flag present |
|---|---:|---:|---:|
| author | 36 | 36 | 9 |
| self_publisher | 16 | 16 | 6 |
| publisher | 11 | 11 | 4 |
| reader | 41 | 41 | 13 |
| Total candidates | 104 | 104 | 32 |

There are 63 author/self-publisher/publisher candidates plus 41 reader accounts.
Reader is ambiguous: the plan catalog contains both free and paid reader plans.
Lifetime and platform_owner tiers were not treated as paid recurring plans.
Of the 104 candidate IDs, 103 have seed prefixes. None of these tier groups had
created_at or updated_at on/after August 29, 2026 at the time of the query.

The IDs-only CSV was delivered separately, not committed as production user data.
These findings **do not establish unsigned-webhook abuse**. Seed data, manual
grants, founding/lifetime access and incomplete historical records are alternative
explanations. Stored IDs also do not independently establish Stripe payment state.

## Development restart

The first approved restart exposed a registration-facade bug: rebinding Express's
callable _router invoked its HTTP bind method and lost router-property semantics.
Fixed by preserving non-registration properties unchanged; added an automated
startup-patch regression test. The subsequent restart succeeded on port 5000.
Startup attempted the existing 17 IF NOT EXISTS indexes with zero failures.
No additional migration/DDL was introduced.

## Signed-in smoke test

The browser tester used real local email/password signup and login, not OIDC
overrides. It created only disposable development records, never elevated admin,
never published a book and never deliberately invoked paid tools.

| Check | Result | Evidence / limitation |
|---|---|---|
| Signup/login | PASS | UI signup, login and authenticated dashboard |
| Create book | PASS | UI created owned draft, authenticated GET confirmed it |
| Document upload | FAIL | Multipart API returned 400 No file uploaded |
| Media upload | FAIL | Multipart PNG API returned the same 400 |
| Mood entry | FAIL | API 500; real mood constraint rejects schema-documented positive |
| Reading progress | FAIL | API 500; real reading_progress lacks expected chapter_id |
| Reading heatmap | PASS | Authenticated API persisted user/book-scoped row |
| AI-systems page | PASS | Workflow Templates page and safe GETs loaded; no execution started |
| Notifications | FAIL / incomplete | UI loaded empty list, but non-admin list/read returned403; no item read/delete verified |
| Non-admin provider test | PASS | /api/test-ai-providers returned403 |
| Non-admin email test | PASS | Targeted credentialed /api/email/test returned403 before email handler |
| Removed tier-test endpoint | PASS | Returned404 |

Upload validation precedes multer and rejects before req.file is populated.
The notification 403 comes from an existing inline platform-owner check, not the
development-route guard. This branch still has the separately investigated
notification-schema mismatch; no notification feature branch was merged.
There is no functioning notification DELETE handler verified by this test.

Additional observations: book UI displayed NaN books remaining; new non-admin
account was assigned founding/lifetime access, so author-role onboarding was not
verified. Automatic tag suggestions returned403 before an AI call. No paid call
or email was observed. No unrelated smoke-test failures were silently fixed.

## Cleanup

The tester deleted the owned draft and its heatmap, then removed the exact
disposable accounts and sessions with scoped development DML. Final counts were
zero for their user, book, heatmap, reading-progress, mood, notification and
session records. Both uploads failed before file creation, leaving no files.
The targeted email-guard follow-up account/session was also removed and verified.

## Committed automated verification

- 39 reported tests passed: security routes, Stripe signatures/canonical
  processing, digest timezone and sidebar coverage.
- TypeScript server/shared check passed.
- Production build passed with existing bundle-size/Browserslist warnings.
- Stripe tests use the actual canonical route registration and real Stripe SDK
  signature verification with local test secrets. Persistence uses an isolated
  test double; no live Stripe call or database mutation is made by these tests.
- Tests cover valid audit processing, idempotence, unsigned/invalid/tampered
  signatures, missing/malformed secrets, persistence failure and no early tier
  grant from the actual create-subscription handler.
- Browser evidence is a separate manual-style automated smoke pass, not a
  claim that those failing application journeys now have passing repo tests.

**Do not publish this as an all-green functional release.** The security changes
passed, but the listed smoke failures and webhook Dashboard/secret alignment
remain release-review items. No publish has been performed.
