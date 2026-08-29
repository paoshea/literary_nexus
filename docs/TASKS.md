# BookBridge — Pending Tasks, Stubs & Coming Soon Features

> **Audit date:** April 22, 2026 (refreshed)
> **Scope:** Full-stack scan of `/client`, `/server`, and `/shared` against current code
> **Status legend:** ✅ Shipped · 🟡 Coming Soon (UI stub) · 🔴 Backend placeholder/stub · 🟠 Partial / mock data · 🔵 Schema gap · 🟢 Discoverability gap

---

## 0. Recently shipped (since previous audit)

These were marked outstanding in the previous audit and have been verified shipped in current code / `replit.md`:

| ✅ Item | Evidence |
|---|---|
| Stripe revenue pipeline (webhook → `payment_history`) | `/api/subscription/webhook` handles `invoice.paid`, `invoice.payment_succeeded`, `invoice.payment_failed`, `charge.succeeded`, `charge.refunded`, plus all subscription events; `stripe_events` table for audit |
| `workflow_executions` table created & wired | DB-backed execution history feeds `/workflow-automation` page |
| Quote book PDF export (real PDFKit pipeline) | `/api/quote-books/:id/export` — cover + per-quote pages |
| QR code real generation | `qrcode` lib produces PNG data URLs (replaces external qrserver.com) |
| Photo story PDF export — Magazine + Vintage | `POST /api/photo-stories/export-pdf` via PDFKit |
| Gmail transactional emails | Referral invite, referral conversion, achievement unlocked, streak milestone helpers in `server/email-service.ts` |
| Persistent generation jobs | `generation_jobs` table + `POST/GET /api/generation-jobs` survive restarts |
| Profile / preferences / API-keys wiring | `/profile` page mutations all hit real endpoints |
| Real `/service-status` page | Live probes for DB / email / Stripe with response times |
| AI Personalities real chat | `POST /api/ai-personalities/chat` calls `aiService.sendChatMessage` for 6 personalities |
| Real Publishing Pipeline analytics (8 endpoints) | All `/api/publishing/*` analytics surfaces rewritten to live data — marketplace, analytics, publishers, services, revenue-analytics, book-performance, engagement-metrics, analytics-overview |
| Q&A meeting URLs | Each session auto-generates a `roomId` linking to `meet.jit.si` |

---

## 0a. Scaffolding-cleanup wave (April 2026)

A focused pass on the publishing pipeline shipped 16 tasks back-to-back. All listed below are merged unless noted.

| ✅ Task | Outcome |
|---|---|
| #1 — Close Section 2 backend stubs | All `else { mock }` branches in publishing services replaced with real DB calls |
| #2 — Connect Amazon KDP / Draft2Digital | Real bridge + EPUB upload path, with manual-review fallback |
| #3 — Build publisher dashboard UI | `/publisher-org-dashboard` + `/publisher-live-dashboard` shipped |
| #4 — Sidebar features reachable from dashboard cards | Tag Intelligence + Language tabs added |
| #5 — Stop new sidebar pages from disappearing | `scripts/check-sidebar-coverage.mjs` introduced |
| #6 — External listings panel | Reusable `ExternalListingsPanel` component on author/publisher dashboards |
| #7 — Real Amazon KDP upload bridge | `publishToAmazonKdp` calls bridge service when `AMAZON_KDP_API_BASE` set; queues for manual review otherwise |
| #8 — Live publisher dashboard nav link | Sidebar entry + `usePublisherAccess` hook |
| #9 — Revenue & submission trend charts | 6-month area chart + 8-week bar chart on live dashboard |
| #10 — Mobile/header nav coverage guardrail | Coverage script + test now audit mobile drawers too |
| #11 — Per-book retailer badges | `BookListingBadges` Popover component on book cards |
| #12 — Re-publish notifications | In-app + email notifications on success/fail/queued |
| #13 — Live KDP submission progress | Non-blocking publish flow with `uploading` → `awaiting_asin` → `submitted/failed` |
| #14 — Validate KDP credentials at connect time | New `verifyAmazonKdpCredentials` bridge call before persisting |
| #15 — Fix publisher org creation | `createPublisherOrganization` now writes to `publisher_organizations` (was hitting generic `organizations`) |
| #16 — Configurable trend windows | 3/6/12 month and 4/8/13 week selectors on dashboard |
| #17 — In-page nav coverage check | `scripts/check-sidebar-coverage.mjs` now also audits `/settings` + `/collaboration-hub` link clusters and orphaned sub-pages (`SUB_PAGES`, `IN_PAGE_ALLOW_LIST`) |
| #18 — Public retailer badges | `BookListingBadges` now supports `publicMode` and is mounted on the book viewer; new `GET /api/public/books/:id/listings` endpoint |
| #19 — Retailer status filters on Books table | Retailer + status Select controls on `/publisher-dashboard` Books tab, with "X of Y" counter and Clear button |
| #20 — Mute / batch partner re-publish notifications | New `author_notification_settings` columns + `partner_publish_digest_queue` table + 60s digest worker + UI card on `/author-notification-settings` |
| #21 — Cancel a stuck KDP submission | New `cancelSubmission()` server helper, `POST /api/.../submissions/:id/cancel` route, Cancel button on in-flight rows in distribution panel |

