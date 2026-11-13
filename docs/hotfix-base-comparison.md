# Hotfix comparison with main and seed-account audit

## Scope

Compared main c781c9cc and hotfix-test-routes in development using the same
signed-in disposable-account journey. No publish, feature merge, paid AI call,
email or production mutation. Test records were removed after each branch run.

Universal founding/lifetime access on signup is intentional; paid plans are not
currently being sold. Stripe endpoint configuration is deferred by the user and
is not a release change requested here.

## Causal classification

| Area | Base main | Hotfix | Classification |
|---|---|---|---|
| Local signup/login | Pass | Pass in final rerun | No regression |
| Create draft | Pass | Pass in final rerun | No regression |
| Document/media upload | 400 No file uploaded | Same 400 | Pre-existing |
| Reading progress | 500, chapter_id missing | Same 500 | Pre-existing schema mismatch |
| Mood value positive | Unsafe base owner identity; request skipped | 500 check constraint | Pre-existing schema/value mismatch; hotfix removes unsafe identity |
| Heatmap | Pass | Pass in final rerun | No regression; hotfix scopes user identity |
| Workflow templates | Pass | Pass in final rerun | No signed-in regression; authentication intentionally added |
| Notification list | 403 for non-admin | Same 403 | Pre-existing platform-owner restriction |
| Notification item read/delete | Not reachable in normal-user journey | Not verified | Pre-existing blocker; not claimed passing |
| NaN quota badge | Present | Present | Pre-existing display bug |
| Test/email/provider access | Unsafe routes not invoked on base | 403/404 in final rerun | Intended security restrictions |

The upload route order is identical apart from the added authentication:
validator precedes multer on both branches. It needs multer before validation,
but this defect was **not introduced by the hotfix**. Per the user's instruction
to leave pre-existing failures unfixed, no upload reordering was made here.

The base mood endpoint hardcodes a real platform-owner ID. The tester did not
write under that identity. Read-only inspection confirmed the real database
accepts excited/motivated/neutral/frustrated/blocked, not the schema-documented
positive/negative values. The hotfix correctly uses the authenticated user's ID.

No new hotfix-caused regression was found by the baseline comparison. Therefore
no new application fix or corresponding new regression test was necessary.
The prior Express-router startup fix and regression test remain in the hotfix.

The final hotfix rerun reproduced each reported failure, while signup/login,
draft creation, heatmap and template loading passed. Email/provider test requests
returned403 and the removed tier-test URL returned404, without side effects.
The browser's paid-request counter stayed zero. Founding-welcome notification
insertion also failed because required content was missing, consistent with the
already identified notification-schema mismatch.

Both branch runs ended with verified zero disposable users, sessions, books,
heatmaps, reading-progress rows, mood rows and notifications. Upload attempts
created no files. The development app was restored to hotfix-test-routes.

## Production seed-account audit (read-only)

Scope is exactly the 103 seed-prefixed accounts in the prior author, reader,
self_publisher and publisher candidate groups, not every seed row in the database.

| Check | Result |
|---|---:|
| Accounts | 103 |
| Nonempty stored password | 0 |
| Stored bcrypt hashes | 0 |
| Identical nonempty hash groups | 0 |
| Accounts sharing nonempty hashes | 0 |
| Stored-hash matches to seed defaults | 0 (no stored hashes to compare) |
| Platform admins | 0 |
| Platform owners | 0 |
| platform_role=author | 5 |
| platform_role=user | 98 |
| Accounts with email | 103 |
| Accounts with active stored sessions | 0 |
| Accounts with active unused reset tokens | 0 |

Only aggregate password metadata was queried; no passwords or password hashes
were retrieved or printed. Because every stored password is absent, there are
no candidate hashes for a default-password comparison. Local validateUser
rejects accounts without a password.

This does **not** prove the accounts are permanently unable to log in:
password reset accepts an existing email and can set a new password, and Replit
OIDC upsert matches existing accounts by email. All 103 have email addresses,
so all are potentially eligible for those mechanisms if the relevant identity
or mailbox is controlled. There is no separate provider-link evidence establishing
which seed accounts have usable external identities; active sessions/tokens were
zero. No login attempts, resets, emails or account changes were made to test this.

## Non-seed account without Stripe IDs

No name, email or identifier is included here.

- subscription_tier: author
- platform_role: user
- is_platform_admin: false
- is_author: false
- is_founding_author: true
- is_founding_reader: false
- is_founding_member: false
- lifetime_membership: true
- created_at: 2025-06-26 02:38:00.452363 (database timestamp without time zone)

These founding/lifetime flags are consistent with intentional free access.
Missing Stripe IDs are not evidence of abuse.

## Backlog left unchanged

1. Upload middleware order: run multer before file validation.
2. Reading-progress schema compatibility (missing chapter_id).
3. Align writing-mood vocabulary with the real check constraint.
4. Normal-user notification list/read permissions and missing/unverified delete
   path; the separate notification schema mismatch also remains.
5. NaN books-remaining badge.
