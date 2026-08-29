# Internationalisation (i18n) — Scope & Pending Work

**Status:** Not started. The frontend is currently English-only with one stub UI for language selection.
**Audited on:** April 2026
**Audit method:** Static scan across `client/src/**/*.tsx` plus inspection of language settings, top user-facing pages, and toast / form / nav surfaces.

---

## TL;DR

| Dimension | Current state |
|---|---|
| i18n library installed | **None** (no `i18next`, `react-i18next`, `next-intl`, `formatjs`, `react-intl`, `lingui`, etc.) |
| Translation files | **None** |
| Language picker UI | Exists at `/language-settings` — writes only to `localStorage` (`bookbridge-language-preference`), no app-wide effect |
| Languages "advertised" | 20 (only English marked `available`; the other 19 are tagged `planned`) |
| User-facing pages with hardcoded English | **174 / 182** |
| Components with hardcoded English | **114 / 131** |
| Hardcoded `placeholder` / `aria-label` / `title` props | **507** occurrences |
| Hardcoded `toast({ title, description })` strings | **882** occurrences |
| Files using `toLocaleDateString` / `toLocaleString` / `Intl.*` | **114** (browser-locale; not tied to user's chosen language) |
| Files with hardcoded `$` currency formatting | 12 |
| Total `.tsx` LOC | ~159,656 |
| RTL support | **None** (all spacing/positioning uses physical Tailwind utilities like `pl-`, `mr-` instead of logical `ps-`, `me-`) |
| Server-side English | Email templates, AI system prompts, API error messages — all hardcoded English |

**Bottom line:** delivering even a single non-English language is a multi-week effort touching nearly every component, plus a parallel content-ops effort to translate ~5,000–8,000 distinct user-facing strings (rough estimate based on hotspot density).

---

## What exists today

### `/language-settings` page
- Lists 20 languages with status badges (`available` / `partial` / `planned`).
- Only English is `available`; all others are `planned` and **non-clickable**.
- Selecting a language writes `bookbridge-language-preference` to `localStorage`.
- Nothing in the app reads that key. The toast on save explicitly says *"Full translations are being rolled out progressively."* — i.e., a placeholder.

### What is missing
- No translation provider context.
- No translation catalog files (`en.json`, `es.json`, etc.).
- No string extraction tooling.
- No locale negotiation (browser `Accept-Language`, user preference, fallback chain).
- No locale persistence on the server / user record.
- No formatter helpers for date / number / currency / relative time.
- No RTL stylesheet variants.

---

## Scope hotspots (top files by user-visible string density)

These pages alone account for roughly **1,800+** distinct visible English strings:

| File | Approx. visible-text JSX nodes |
|---|---:|
| `client/src/pages/platform-settings.tsx` | 203 |
| `client/src/pages/platform-admin.tsx` | 163 |
| `client/src/pages/platform-owner-analytics.tsx` | 115 |
| `client/src/pages/demo-onboarding.tsx` | 98 |
| `client/src/pages/settings.tsx` | 79 |
| `client/src/pages/prediction-reports.tsx` | 70 |
| `client/src/pages/photo-books.tsx` | 61 |
| `client/src/pages/book-generation.tsx` | 59 |
| `client/src/pages/writer-dashboard.tsx` | 58 |
| `client/src/pages/book-collaboration.tsx` | 57 |
| `client/src/pages/enhanced-predictive-analytics.tsx` | 56 |
| `client/src/pages/collaborative-quote-book.tsx` | 55 |
| `client/src/pages/author-management.tsx` | 54 |
| `client/src/pages/publisher-dashboard.tsx` | 53 |
| `client/src/pages/ai-writing-assistant.tsx` | 53 |
| `client/src/pages/predictive-analytics.tsx` | 51 |
| `client/src/pages/author-dashboard.tsx` | 51 |
| `client/src/pages/cv-builder.tsx` | 50 |

(Plus 156 more pages and 114 components with at least some hardcoded text.)

---

## Categories of strings to translate

1. **Page copy** — headings, body text, captions, tooltips, labels, button text.
2. **Form elements** — `placeholder`, `aria-label`, `title`, validation-error messages, helper text.
3. **Toast notifications** — 882 `toast({ title, description })` calls. These are the primary feedback channel; missing translations will be conspicuous.
4. **Navigation** — sidebar items, tab labels, breadcrumbs.
5. **Empty states** — "No items yet", "Your shelf is empty", etc.
6. **Loading states** — "Generating your book…", "Calculating analytics…".
7. **Status / badge labels** — "Published", "Pending review", "Coming Soon".
8. **Server-driven copy** — email templates (`server/email-service.ts` referral invitations, achievements, streak milestones), API error messages, validation responses, AI system prompts (e.g., personality chat prompts in `routes.ts`).
9. **Date / time formats** — 114 files use `toLocaleDateString()` / `toLocaleString()` with no explicit locale, so they pick up the browser locale instead of the user's chosen language. Needs a centralised formatter.
10. **Number / currency formats** — `$` is hardcoded in places (e.g., subscription pricing). Needs `Intl.NumberFormat` with the user's locale and a currency-aware billing display.
11. **Pluralisation** — most "1 book / 5 books"-style strings use ad-hoc ternaries; needs `Intl.PluralRules` or library `count` support.
12. **Relative time** — many "2 days ago" / "in 3 hours" strings, currently hand-rolled; needs `Intl.RelativeTimeFormat`.

---

## Server-side & content scope

- **Email templates** in `server/email-service.ts` (referral invitation, conversion notice, achievement unlocked, streak milestone) are English-only. Need locale-aware templates per user.
- **AI system prompts** (e.g., the six personalities in `/api/ai-personalities/chat`, book-generation prompts, writing-assistant prompts) are English. Translating them is a research task because prompt wording materially affects model output quality.
- **API error responses** (`res.status(...).json({ message: "..." })`) are English. Frontend should translate by code, not by string — implies switching server messages to a `code` + `params` shape and resolving on the client.
- **Database content** — book titles, descriptions, user-generated quotes, forum posts, reviews — these are user-generated and should **not** be translated automatically. A locale field on relevant rows would let users filter / discover content in their preferred language.
- **Push notifications & in-app notifications** in `notifications` table — currently stored as already-rendered text. Migrating to `templateKey + params` is the cleanest path.

---

## RTL (Arabic, Hebrew, Persian, Urdu)

Arabic is on the language list. The current codebase is **not** RTL-ready:
- Uses physical Tailwind utilities everywhere (`pl-4`, `mr-2`, `text-left`, `border-l`) instead of logical equivalents (`ps-4`, `me-2`, `text-start`, `border-s`).
- Icons with directional meaning (chevrons, arrows, back buttons) need mirroring.
- `dir="ltr"` is the implicit default; needs `dir="rtl"` toggle on `<html>`.
- Some custom flex/grid layouts assume LTR reading order.

A separate RTL pass would be required after introducing i18n — likely a sweep of all 290+ files using physical-axis utilities.

---

## Recommended approach (high level)

### Phase 0 — Foundation (1 task)
1. Pick a library: **`react-i18next`** is the lowest-friction fit (works with Vite, mature, supports lazy-loaded namespaces, ICU plural format via `i18next-icu`, server-rendered detection unnecessary because the app is SPA).
2. Set up `client/src/i18n/index.ts` with namespaces (e.g., `common`, `nav`, `auth`, `dashboard`, `publishing`, `learning-center`, ...) so each major surface can ship independently.
3. Locale negotiation order: explicit user preference (server) → `localStorage` → `navigator.language` → `en`.
4. Persist locale on `users.preferredLocale` (already partially exists in `preferences`); expose via the existing `PATCH /api/auth/preferences` flow.
5. Add `LocaleProvider` in `App.tsx` that toggles `<html lang dir>`.
6. Add formatter helpers: `formatDate`, `formatNumber`, `formatCurrency`, `formatRelativeTime` — all locale-aware.
7. ESLint rule (`react/jsx-no-literals` configured leniently) to catch new hardcoded strings during PRs.

### Phase 1 — Skeleton coverage (2–3 tasks)
- Sidebar / navigation / footer / login / signup / 404.
- Toast titles and descriptions (these surface across the entire app, so even "skeleton" coverage feels meaningful).
- Date / number / currency formatters wired into the most-used components.

### Phase 2 — Surface-by-surface coverage (~12–15 tasks, one per feature area)
- Authoring (writing assistant, book generator, sprints).
- Reading (reader, annotations, highlights, co-reading).
- Community (forum, clubs, Q&A, feed).
- Publishing pipeline.
- Analytics dashboards.
- Subscriptions & billing.
- Profile / settings.
- Onboarding.
- Learning center.
- Marketplace.
- Photo stories / quote books / CV studio.

### Phase 3 — Server & content
- Email template `templateKey` + i18n catalog.
- API response `code` standardisation.
- Notifications template-keying.
- Locale field on user-generated content where filtering by language matters (books, quotes).

### Phase 4 — RTL pass
- Sweep all components from physical → logical Tailwind utilities.
- Mirror directional icons.
- Storybook / visual review of every page in `dir="rtl"`.

### Phase 5 — Translation operations
- Choose translation vendor / community model.
- Wire CI to detect untranslated keys per locale.
- Decide policy on AI prompt translation (likely keep English internally, render UI in user locale).
- QA loop with native-speaker reviewers.

---

## Effort estimate (rough)

| Phase | Effort |
|---|---|
| 0 — Foundation | 2–3 days |
| 1 — Skeleton coverage | 3–5 days |
| 2 — Surface-by-surface | 6–10 weeks of focused engineering for full extraction across all hotspots |
| 3 — Server & content | 1–2 weeks |
| 4 — RTL pass | 1–2 weeks engineering + design QA |
| 5 — Translation ops | Ongoing; first delivery 4–8 weeks per locale depending on vendor turnaround |

For a **single non-English locale** to ship in production-grade quality across the whole product, plan on **~3 months of focused engineering + content** work. A demo-quality "prove the framework" slice (login, signup, profile, dashboard, one feature flow) can be ready in **~2 weeks**.

---

## Risks & decisions to make before starting

1. **Source of truth for translations.** JSON in repo? Translation-management platform (Lokalise / Crowdin / Phrase)? Has cost/process implications.
2. **Pseudolocalisation in CI** to catch untranslated strings before they reach users.
3. **Fallback chain.** Fall back to English at the key level or page level?
4. **Database content language tagging.** Without it, discovery surfaces (recommendations, search) cannot filter by language.
5. **AI prompts.** Do we localise the *prompt* sent to the model (risks degrading quality for non-English models) or only the *user-visible* surrounding text? The latter is safer.
6. **Email locale.** Which locale wins when sending: the recipient's stored preference, the actor's locale, or a campaign default?
7. **Subscription / billing currency.** Stripe supports multi-currency but the catalogue today is USD-only. i18n without currency localisation will look unfinished in EU/JP/KR.
8. **Legal copy.** Terms / Privacy translations may need legal review per jurisdiction.

---

## Recommended next step

Treat i18n as its own multi-task initiative rather than a feature add-on. The smallest useful unit of work is **Phase 0 + Phase 1 + one Phase 2 surface** (e.g., onboarding) shipped end-to-end in one locale (Spanish is usually the highest-ROI second language for a US-launched literary platform). That proves the full pipeline — extraction → catalog → render → server-locale-aware emails — and unlocks an incremental rollout strategy for the rest of the product.
