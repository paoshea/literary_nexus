# BookBridge — Up Next

**Date:** March 06, 2026  
**Status:** Platform is feature-complete (40/40 ENHANCE.md items). This document covers what comes after: the technical hardening, growth mechanics, monetisation activation, and differentiating features that would take BookBridge from a completed product to a thriving one.

Items are grouped by what you need *before* launch vs. what drives *growth* vs. long-term *differentiation*. Each item notes the realistic effort and what it unlocks.

---

## Tier 1 — Pre-Launch Essentials

These are gaps that would cause trust or legal problems in production. They should be done before inviting real users.

---

### 1.1 Email Verification

**Problem:** Users can currently register with any email address with no verification step. You have no way to confirm ownership, which affects deliverability, password reset reliability, and trust.

**What to build:**
- After registration, send a verification email with a signed token (6-digit OTP or UUID link)
- Block access to certain features (posting, publishing) until email is verified
- Add `email_verified` and `email_verified_at` columns to the `users` table
- Resend verification link button in account settings
- Verification status badge in the admin user management table

**Effort:** 2–3 days  
**Unlocks:** Email deliverability, trust signals, spam prevention, reliable password reset

---

### 1.2 GDPR / Privacy Compliance

**Problem:** The platform has a Privacy page (`/privacy`) and Terms page (`/terms`) but no enforcement mechanism — no cookie consent banner, no data deletion flow for users, no data export triggered from account settings.

**What to build:**
- Cookie consent banner with granular options (essential / analytics / marketing)
- "Delete My Account" button in account settings that: anonymises or purges user data, cancels active subscriptions via Stripe, fires a SendGrid confirmation email
- "Export My Data" in account settings (the `/data-export-center` is for writing data — this should export *personal* data: profile, messages, purchases, activity log)
- GDPR-compliant data retention policy in the admin panel (auto-purge inactive accounts after N years)
- Privacy settings page: control who can see your profile, annotations, activity feed

**Effort:** 5–7 days  
**Unlocks:** Legal operation in UK/EU, App Store eligibility, enterprise/institutional trust

---

### 1.3 Error Monitoring

**Problem:** There is no error monitoring in place. When something fails in production — an unhandled exception, a failed DB query, a broken API route — you will not know unless a user reports it.

**What to build:**
- Integrate **Sentry** (free tier covers most needs): `@sentry/node` on the backend, `@sentry/react` on the frontend
- Capture unhandled rejections, 500 errors, and React component errors
- Set up alert email for P0 errors (500s, auth failures)
- Add a simple health check endpoint `GET /api/health` returning DB connectivity, uptime, and version

**Effort:** 1 day  
**Unlocks:** Knowing when things break before users leave

---

### 1.4 Background Job Queue

**Problem:** Several operations currently run synchronously inside HTTP request handlers — AI content generation, PDF compilation, email delivery, and bulk exports. The voice AI engine has an inline comment: *"in production, use a queue system."* Long operations will time out or block the event loop at scale.

**What to build:**
- Add **BullMQ** (Redis-backed job queue) for: AI writing generation tasks, PDF/ePub export jobs, email broadcast sending (batch), book compilation
- Add a simple job status polling endpoint so the frontend can show real progress
- Add a `/api/jobs/:jobId/status` endpoint the client polls every 2s
- Use Redis (Upstash or Railway Redis) — also replaces the in-memory LRU cache for a horizontally scalable solution

**Effort:** 4–6 days  
**Unlocks:** Scalability, timeout prevention, progress tracking for long AI tasks

---

### 1.5 Image / Asset Storage (CDN)

**Problem:** Profile images and book covers are uploaded via Multer and stored locally on the server filesystem. These will be lost on every deployment restart and will not scale.

**What to build:**
- Replace local Multer storage with **Cloudinary** (free tier: 25GB) or **AWS S3 + CloudFront**
- All uploaded images served from CDN URL, not from Express
- Automatic image optimisation (resize profile images to 256px, book covers to max 800px width)
- Lazy-load book cover images platform-wide using `loading="lazy"` + a blurred placeholder

**Effort:** 2–3 days  
**Unlocks:** Deployment persistence, fast image delivery, lower server memory pressure

---

### 1.6 Stripe Customer Portal

