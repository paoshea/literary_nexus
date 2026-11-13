# Authorization verification and read-only abuse review

No production writes, email or paid calls. No upgrades applied. Fix branch remains unpublished.

## Production privileges

186 users: 177 user/non-admin, 7 author/non-admin, 1 author/admin, 1 platform_owner/admin. Eight legacy author role values require classification, not automatic revocation. Founding/lifetime access is intentional: 59 users have at least one qualifying boolean.

| ID | Role / admin | Created | Last updated (NOT grant time) |
|---|---|---|---|
| 9023199 | platform_owner / true | 2025-05-30 | 2026-02-01 |
| user_1748861412230_oga0hvawq | author / true | 2025-06-02 | 2025-07-02 |
| user_1749288529945_zrh3o495u | author / false | 2025-06-07 | 2025-06-26 |
| user_1749926119369_tshrypu7s | author / false | 2025-06-14 | 2025-06-14 |
| seed_author_1 | author / false | 2025-09-21 | 2026-01-31 |
| seed_author_4 | author / false | 2025-10-13 | 2026-01-31 |
| seed_author_5 | author / false | 2025-11-15 | 2026-01-31 |
| seed_author_3 | author / false | 2025-12-03 | 2026-01-31 |
| seed_author_2 | author / false | 2026-01-15 | 2026-01-31 |

The platform owner is expected. The extra administrator requires owner review; provenance is unknown. Only privileged organization membership: user 9023199, organization 3, owner, joined/created 2025-05-31. No role-grant timestamp or audit table found. Updated timestamps cannot establish when, who, or which endpoint granted privileges. No account changes made.

## Retained logs investigation

**Conclusion:** No logged evidence of privileges granted through `setup-role`, WebSocket identity impersonation, or unauthorized reads was found. This is **not proof of zero abuse**: endpoint aggregate metrics failed, and the observed read-request logs do not establish caller identity or resource ownership.

**Window / coverage**
- Queried exactly 30 days: **2026-10-14 20:24:39.385 UTC–2026-11-13 20:24:39.385 UTC**, end exclusive.
- Available logs observed from **Oct 22 20:58:16.716 UTC** through **Nov 13 20:24:39.073 UTC**. Earlier-window queries returned no entries; this does not establish no traffic during that gap or continuous logging afterward.
- Production confirmed deployed, public autoscale, successful build, primary URL `bookbridge.milagro-nexus.com`. No app requests, changes, restarts, or publishing performed.

**Matching request-log events — NOT aggregate endpoint request counts**
| Endpoint | Events | Logged statuses |
|---|---:|---|
| POST `/api/user/setup-role` | 0 | — |
| GET `/api/books/:id` | 9 | 5×200, 2×304, 2×404 |
| GET `/api/books/isbn/:isbn` | 0 | — |
| GET `/api/books/:bookId/chapters` | 9 | 7×200, 2×304 |
| GET `/api/chapters/:id` | 0 | — |
| GET `/api/books/:bookId/markdown` | 0 | — |
| GET `/api/search` | 0 | — |

The 18 matching read events occurred **Nov 13 14:42:04.236–16:21:08.671 UTC**. Anonymous and non-owner counts are **undeterminable**, not zero: these lines lack reliably linked caller/ownership information. Separate authentication middleware events cannot safely establish identity for these requests.

**WebSocket / grants**
- Literal `/realtime-ws`, `subscribe`, and `subscribed` filters returned 0 events. `authenticate` returned 33 HTTP middleware authentication-state lines, not WebSocket identity events.
- Fully paginated `websocket`: **464 events, 5 pages**, consisting solely of 70 server-configuration lines, 66 manager-initialization lines, and 328 suppressed Neon WebSocket errors. No authenticate/subscribe identity evidence.
- `setup-role` and `platformRole`: 0 matches. All 38 `role` matches concerned index creation/checks, including `✅ idx_users_platform_role: Fast platform role and admin checks`; they are **not privilege grants**. Tier matches similarly yielded no grant evidence.