---

## 0b. Active backlog (proposed / pending project tasks)

Generated by the same audit; queued for the next wave. Status as of this refresh:

| # | Task | Status | Notes |
|---|---|---|---|
| #22 | Recover in-flight submissions across server restarts | Implemented | Background runner re-attaches to rows still in `uploading`/`awaiting_asin` on boot |
| #23 | Re-check saved KDP credentials on a schedule | Pending | Periodic verify so authors hear about expired logins before they publish |
| #24 | Show the connected Amazon account on the channels panel | Pending | Surface `verifiedAt` + display name from `metadata` so wrong-account mistakes are obvious |
| #25 | Charge monthly fee for new publisher orgs | Pending | Wire `monthlyFee` from publisher org create flow into a Stripe subscription |
| #26 | Stop accidental duplicate publisher orgs from a double-click | Pending | Idempotency / debounce on `POST /api/publishing/publisher/organizations` |
| #27 | Remember each publisher's preferred trend ranges | Pending | Persist `monthsBack` / `weeksBack` per user (localStorage or `user_preferences`) |
| #28 | Download dashboard charts as CSV | Pending | Export buttons on revenue + submissions trend cards |
| #29 | Add missing collaboration sub-pages back into the hub | Pending | `/collaboration-leaderboard` and `/collaboration-rewards` aren't linked from `/collaboration-hub` |
| #30 | Audit other hub-style pages for orphaned sub-pages | Pending | Extend `SUB_PAGES` mapping beyond collaboration-hub to cover other hubs |
| #31 | Cache public retailer listings | Pending | Add response caching to `GET /api/public/books/:id/listings` so the book viewer stays snappy |
| #32 | Remember publisher's last-used Books filter between visits | Pending | Persist retailer + status selection in localStorage |
| #33 | Jump from a filtered Book row straight into re-publishing | Pending | One-click re-publish action on rows filtered to Failed |
| #34 | Honor each author's local time zone for the digest | Pending | Digest worker currently runs against UTC HH:MM only |
| #35 | Review / replay queued digest items before they're sent | Pending | Author-side panel showing pending `partner_publish_digest_queue` items |
| #36 | Notify authors when their KDP submission has been cancelled | Proposed | Currently the cancel path silently flips the row to `failed` |
| #37 | Let admins cancel a stuck KDP submission too | Proposed | Mirror the author-side cancel button in the admin distribution queue |
| #38 | Scope the mobile app implementation in a planning doc | Pending | Capture mobile artifact decisions before any code |
| #39 | Retry the recovery sweep periodically, not just at boot | Proposed | In case the bridge / DB hiccups partway through the boot sweep |
| #40 | Cover the restart-recovery path with an automated test | Proposed | Regression test for the in-flight resume logic |

> Several of these are concurrency-blocked behind earlier tasks; the queue picks them up automatically as slots free.

---

## 1. Frontend — UI "Coming Soon" Items

### 1.1 Language & Region Settings (`/language-settings`) 🟡
20 languages listed; only English `available`, the other 19 marked `planned`. Selecting a language only writes `localStorage` — no app-wide effect.