**Problem:** The platform has full subscription infrastructure but users cannot self-serve their billing. To cancel, upgrade, or update a payment method, they would currently need to contact you directly.

**What to build:**
- Enable Stripe's hosted Customer Portal (`stripe.billingPortal.sessions.create`)
- Add a "Manage Billing" button in subscription settings that redirects to the portal
- Handle the `customer.subscription.updated` and `customer.subscription.deleted` webhooks (the webhook handler exists but check these two events are caught)
- Show the current plan and next billing date in the subscription settings page

**Effort:** 1–2 days  
**Unlocks:** Self-serve cancellation (legally required in many jurisdictions), reduced support burden

---

### 1.7 SEO Foundation

**Problem:** The platform has no `sitemap.xml`, no `robots.txt`, and Open Graph meta tags are inconsistent across pages. Public content (books, author storefronts, forum posts) is not indexed by search engines.

**What to build:**
- Dynamic `sitemap.xml` endpoint (`GET /sitemap.xml`) generating entries for all public books, author pages, and forum posts
- `robots.txt` with correct allow/disallow directives
- Server-side meta tag injection for each public page (title, description, `og:image`, `twitter:card`) — React Helmet or a per-route meta component
- Per-book Open Graph images (generate a card with the cover + title on it)
- Structured data (JSON-LD) for `Book` and `Person` types on public pages

**Effort:** 3–4 days  
**Unlocks:** Organic search traffic — the single highest-ROI growth channel for a literary platform

---

## Tier 2 — Growth & Acquisition

Once the platform is trustworthy, these features drive user acquisition and retention.

---

### 2.1 Onboarding Email Sequence

**Problem:** New users register and then... nothing happens. There is no email sequence welcoming them, surfacing features they haven't found, or nudging them back if they go quiet.

**What to build:**
- Welcome email 5 minutes after registration: platform tour, 3 things to try first
- Day 3 re-engagement: "You haven't started your first book yet — here's how"
- Day 7: "Writers on BookBridge published X chapters this week — join them"
- Day 14 streak risk: "Don't lose your streak — even one paragraph counts"
- Use SendGrid's scheduled sends (or BullMQ delayed jobs once the queue is in place)
- Unsubscribe link + preference centre (GDPR requirement)

**Effort:** 2–3 days  
**Unlocks:** Activation rate improvement — the single biggest lever for turning sign-ups into active users

---

### 2.2 Public Book Preview (SEO + Conversion)

**Problem:** A visitor who finds a BookBridge book via search or a shared link hits a paywall or login gate immediately. They bounce. Chapter 1 should always be freely readable without an account.

**What to build:**
- For any public book, serve chapter 1 as a fully readable preview page (no auth required)
- Show an elegant "Continue reading — create a free account" gate after chapter 1
- The gate should show the author's avatar, book cover, and "X readers are currently reading this"
- Track conversion rate from preview → sign-up in author analytics

**Effort:** 2 days  
**Unlocks:** The strongest organic acquisition loop. Shared book links become acquisition funnels.

---

### 2.3 Author Newsletter to Followers

**Problem:** Authors have a follower system and analytics, but no way to directly message their followers. This is a major retention mechanic — readers want updates when an author publishes a new chapter.

**What to build:**
- "Notify followers" checkbox when publishing a new chapter (defaults on)
- Sends a SendGrid email to all followers: "New chapter from [Author]: [Chapter Title]"
- Author can also write a short update/newsletter from their dashboard, sent to all followers
- Followers can set per-author notification preferences (email / in-app / both)
- Unsubscribe from individual author emails without leaving the platform

**Effort:** 3–4 days  
**Unlocks:** Retention for readers, distribution power for authors — core value proposition for both user types

---

### 2.4 Referral Program Front-of-Funnel

**Problem:** The referral system and `/referral-dashboard` are fully built but the referral link is buried in account settings. Most users will never find it.

**What to build:**
- Post-registration modal: "Invite a friend and both get 30 days of Pro free"
- Referral CTA in the sidebar under the user avatar
- Share buttons on achievement unlock celebrations (already has a share card — add "Invite a friend to celebrate with you" copy)
- Author storefront footer: "Join [Author] on BookBridge — sign up free"
- Track and surface referral conversion stats on the author dashboard