**Measurement / completeness limitations**
- Aggregate deployment HTTP request metric: **1,903**, all routes combined; not attributable to these endpoints. Endpoint metrics discovery said supported, but both retrieval attempts failed with observability-service errors.
- All relevant filtered queries exhausted their cursors; all returned pages reported `truncated:false`. Zero counts above mean zero matching retained log events, not zero historical requests or abuse.
- Four successful builds were listed on Nov 13; telemetry does not map them to commit `0d3acdfa`. The supplied unpublished-fix status remains an external premise.

## Anonymous production probes

Performed after the log window at approximately 20:25:44 UTC, with no cookies or Authorization, through the deployment-service-confirmed replit.app URL. Book 27 has visibility public but status draft. Both returned 200. Only field names retained, not content.

### /api/books/27 — 200

id, isbn, title, author, description, coverImageUrl, publishedYear, category, authorUserId, organizationId, visibility, status, submittedAt, reviewedAt, publishedAt, reviewerUserId, reviewComments, price, genre, tags, wordCount, totalSales, totalRevenue, averageRating, reviewCount, bookViews, isFeatured, marketplaceStatus, createdAt

### /api/chapters/31 — 200

id, bookId, organizationId, title, content, chapterNumber, wordCount, isPublished, sourceFormat, originalFileName, filePath, fileSize, assignedAuthorId, collaboratorIds, chapterColor, editingStatus, currentEditorId, lastEditedBy, editingStartedAt, lockedAt, lockedBy, lockReason, createdAt, updatedAt

## npm audit reachability

Full: {"info":0,"low":7,"moderate":19,"high":41,"critical":5,"total":72}. Production-installed (--omit=dev): {"info":0,"low":6,"moderate":12,"high":38,"critical":4,"total":60}. Package counts, not independent exploits.

| Package | Severity | Classification | Dependency parents |
|---|---|---|---|
| @xmldom/xmldom | high | Production-server dependency path | mammoth |
| axios | high | Production-server dependency path | @sendgrid/mail, html-pdf-node |
| body-parser | high | Production-server dependency path | express |
| brace-expansion | high | Installed; server execution not found | html-pdf-node, tailwindcss-animate |
| browserslist | high | Dev/build execution | development tree |
| cheerio | high | Installed; server execution not found | html-pdf-node |
| css-select | high | Installed; server execution not found | html-pdf-node |
| dompurify | high | Production-server dependency path | jspdf |
| drizzle-orm | high | Production-server dependency path | drizzle-orm, drizzle-zod |
| express | high | Production-server dependency path | express |
| extract-css | high | Installed; server execution not found | html-pdf-node |
| extract-zip | high | Installed; server execution not found | html-pdf-node |
| form-data | critical | Production-server dependency path | @anthropic-ai/sdk, @replit/object-storage, @sendgrid/mail |
| glob | high | Installed; server execution not found | html-pdf-node, tailwindcss-animate |
| handlebars | critical | Installed; server execution not found | html-pdf-node |
| html-pdf-node | high | Installed; server execution not found | html-pdf-node |
| inline-css | high | Installed; server execution not found | html-pdf-node |
| jspdf | critical | Production-server dependency path | jspdf |
| linkify-it | high | Production-server dependency path | markdown-it |
| list-stylesheets | high | Installed; server execution not found | html-pdf-node |
| lodash | high | Browser bundle | recharts |
| lodash.pick | high | Installed; server execution not found | html-pdf-node |
| markdown-it | high | Production-server dependency path | markdown-it |
| minimatch | high | Installed; server execution not found | html-pdf-node, tailwindcss-animate |
| multer | high | Production-server dependency path | multer |
| nanoid | high | Dev/build execution | tailwindcss-animate |
| node-fetch | high | Production-server dependency path | @anthropic-ai/sdk, @replit/object-storage, html-pdf-node |
| nodemailer | high | Production-server dependency path | nodemailer |
| nth-check | high | Installed; server execution not found | html-pdf-node |
| openai | high | Production-server dependency path | openai |
| path-to-regexp | high | Production-server dependency path | express |
| picomatch | high | Dev/build execution | tailwindcss-animate |
| postcss | high | Dev/build execution | tailwindcss-animate |
| proxy-addr | critical | Production-server dependency path | express |
| puppeteer | high | Installed; server execution not found | html-pdf-node |
| rollup | high | Dev/build execution | development tree |
| shell-quote | critical | Dev/build execution | development tree |
| source-map-js | high | Dev/build execution | tailwindcss-animate |
| style-data | high | Installed; server execution not found | html-pdf-node |
| tar-fs | high | Installed; server execution not found | html-pdf-node |
| underscore | high | Production-server dependency path | mammoth |
| vite | high | Dev/build execution | development tree |
| ws | high | Production-server dependency path | html-pdf-node, jsdom, openai, ws |
| xlsx | high | Production-server dependency path | xlsx |
| zod | high | Production-server dependency path | drizzle-zod, openai, zod-validation-error, zod |
| zod-validation-error | high | Production-server dependency path | zod-validation-error |