**See:** `docs/INTERNATIONALISATION_i18n_PENDING.md` for full scope analysis (174/182 pages with hardcoded English, 882 toast strings, 507 hardcoded aria/placeholder/title, no RTL support, no i18n library installed). Treat as its own multi-task initiative.

### 1.2 What's New page (`/whats-new`) ✅
**Resolution:** Stale "Recent Updates" (Dec 2024 / Nov 2024 / Oct 2024) and "Coming Soon" (Q1/Q2 2025) sections replaced. Page now renders a `RECENT_RELEASES` constant of six current April-2026 launches (CV Studio, Writing Sprints, Co-Reading, Author Q&A, Reading Wrapped, Learning Center) — each card links to its real route. The "Coming Soon" section is replaced with a live "What's Next" pointer that summarises the active backlog (publishing analytics rewrite, persistent jobs, streak emails, i18n Phase 0).

### 1.3 VIP Lounge (`/vip-lounge`) ✅
**Resolution:** Three concrete `coming_soon` features added — **Unified Moderation Queue** (flagged content inbox), **Platform Audit Log** (privileged-action trail), and **Feature Flag Console** (per-cohort toggles). Stale Q2/Q3/Q4 2025 roadmap badges replaced with the actual upcoming wave. Yellow-badge / disabled-button rendering path now exercised end-to-end.

### 1.4 Tag Analysis page (`/tag-analysis`) ✅
**Resolution:** Page deleted. `client/src/pages/tag-analysis.tsx` removed; route + import dropped from `App.tsx`. All four nav references (`desktop-sidebar.tsx`, `bulletproof-navigation.tsx`, `ultra-deployment-safe-header.tsx`, `subscription-utils.ts`) repointed to the real `/tag-intelligence-dashboard`, which has live data.

### 1.5 Coming Soon placeholder page (`/coming-soon`) ✅
**Resolution:** Confirmed not used as a fallback anywhere — only `App.tsx` referenced it. Page deleted; route + import removed from `App.tsx`.

### 1.6 Demo System (`/demo-system`) ✅
**Resolution:** Confirmed intentional — this is a guided UI tour for unauthenticated visitors. Added an explicit amber disclosure banner at the top of the page that calls out the gallery uses illustrative sample data, with inline links to register/log in for real functionality. The `mockDataDescription` fields are now contextually correct rather than ambiguous stubs.

---

## 2. Backend — Placeholder & Stub Implementations

<!-- Section 2 closed; see resolution notes below. -->

### 2.1 Enhanced Publishing Service ✅
**Resolution:** All six placeholder `else { mock }` branches removed from `server/enhanced-publishing-service.ts` — `createSelfPublishingProject`, `findServiceProviders`, `bookService`, `createQueryLetter`, `findLiteraryAgents`, and `submitQuery` now call the real `DatabaseStorage` methods unconditionally.

Four previously-missing publisher-dashboard helpers are now implemented in `server/storage.ts`:
- `getPublisherOrganization(publisherId)` — single-row lookup against `publisher_organizations`.
- `getPublisherAuthors(publisherId)` — joins `author_publisher_relationships` with `users` for full author details, ordered by recency.
- `getPublisherSubmissions(publisherId)` — books where `organizationId = publisherId`, ordered by `submittedAt`.
- `getPublisherAnalytics(publisherId)` — month-to-date `payment_history` revenue for the org owner, plus total books and active-author count.

`getPublisherDashboard()` now returns real organisation, author, submission, and revenue data — no more dashboard placeholders.

### 2.2 Comprehensive Analytics Service ✅
**Resolution:** Stale comment at `server/comprehensive-analytics-service.ts:57` now points at the live source — revenue metrics are computed from `payment_history` (Stripe-backed) plus `book_sales`. `getWordsWrittenToday()` and the author writing-stats path were already wired to `word_count_snapshots` + `writing_sessions` (see 3.2 / 3.3); no further code change required.

### 2.3 AI Service — content fallback ✅
**Resolution:** `server/ai-service.ts` `generateContextAwareContent()` no longer returns the `"Generated content placeholder"` shape on bad JSON. The flow now (a) parses the first response, (b) on parse failure makes one strict-JSON-only retry, and (c) throws if both attempts fail. Callers receive a real `ContextAwareContentResponse` from the model or a thrown error — never a synthetic placeholder.