**Effort:** 1–2 days  
**Unlocks:** Viral coefficient. A k-factor above 0.3 meaningfully reduces CAC.

---

### 2.5 Reading Lists / Shelves

**Problem:** The platform tracks reading progress but has no explicit "Want to Read", "Currently Reading", "Finished" shelf system — the basic organisational paradigm users expect from any literary platform (Goodreads, StoryGraph, etc.).

**What to build:**
- 3 default shelves: Want to Read / Reading / Finished
- Custom shelf creation (e.g. "Favourites", "Recommended to me")
- Add-to-shelf button on every book card and book detail page
- Shelf view in the reader's profile
- "Readers who shelved this also shelved..." recommendation signal
- Public shelves visible on public profile pages

**Effort:** 3–4 days  
**Unlocks:** Core reading management feature. Increases pages-per-session and return visits.

---

### 2.6 Author Collaboration Marketplace

**Problem:** Writers frequently look for co-authors, beta readers, editors, and cover designers. Currently there is no discovery mechanism to connect writers who need help with writers who can provide it.

**What to build:**
- "Looking for" tags on author profiles: co-author, beta reader, editor, illustrator, translator
- A `/collaborate` marketplace page listing authors seeking collaborators, filterable by genre and role
- "Apply to collaborate" flow with a short message (routes to the existing messaging system)
- Verified "Beta Reader" and "Editor" badges for users who complete collaborations

**Effort:** 3–5 days  
**Unlocks:** Network effects. Each collaboration creates 2 engaged users. Strong niche differentiator vs. Wattpad.

---

### 2.7 Web Push Notifications

**Problem:** The platform has a rich in-app notification system but nothing that reaches users when they are not on the platform — no way to alert them that their streak is at risk, that a followed author published, or that someone replied to their forum post.

**What to build:**
- Implement Web Push API (no app store required — works from browser)
- Permission request shown after user's 3rd session (not immediately on first visit)
- Push triggers: streak at risk (23-hour warning), new chapter from followed author, reply to your forum post, co-reading session starting
- Push preferences in notification settings page (already has notification settings infrastructure)
- Service worker for offline message queuing

**Effort:** 3–4 days  
**Unlocks:** Re-engagement without email. Critical for streak and social retention loops.

---

## Tier 3 — Monetisation Activation

The subscription infrastructure exists. These items turn it on properly.

---

### 3.1 Live Subscription Activation

**Problem:** The 7-tier subscription system is fully designed with Stripe integration, but the tier enforcement (feature gating based on subscription level) needs to be audited against every feature to confirm limits are actually applied — not just shown in the UI.

**What to do:**
- Audit every premium feature: does the API route actually check `usageTracking` / subscription tier before serving the response, or does it only check on the frontend?
- Enforce AI credit limits server-side on all AI endpoints (not just client-side)
- Build a "limit reached" modal that appears contextually when a free user hits a cap
- Create a clear upgrade path from every limit — the modal should show what they get with the next tier

**Effort:** 4–6 days (audit + enforcement)  
**Unlocks:** Revenue. The subscription system is valueless if limits are not enforced server-side.

---

### 3.2 Pay-Per-Book / Chapter Unlock

**Problem:** The platform's monetisation model is purely subscription-based. Adding a pay-per-chapter or pay-per-book model (like Kindle, Royal Road's Patreon integration, or Webtoon's coin system) gives readers a lower-commitment entry point and authors a direct revenue stream.

**What to build:**
- Authors can mark individual chapters as "Premium" with a price (e.g. £0.99)
- Stripe Payment Intents for one-off chapter purchases
- `bookOwnerships` table already exists — add `chapter_unlocks` for per-chapter access
- Author royalty split: 70% author / 30% platform (standard)
- Author revenue dashboard showing per-chapter and per-book earnings

**Effort:** 5–7 days  
**Unlocks:** New revenue stream, lower friction for readers, author loyalty

---

### 3.3 Founding Members Live Activation

**Problem:** The `/founding-members` and `/founding-members-showcase` pages exist with compelling copy and the referral system is in place, but there is no active payment flow for becoming a founding member.

**What to build:**
- Connect the "Become a Founding Member" CTA to a real Stripe checkout for the Founders tier
- Limited availability counter (e.g. "47 of 200 founding member spots remaining") backed by real DB count
- Founding member badge shown prominently on profile and forum posts
- Founding member perks page showing exactly what they get (lifetime access, early features, credits)