Installed in the production tree does not prove server execution. html-pdf-node has no source import/use found; its old Puppeteer/HTML/CSS chain remains installed but server reachability is unproven. lodash reaches the browser through Recharts. Tailwind/PostCSS execute during builds despite appearing in --omit=dev. Vite is imported by bootstrap but its development-server operations are not selected in production. jspdf/xlsx/markdown-it/mammoth/Express/Multer/mail and AI SDKs/Drizzle/Zod have server source paths. These are potential dependency paths, not proof that a vulnerable operation executes.

## Minimal upgrade proposals — NOT applied

Execution split of critical/high package findings: production-server dependency
paths **3 critical / 18 high**; dev/build execution **1 critical / 7 high**;
browser-only **0 critical / 1 high**; installed but server execution not found
**1 critical / 15 high**. The last two groups are deliberately not mislabeled as
server-exploitable or dev-only.

Critical server-path priorities are **proxy-addr, form-data and jspdf**.
The critical dev/build item is shell-quote; critical handlebars belongs to the
installed-but-unused PDF chain.

- Compatible updates: Express 4.21.2 → 4.22.3; Multer 2.0.0 → 2.5.0; markdown-it 14.1.0 → 14.3.3; mammoth 1.9.1 → 1.13.0; ws 8.18.0 → 8.23.0. Refresh transitive lock resolutions and re-audit proxy-addr/body-parser/path-to-regexp, xmldom/underscore, linkify-it, and SDK form-data/node-fetch.
- Registry-confirmed compatible transitive targets: proxy-addr 2.0.8, form-data 4.0.6, body-parser 1.20.9 for Express 4. Prefer parent updates/lock resolution over forced overrides. Handlebars 4.7.10 is available if the currently unused PDF chain is retained.
- Cross-major tests: jspdf 3.0.1 → 4.2.1; Nodemailer 7.0.3 → 10.5.0; OpenAI 5.5.0 → 6.49.0; Zod 3.24.2 → 4.6.7 with zod-validation-error 5.0.0 and compatible drizzle-zod. Wanted current-major versions remain affected.
- Drizzle 0.39.1 → 0.45.4 requires dedicated compatibility tests, with no schema changes.
- xlsx 0.18.5 has no npm-audit fix. Advisory requires >=0.20.2; verify a supported upstream distribution or replace the spreadsheet export dependency separately.
- Remove html-pdf-node if confirmed unused instead of accepting the suggested downgrade to 1.0.7. Replace its old renderer chain if it is needed.
- Do not run npm audit fix --force: ws/node-fetch suggestions include a PDF-package downgrade, not the appropriate minimal direct update.