### 2.4 Predictive Analytics — Competitive Analysis ✅
**Resolution:** `getCompetitiveAnalysisData()` no longer returns the hardcoded `["Wattpad", "Medium", "Substack"]`. It now derives the competitive landscape entirely from internal signals (`books` + `content_tags` + `reading_sessions`):
- `marketSize` is the live catalog size + active genre count + 30-day reading-session total.
- `competitors` is the top 5 genres on the platform ranked by 30-day reading-session volume.
- `topGenres` returns the top 10 genres with `books`, `sessionsCurrent`, `sessionsPrevious`, `share`, `trendPct`, and `trend` (`rising`/`falling`/`flat`) — comparing the latest 30-day window against the prior 30-day window.
- `topMovers.rising` / `topMovers.falling` surface the top 5 genres gaining or losing reader attention (filtered to genres with ≥ 5 sessions across both windows so trends aren't dominated by single-session noise).
- `topTags` joins `content_tags` (where `contentType='book'`) → `books` → `reading_sessions` and returns the top 20 tags with the same trend fields, exposing thematic movement (not just genre).

Response is tagged `source: 'internal'` so callers can distinguish from any future external integration.

### 2.5 Self-Publishing — External Distribution ✅
**Resolution:**
- New `distribution_partner_credentials` table (`shared/schema.ts`) stores opaque per-partner credentials per user (`partner`, `status`, `credentials` jsonb, indexes on `user_id` + `partner`).
- `SelfPublishingService.getDistributionChannels(userId?)` reads that table and flips `enabled` on for any partner the user has connected. Each channel now carries a stable `partner` slug.
- New routes in `server/routes.ts`:
  - `GET  /api/self-publishing/distribution-channels` — list with per-user enabled state.
  - `POST /api/self-publishing/distribution-channels/:partner/connect` — store credentials (revokes prior active row first).
  - `DELETE /api/self-publishing/distribution-channels/:partner` — revoke.
- Real EPUB export now ships: `SelfPublishingService.generateEpub(bookId, userId?)` builds a valid EPUB 3.0 zip via JSZip (mimetype STORE-first, container.xml, OPF manifest+spine, nav doc, per-chapter XHTML), exposed at `GET /api/books/:bookId/download/epub`. Public/published books are downloadable by anyone; unpublished books require the owner.

Going beyond a single channel still requires partner-account business decisions, but the platform now has the credentials store and a real EPUB artifact ready to hand to any partner.

### 2.6 Dashboard Data Service — PDF export ✅
**Resolution:** PDF branch in `server/dashboard-data-service.ts` no longer returns JSON. New private helper `renderDashboardPdf()` uses PDFKit (already in the tree) to produce an A4 PDF with cover metadata + a per-widget page (title, type, flattened key/value rows, optional metadata block). Buffer is streamed back to the existing export route.

### 2.7 Reading Achievement Service — progress tracking ✅
**Resolution:** `getUserAchievementSummary()` uses real `user_achievements.isCompleted=false` rows plus the gap of never-started definitions for in-progress entries. Verified in this pass: no placeholder paths remain in `server/reading-achievement-service.ts`. See 3.4 for the original wiring notes.

### 2.8 Streak emails — wired ✅
`emailService.sendStreakMilestone()` is now invoked from `DatabaseStorage.updateWritingStreak()` (`server/storage.ts`).
The new private helper `maybeSendStreakMilestoneEmail()` fires when a writer's `currentStreak` advances onto a milestone day (3, 7, 14, 30, 60, 100, 365), looks up the user's email, respects `userNotificationSettings.enableMilestones`, and skips re-sends when the user already wrote earlier the same day. Failures are logged and never block the streak update.

---

## 3. Schema & Storage Gaps

### 3.1 Book Quality Ratings ✅
**Resolution:** No new table needed — `book_reviews` (`shared/schema.ts:257`) already stores per-user 1–5 star `rating` values with `status='published'` moderation state.

`server/storage.ts` `getMarketplaceStatistics()` now computes the real average rating directly from `book_reviews` (rounded to one decimal). The completion-rate proxy is retained only as a soft fallback for the early state when no reviews exist yet.

### 3.2 Word Count Snapshots ✅
**Resolution:** Table already exists. `word_count_snapshots` (`shared/schema.ts:2022`) is in the schema and live in the DB with columns `userId`, `bookId`, `snapshotDate`, `totalWords`, `wordsAddedToday`, `chapterCount`.

Consumers wired:
- `server/comprehensive-analytics-service.ts` `calculateWordsWrittenToday()` reads `wordsAddedToday` for today's snapshots and combines with completed `writing_sessions`.
- `server/storage.ts` already records snapshots on chapter save.

### 3.3 Writing Sessions ✅
**Resolution:** Table already exists. `writing_sessions` (`shared/schema.ts:2001`) is in the schema and live in the DB with `userId`, `projectName`, `sessionType`, `targetWordCount`, `actualWordCount`, `durationMinutes`, `status`, `notes`.

Consumers wired:
- `server/comprehensive-analytics-service.ts` `getActiveWritingSessions()` returns the live `count` of `status='active'` rows.
- `server/comprehensive-analytics-service.ts` `calculateWordsWrittenToday()` sums `actualWordCount` for today's sessions.
- `server/storage.ts` author writing-stats query aggregates max/sum word counts, late-night vs. early-morning patterns, and sprint-session counts from this table.
- `server/routes.ts` exposes CRUD for sessions; `seed-writing-analytics.ts` seeds historical data.

### 3.4 Achievement Progress ✅
**Resolution:** No new table needed — `user_achievements` (`shared/schema.ts:4305`) already has `progress` (int), `isCompleted` (bool), and `completedAt` (timestamp) per row.

`server/reading-achievement-service.ts` `getUserAchievementSummary()` now returns the real in-progress count: rows for the user with `isCompleted=false`, plus the gap of defined `achievements` the user has never started. Replaces the `12 - earnedCount` placeholder.

### 3.5 Sales Analytics Revenue Placeholder ✅
**File:** `server/storage.ts` `getBookSalesHistory()`

`Number(sale.value) * 10` placeholder removed. Function now joins `publishingMetrics` rows with real `book_sales` rows for the same book on the same day, summing `salePrice` for revenue. When no `book_sales` rows exist for a given day, falls back to `quantity * books.price` (the listing price). When neither is available, revenue is `0` rather than fabricated. Each returned row now also carries a `revenueSource` field (`'book_sales' | 'list_price' | 'unavailable'`) so consumers know how confident the number is.

### 3.6 IStorage Stub Audit ✅
A fresh scan of `server/storage.ts` finds zero `Stub` / `TODO` / `FIXME` / `Not implemented` markers and no `throw new Error("Not implemented")` paths. The block referenced in the prior audit (line ~9974) no longer exists — area now contains real implementations of AI custom-fields, AI favorites, and bullet-journal streak/achievement methods. Item closed.

---

## 4. Discoverability Gaps ✅

**Resolution:** Every page in the previous gap list is now reachable via a card on its target dashboard. Verified in code:

| Page | Route | Card location |
|---|---|---|
| Reading Wrapped | `/reading-wrapped` | `reader-dashboard.tsx` → `READER_ACHIEVEMENTS` |
| Author Q&A | `/author-qa` | `author-dashboard.tsx` → `COMMUNITY_HUB` (also on reader dashboard) |
| Co-Reading Hub | `/co-reading` | `reader-dashboard.tsx` → `READER_COMMUNITY` (also on author dashboard) |
| Writing Sprints | `/writing-sprints` | `author-dashboard.tsx` → `GOALS_GROWTH` (also on reader dashboard) |
| AI CV Studio | `/cv-builder` | `author-dashboard.tsx` → `POWER_TOOLS` |
| Learning Center | `/learning-center` | `reader-dashboard.tsx` → `READING_HUB` |
| Language & Region Settings | `/language-settings` | `profile.tsx` (new "Language" tab) + reader/author dashboard account sections |
| Global Activity Feed | `/feed` | `reader-dashboard.tsx` → `READER_COMMUNITY` (also on author dashboard) |
| Collaboration Hub | `/collaboration-hub` | `author-dashboard.tsx` → `COMMUNITY_HUB` (also on reader dashboard) |
| Tag Intelligence Dashboard | `/tag-intelligence-dashboard` | `author-dashboard.tsx` → `TAGS_ORG` (newly added) |

This pass added the two missing surfaces — a **Tag Intelligence** card in the author dashboard's tags & organisation grid, and a new **Language & Region** tab on the profile page that links straight to `/language-settings`. The other eight items were already present and rendered.

### Guardrail: automated coverage check

The platform rule "every sidebar item must be a discoverable dashboard card" is now enforced by **`scripts/check-sidebar-coverage.mjs`**. The script:

1. Extracts every `href` from the desktop sidebar configs (`desktop-sidebar.tsx`, `bulletproof-navigation.tsx`).
2. Extracts every `href` from the dashboard card arrays (`author-dashboard.tsx`, `reader-dashboard.tsx`, `profile.tsx`).
3. Fails (exit code 1) if any sidebar route has no dashboard card and is not on the in-script `ALLOW_LIST`.

Routes that are intentionally not surfaced as cards (Platform-Owner-only tools, sub-routes whose parent IS on a card, doc viewers, server endpoints, the dashboards themselves) live in `ALLOW_LIST` with a one-line comment explaining why. When you add a new sidebar entry, either add a dashboard card for it or extend `ALLOW_LIST` with a justification.

Run locally / in CI: `node scripts/check-sidebar-coverage.mjs`

---

## 5. Internationalisation (i18n) — separate initiative

Captured in **`docs/INTERNATIONALISATION_i18n_PENDING.md`**.

Highlights:
- No i18n library installed; no translation catalogs; no locale negotiation
- 174/182 pages and 114/131 components contain hardcoded English
- 507 hardcoded `placeholder` / `aria-label` / `title` props
- 882 hardcoded `toast()` strings
- Server-side English (emails, AI prompts, API errors)
- No RTL readiness (all physical Tailwind utilities)
- Estimated ~3 months for production-grade single non-English locale

---

## 6. Minor / Low-Priority Items

| Item | File | Note |
|---|---|---|
| Weekly contribution calc uses approximation | `server/routes.ts ~8813` | Replace with query |
| DB monitoring init warning on startup | `server/database-health-api.ts:20` | Cosmetic noise |
| Marketplace freelancer directories empty | `server/enhanced-publishing-service.ts` | Intentional pending business decisions on editor/designer accounts |
| AI prompt content in English | `server/ai-service.ts`, personality prompts in `routes.ts` | Decide whether to localise prompts before user-locale rollout |

---

## 7. Suggested priority ordering

| Priority | Task | Why |
|---|---|---|
| ✅ Done | `book_ratings` (3.1), `word_count_snapshots` + `writing_sessions` (3.2 / 3.3), `achievement_progress` (3.4), `*10` sales revenue placeholder (3.5), IStorage stub audit (3.6) | Sections 3 closed in prior pass |
| ✅ Done | Enhanced Publishing Service (2.1) | All six placeholder branches removed; 4 missing publisher-dashboard storage methods added |
| ✅ Done | Comprehensive Analytics comment (2.2), AI Service content placeholder (2.3), Predictive competitive analysis (2.4), Dashboard PDF export (2.6), Reading Achievement progress (2.7), Streak emails (2.8) | Section 2 closed |
| ✅ Done | Self-publishing distribution partner credentials + EPUB export (2.5) | `distribution_partner_credentials` table + connect/disconnect routes; real EPUB 3.0 download via JSZip |
| ✅ Done | Dashboard discoverability cards (Section 4) | Tag Intelligence card added to author dashboard; Language & Region tab added to profile; remaining 8 items verified already present |
| 🟢 Lower | i18n initiative (Section 5 / separate doc) | Multi-month, decision-heavy — still pending |
| 🟢 Lower | Connect a real distribution partner | Credentials store and EPUB artifact ready; awaiting partner-account business decision (KDP / D2D) |

---

*Last refreshed: April 22, 2026 — verified against current source code. The previous audit (March 25, 2026) is superseded.*