**Effort:** 2–3 days  
**Unlocks:** High-value early revenue. Founding member campaigns at launch are proven to generate £10K–£50K for platforms of this quality.

---

### 3.4 Gift Subscriptions

**Problem:** The advanced payment page has a "gift subscription" UI element but it is unclear whether the full gifting flow (purchase → email to recipient → recipient claims → account upgrades) is fully wired end-to-end.

**What to build:**
- Full gift subscription flow: buyer purchases a Stripe gift code, recipient gets an email with a redemption link, on redemption their account upgrades
- Gift receipt emailed to buyer
- `/redeem/:giftCode` page
- Gift subscription cards in the subscription management dashboard

**Effort:** 3–4 days  
**Unlocks:** Gifting drives acquisition (the recipient is a new user) and revenue simultaneously. Strong at Christmas / literary events.

---

## Tier 4 — Technical Excellence

Infrastructure investments that make the platform resilient, maintainable, and scalable.

---

### 4.1 Automated Testing Suite

**Problem:** The platform has 182 pages, 818 API endpoints, and 237 tables. A regression in any one of dozens of critical paths (login, payment, book creation, chapter publishing) could go undetected until a user reports it.

**What to build:**
- End-to-end tests with Playwright covering: registration → email verification → create book → publish chapter → subscribe → cancel subscription
- API integration tests for the 20 highest-traffic endpoints (auth, books CRUD, subscription check, AI credits)
- A GitHub Actions workflow (or Replit's CI) that runs the test suite on every push to main

**Effort:** 5–8 days for initial suite  
**Unlocks:** Confidence to ship fast. Every feature you build on top of untested code accumulates fragility.

---

### 4.2 Database Performance Audit

**Problem:** The storage layer (`server/storage.ts`, 13,293 lines, 754 methods) was built for correctness, not performance. With 237 tables and a complex schema, there are likely N+1 query patterns in composite data-fetching methods.

**What to do:**
- Enable query logging in development to capture slow queries (>100ms)
- Add database indexes for the most common query patterns: `books` by `userId`, `chapters` by `bookId`, `userFollows` by `followerId` / `followingId`, `annotations` by `chapterId`, `forumPosts` by `categoryId`
- Implement DB-level pagination (LIMIT/OFFSET or cursor-based) for all list endpoints — several currently return all records
- Review the `analytics-performance-optimizer.ts` and `query-optimizer.ts` services — confirm they are actually being used in hot paths

**Effort:** 3–5 days  
**Unlocks:** Page load times under 200ms at scale. Critical before traffic arrives.

---

### 4.3 API Versioning

**Problem:** With 818 endpoints and a mobile app likely in the future, breaking API changes will break clients. There is no versioning strategy — all endpoints are at `/api/...` with no version prefix.

**What to do:**
- Introduce `/api/v1/` prefix for all new and modified endpoints
- Keep unversioned endpoints working (backward compatibility)
- Document breaking vs. non-breaking changes
- Add an `API-Version` response header so clients can detect the version they are talking to

**Effort:** 2–3 days  
**Unlocks:** Safe iteration, mobile app compatibility, third-party integration readiness

---

### 4.4 OpenAPI / Swagger Documentation

**Problem:** The platform has a rich `/api-docs` page but it appears to be manually maintained. With 818 endpoints, manual docs drift out of date immediately.

**What to build:**
- Add `swagger-jsdoc` annotations to the top 100 most important endpoints (auth, books, subscriptions, AI)
- Serve auto-generated Swagger UI at `/api-docs` (replace the manual page)
- Export OpenAPI spec at `GET /api/openapi.json` for third-party integrations

**Effort:** 4–6 days for 100 endpoints  
**Unlocks:** Developer trust, third-party integration readiness, automatic client SDK generation

---

### 4.5 Horizontal Scaling Preparation

**Problem:** The platform uses in-process memory for sessions (`memorystore`), WebSocket connections, and LRU caches. This works for a single server instance but breaks immediately if you run two instances.

**What to do:**
- Replace `memorystore` session store with `connect-pg-simple` (already installed) using the existing PostgreSQL connection
- Move WebSocket state to Redis pub/sub so multiple instances can share real-time events
- Replace in-memory LRU caches with Redis (once Redis is added for BullMQ in Tier 1)
- Audit `realtime-manager.ts` for in-process state that needs externalising

**Effort:** 3–4 days  
**Unlocks:** Ability to scale horizontally on Replit deployments or any cloud host

---

## Tier 5 — Platform Differentiation

Features that would make BookBridge genuinely distinctive in the literary market — things no competitor currently does well.

---

### 5.1 AI-Powered Cover Design Generator

**Problem:** Authors on self-publishing platforms consistently cite cover design as their biggest pain point. BookBridge has an AI writing assistant but no AI visual tooling.

**What to build:**
- Cover generator page: author inputs genre, mood, title, author name
- Call DALL·E 3 or Stable Diffusion API with a structured prompt
- Generate 3–4 cover variants to choose from
- Allow text overlay with font selection (Playfair Display for literary feel)
- Save selected cover directly to the book record
- Tier-gated: available from Pro tier, limited to 3 covers/month on free

**Effort:** 4–6 days  
**Unlocks:** Massive author pain point solved. Unique feature vs. all writing platforms.

---

### 5.2 Beta Reader Matchmaking

**Problem:** Every author needs beta readers before publishing. Currently there is no structured way to find them on BookBridge — authors post in the forum and hope. A structured beta reader system would create a deeply engaging pre-publication community loop.

**What to build:**
- Authors can open their book/chapter for "Beta Feedback" with a target reader profile (genre preference, reading pace, feedback style)
- Readers can register as beta readers with their reading interests
- Matching algorithm: suggest beta reader candidates to authors (and books to beta readers) based on genre/preference alignment
- Beta reader feedback form: structured (pacing, characters, clarity, engagement) + free text
- Beta reader badge and stats on profile: "47 books beta-read"

**Effort:** 5–7 days  
**Unlocks:** High-engagement feature that serves both user types. Creates a pre-publication community ritual.

---

### 5.3 Serialised Publishing with Chapter Subscriptions

**Problem:** The most successful literary platforms (Wattpad, Royal Road, Radish Fiction) are built around serialisation — authors publish chapters regularly, readers subscribe to get them. BookBridge supports chapter publishing but there is no subscription-to-author mechanic.

**What to build:**
- Readers can "subscribe" to an author's serialised work — notified on each new chapter
- Authors can set a publishing schedule ("Next chapter: every Monday")
- A "Serial" book type with episode numbering and schedule display
- Early access tier: Patreon-style, where subscribers to the author's top tier get chapters 1 week early
- Reader completion rate shown to authors: how many readers finish each chapter

**Effort:** 5–8 days  
**Unlocks:** The core retention loop of the world's most successful fiction platforms. Readers return weekly.

---

### 5.4 Literary Agent & Publisher Discovery

**Problem:** The platform has query letter infrastructure, literary agents table, and publishing path management — but these are not connected to real agent/publisher discovery. Authors are writing into a void.

**What to build:**
- Curated database of 200–500 UK/US literary agents with: genres represented, submission preferences, recent deals, query status (open/closed)
- Author can search and filter agents by genre and submission window
- One-click "Send Query" that pre-fills the submission form with the agent's requirements
- Track query status per agent (sent, rejected, partial requested, full requested, offer)
- Publisher directory with imprints, editorial contacts, and recent acquisitions
- Integration with QueryTracker or Publishers Marketplace APIs if available

**Effort:** 8–12 days  
**Unlocks:** The missing link between writing and publishing. Would make BookBridge the only platform where an author can write, workshop, and submit in one place.

---

### 5.5 Book Club Integration with Goodreads / StoryGraph

**Problem:** BookBridge's book clubs are a strong feature, but most readers are already in communities elsewhere (Goodreads, StoryGraph, Instagram's #bookstagram). There is no bridge.

**What to build:**
- Goodreads import: users can import their shelves and reading history (Goodreads allows XML export)
- StoryGraph API integration (if they expose one)
- "Cross-post to Goodreads" option when a user marks a book as finished
- Show Goodreads average rating alongside BookBridge rating on book detail pages
- "Currently reading on BookBridge" badge that users can embed in their Goodreads/StoryGraph profile

**Effort:** 4–6 days  
**Unlocks:** Reduces the switching cost for readers already in Goodreads communities

---

### 5.6 Native Mobile App (React Native)

**Problem:** The platform has a PWA with offline capability, but a native iOS/Android app provides push notifications, home screen presence, better performance, and App Store discoverability — all critical for a reading platform.

**Authoritative implementation scope:** [`docs/planning/features/MOBILE_IMPLEMENTATION_SCOPE.md`](docs/planning/features/MOBILE_IMPLEMENTATION_SCOPE.md). It defines the reader-first v1, Expo/React Native recommendation, API/auth prerequisites, offline sync, payments, store readiness, phased delivery, and open owner decisions.

**What to build:**
- React Native app sharing business logic with the web (same API, shared TypeScript types from `shared/schema.ts`)
- Core screens: home, book reader, writing editor (simplified), notifications, profile
- Native push notifications via Expo + Firebase Cloud Messaging
- Background sync for offline reading
- App Store + Google Play submission

**Effort:** 6–10 weeks  
**Unlocks:** App Store discoverability, native push, home screen presence. Platforms that go native see 3–5× engagement vs. mobile web.

---

### 5.7 Author Earnings Dashboard with Tax Reporting

**Problem:** As authors start earning from pay-per-chapter and subscription revenue, they need clear earnings statements for tax purposes. The current payment analytics dashboard shows platform-wide data but not per-author clean earnings reports.

**What to build:**
- Author earnings dashboard: gross revenue, platform fee, net earnings, per-book/chapter breakdown
- Monthly and annual statements downloadable as PDF
- VAT/tax reporting: UK self-assessment-friendly format showing income by tax year
- US 1099 equivalent: annual earnings summary for US-based authors
- Stripe Connect for direct author payouts (rather than manual platform disbursement)

**Effort:** 5–8 days  
**Unlocks:** Legal compliance for UK/US tax, author trust, Stripe Connect is required for compliant marketplace payouts

---

## Tier 6 — AI Deepening

The AI systems are operational. These enhancements make them demonstrably better than anything a competitor ships.

---

### 6.1 AI-Powered Developmental Edit

**Problem:** The AI Writing Assistant currently does style, grammar, and structure analysis — but these are sentence/paragraph level. Developmental editing (plot holes, pacing across chapters, character consistency, arc completeness) operates at the book level and is far more valuable to authors.

**What to build:**
- "Full manuscript analysis" mode: send the last 3–5 chapters to the AI with a structural prompt
- Outputs: pacing heatmap (which chapters are slow), character consistency check, unresolved plot threads, scene-by-scene tension graph
- Comparative analysis: "Your opening chapter hooks are strong but chapter 3 loses momentum — here's why"
- Stored per-book analysis history so authors can track improvement over drafts

**Effort:** 5–7 days  
**Unlocks:** The most requested feature from serious fiction writers. Nothing in the market does this well.

---

### 6.2 AI Reader Persona Simulator

**Problem:** Authors want to know how different readers will experience their book. A 14-year-old YA reader and a 45-year-old literary fiction reader will have completely different reactions to the same chapter.

**What to build:**
- Select a reader persona (genre preferences, age range, reading speed, tolerance for complexity)
- AI reads a chapter "as" that persona and returns: engagement prediction, confusing moments, where they would stop reading, favourite sentence
- "Would this reader continue?" confidence score
- Cross-persona comparison: side-by-side reactions from 3 reader types

**Effort:** 4–5 days  
**Unlocks:** A genuinely novel tool. Authors would pay specifically for this feature.

---

### 6.3 Intelligent Chapter Continuation

**Problem:** The AI Writing Assistant can suggest improvements to existing text, but cannot continue a story in the author's own voice. "Write the next paragraph for me" is the most common author request to any AI tool.

**What to build:**
- "Continue" button in the book editor: sends the last 1,000 words of context to the AI
- AI generates 2–3 continuation options for the author to choose from / edit
- The author can rate each option (thumbs up/down) — this signal improves future suggestions
- Persona-aware: if the author has a Nexus One persona configured, the continuation matches that voice
- Stored in `aiEditingSuggestions` table for draft comparison

**Effort:** 3–4 days  
**Unlocks:** The most impactful single AI feature for author retention and daily engagement.

---

## Summary Table

| # | Item | Tier | Effort | Impact |
|---|---|---|---|---|
| 1.1 | Email verification | Pre-launch | 2–3d | Trust / deliverability |
| 1.2 | GDPR compliance | Pre-launch | 5–7d | Legal operation |
| 1.3 | Error monitoring (Sentry) | Pre-launch | 1d | Operational visibility |
| 1.4 | Background job queue (BullMQ) | Pre-launch | 4–6d | Scalability |
| 1.5 | Image CDN (Cloudinary/S3) | Pre-launch | 2–3d | Persistence + performance |
| 1.6 | Stripe Customer Portal | Pre-launch | 1–2d | Self-serve billing |
| 1.7 | SEO foundation (sitemap, OG tags) | Pre-launch | 3–4d | Organic traffic |
| 2.1 | Onboarding email sequence | Growth | 2–3d | Activation rate |
| 2.2 | Public book preview (ch. 1 free) | Growth | 2d | Acquisition loop |
| 2.3 | Author newsletter to followers | Growth | 3–4d | Retention |
| 2.4 | Referral program front-of-funnel | Growth | 1–2d | Viral coefficient |
| 2.5 | Reading lists / shelves | Growth | 3–4d | Core UX expectation |
| 2.6 | Author collaboration marketplace | Growth | 3–5d | Network effects |
| 2.7 | Web push notifications | Growth | 3–4d | Re-engagement |
| 3.1 | Live subscription enforcement | Monetisation | 4–6d | Revenue activation |
| 3.2 | Pay-per-chapter / book unlock | Monetisation | 5–7d | New revenue stream |
| 3.3 | Founding members live activation | Monetisation | 2–3d | Launch revenue |
| 3.4 | Gift subscriptions | Monetisation | 3–4d | Acquisition + revenue |
| 4.1 | Automated testing suite | Tech | 5–8d | Regression safety |
| 4.2 | Database performance audit | Tech | 3–5d | Page load speed |
| 4.3 | API versioning | Tech | 2–3d | Future-proofing |
| 4.4 | OpenAPI / Swagger auto-docs | Tech | 4–6d | Developer trust |
| 4.5 | Horizontal scaling prep | Tech | 3–4d | Scale readiness |
| 5.1 | AI cover design generator | Differentiation | 4–6d | Author pain point |
| 5.2 | Beta reader matchmaking | Differentiation | 5–7d | Community loop |
| 5.3 | Serialised publishing + subscriptions | Differentiation | 5–8d | Core retention loop |
| 5.4 | Literary agent & publisher discovery | Differentiation | 8–12d | End-to-end publishing |
| 5.5 | Goodreads / StoryGraph integration | Differentiation | 4–6d | Reduce switching cost |
| 5.6 | Native mobile app (React Native) | Differentiation | 6–10wk | Platform reach |
| 5.7 | Author earnings + tax reporting | Differentiation | 5–8d | Legal / trust |
| 6.1 | AI developmental editing | AI | 5–7d | Author tool depth |
| 6.2 | AI reader persona simulator | AI | 4–5d | Novel differentiator |
| 6.3 | Intelligent chapter continuation | AI | 3–4d | Daily engagement |

---

## Recommended Launch Sequence

If launching within **4–6 weeks**, prioritise:

1. **Week 1:** Items 1.1 (email verification) + 1.3 (error monitoring) + 1.6 (Stripe portal) — the minimum viable trust stack
2. **Week 2:** Items 1.7 (SEO) + 2.2 (public chapter preview) + 3.3 (founding members activation) — the minimum viable growth + revenue stack
3. **Week 3:** Items 1.2 (GDPR) + 3.1 (subscription enforcement audit) — legal compliance + revenue integrity
4. **Week 4:** Items 2.1 (onboarding emails) + 2.3 (author newsletters) — retention infrastructure
5. **Weeks 5–6:** Items 2.5 (reading shelves) + 5.3 (serialisation) — engagement depth before wider launch

Total estimated effort for a launch-ready platform: **25–35 developer-days** working on the pre-launch and growth tiers.

---

*This document reflects the platform state as of March 06, 2026. Items should be re-evaluated against user feedback once real users are onboarded — the most surprising things will be the features users request that aren't listed here.*