Versions checked with npm outdated/audit. Package/lock files unchanged.


## Development signed-in smoke

Smoke journey on the guarded development app (fix-authz-batch1) is complete. Guard left active; no code edits; no restarts after the parent's guarded restart; no email or AI calls. Blocked-outbound log (/tmp/authz-blocked.log) shows 20 "helium" entries and no email entries; the log has no timestamps, so I cannot tell whether they predate the allowlist fix.

Actual owner session: NOT available in this browser. The browser was a fresh context. All owner checks used the disposable owner-surrogate (platform_owner, is_platform_admin, is_author, founding author, lifetime member, email_notifications=false). No real owner or real admin account was impersonated or modified. Real owner id 9023199 was only read for flag comparison.

Results:
1. Anonymous (no cookies) — PASS. Private book 117 → 404; private chapter 48 → 404; public book 116 → 200; public chapter 47 → 200; Family Book GET /api/photo-stories/12 → 404.
2. Owner surrogate login via /api/auth/login → 200. Private book 117 → 200; private chapter 48 → 200; public book 116 → 200; public chapter 47 → 200. PASS.
3. Non-founder login → 200. Private book → 404; private chapter → 404; public book → 200; Family GET → 404; Family PUT → 403 (empty body, nothing written). PASS.
4. Founding reader login → 200. Family GET → 200 (224 quotes). Single PUT /api/photo-stories/12 with unchanged existing quotes plus one tagged quote → 200, 224→225, one new entry. No AI path reached (non-owner append returns before owner tagging). PASS.
5. /realtime-ws from the browser with real session cookies:
   - Founder session, forged authenticate (top-level and data.userId/userRole naming non-founder and platform_owner): authenticated as founder session user; subscribe family_book → subscribed. PASS.
   - Non-founder session, forged founder id/platform_owner: authenticated as non-founder; subscribe family_book → error {"error":"Channel access denied"}. PASS.
   - Anonymous (cookies cleared): socket closed with handshake/socket error, no messages. PASS.
6. Owner dashboard /platform-owner-dashboard (surrogate session): page rendered "Platform Owner Dashboard" with "Last updated: Not collected yet" and no collection triggered by me (Refresh not clicked). The page's platform-admin GET endpoints returned 200 from my read-only fetches; I did not run POST refresh. PASS for render; note my GETs were made by me, not by a user click.

Cleanup (exact fixture IDs only):
- Family Book quote removed by parameterized filter on the exact quote id plus exact tag (matched 1 row before removal). Result: 224 quotes, 0 tagged entries left. Ordering of the remaining quotes preserved via WITH ORDINALITY. Note: the PUT and cleanup update touched photo_stories.updated_at, which I did not restore.
- Sweep of string user-reference columns plus book/chapter FK columns: residuals found before delete = 5 session rows only. Deleted sessions, then dependents, chapters 47/48, books 116/117, users (3 surrogate fixtures). Post-verify: users 0, books 0, chapters 0, sessions 0, dependent rows 0.
- Browser cookies cleared; temp creds file deleted. Fixture IDs/nonce remain in /tmp/authz-smoke/fixtures.json (no secrets) and the helper scripts remain there.

Verification gaps: fixtures created by direct DB insert, not via the signup flow, so signup-time founding/notification behavior was not exercised. Surrogate founding_member_number was left null, so the founding welcome notification path was not mirrored. Realtime handshake was tested through the preview proxy with the browser's cookies; the subscribe denial text was verified only for the non-founder. Owner-dashboard refresh/collection was not exercised.

Startup: initial safety guard blocked internal DB host helium, causing a failed development start. Allowed that internal host and restarted successfully. All 17 startup indexes were confirmed present; no new index was required. Normal npm run dev workflow configuration restored after testing; the current process retains the temporary outbound email/AI safety guard until its next restart. No test guard is included in deployment code. No package versions changed.
