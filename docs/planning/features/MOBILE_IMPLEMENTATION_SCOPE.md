# BookBridge Native Mobile Implementation Scope

**Status:** Planning baseline
**Last updated:** August 28, 2026
**Applies to:** First native iOS and Android release
**Decision vocabulary:** **Decided** = established by the current platform or roadmap; **Recommended** = proposed direction requiring approval; **Open Question** = a named owner must decide.

---

## 1. Purpose and source of truth

This document defines the scope, architecture, prerequisites, delivery plan, and unresolved decisions for BookBridge's first native mobile release. It is the authoritative implementation-planning document for mobile; it does not authorize a delivery date, vendor contract, or store submission.

It reconciles the existing roadmap with the current platform:

- [Project valuation and strategic roadmap](../../../ESTIMATE.md)
- [Up Next roadmap](../../../UP_NEXT.md), especially API versioning (§4.3) and native mobile (§5.6)
- [Platform scope](../../../PLATFORM_SCOPE.md)
- [Authentication architecture](../../architecture/AUTH.md)
- [Payment and subscription guide](../../user-guides/PAYMENTS.md)
- [Notification system](../../features/completed/system-features/NOTIFY.md)
- [Component architecture](../../architecture/COMPONENTS.md)
- [Platform blueprint](../../architecture/BLUEPRINT.md)

When these sources conflict with observed implementation, this document identifies the gap rather than treating a roadmap statement as completed work.

## 2. Product goals, non-goals, and success criteria

### 2.1 Goals

| Status | Goal |
|---|---|
| **Decided** | Deliver native iOS and Android access to BookBridge using the existing backend and shared TypeScript domain models. |
| **Decided** | Prioritize reading, offline access, notifications, and daily engagement—the capabilities with the clearest native benefit. |
| **Recommended** | Make v1 reader-first while offering lightweight author activity and publisher review/triage, rather than recreating all web functionality. |
| **Recommended** | Establish a stable mobile API and secure native authentication contract that later mobile releases can extend without breaking installed clients. |
| **Recommended** | Reach internal TestFlight and Google Play testing before committing to public launch dates. |

### 2.2 Non-goals for v1

- Feature parity with the web application's full route and sidebar inventory.
- A full long-form manuscript editor, publishing production suite, or desktop-class analytics workspace.
- Replacing the responsive web app or PWA.
- Rewriting the Express/PostgreSQL backend.
- Reusing React DOM UI components directly in React Native.
- Launching native in-app subscriptions without an approved commercial and store-policy strategy.
- Native tablet-specific productivity layouts in the first public release.

### 2.3 Proposed launch success criteria

These targets are **Recommended** and require product/analytics approval:

- Crash-free sessions: at least 99.5% during beta and 99.8% after stabilization.
- Cold start to usable shell: under 3 seconds on supported mid-range devices under normal conditions.
- Cached book opening: under 1 second after local download.
- Core API p95 latency: under 500 ms excluding AI generation and file-processing operations.
- Offline reading: downloaded content remains readable across app restarts and network loss.
- Sync integrity: no silent loss of reading progress, bookmarks, annotations, or queued short-form edits.
- Accessibility: screen-reader labels, dynamic text, contrast, focus order, reduced motion, and 44-point minimum touch targets verified on critical flows.
- Beta quality gate: no unresolved P0/P1 defects; auth, reading, offline sync, notifications, and account deletion pass end-to-end tests.
- Product targets to measure after launch: activation, week-4 retention, reading sessions per active user, push opt-in, and web-to-mobile conversion. Numeric targets remain an open product decision.

## 3. Platforms, devices, and implementation stack

### 3.1 Target platforms

| Item | Status | Scope |
|---|---|---|
| iOS | **Decided** | App Store distribution through TestFlight and production review. |
| Android | **Decided** | Google Play internal testing followed by production release. |
| Phones | **Decided** | Primary v1 device class, portrait-first with landscape support for reading. |
| Tablets | **Recommended** | Compatible responsive phone layout in v1; purpose-built two-pane tablet UX deferred. |
| Minimum iOS | **Recommended** | iOS 16 or newer at project start, revalidated against current App Store requirements. |
| Minimum Android | **Recommended** | Android 10 / API 29 or newer, with the target SDK set to Google's current submission requirement. |

Minimum versions are policy and market-coverage choices, not permanent architectural constraints. Reassess them immediately before project scaffolding.

### 3.2 Stack recommendation

**Recommended:** Expo managed workflow with React Native and TypeScript.

Proposed supporting stack:

- Expo Router or React Navigation for typed navigation and deep links.
- TanStack Query for server state, matching the web application's established mental model.
- Expo SecureStore for refresh tokens and other device-bound secrets.
- SQLite-backed persistence for normalized offline data; file-system storage for downloaded assets.
- Expo Notifications backed by Apple Push Notification service (APNs) and Firebase Cloud Messaging (FCM).
- Expo Application Services (EAS) Build, Submit, and Update.
- Sentry React Native for crashes and performance.
- A selected product analytics SDK behind a small internal analytics interface.

**Why Expo:** it reduces signing, native module, over-the-air update, and dual-platform build complexity while retaining an escape hatch to custom native code through development builds/prebuild.

**Trade-offs:**

- Web React components cannot be copied directly; business types, validation, API contracts, and non-DOM utilities can be shared.
- Native SDK compatibility must be checked before dependency adoption.
- EAS introduces a vendor dependency and build-service cost.
- Over-the-air updates may change JavaScript/assets only; native changes still require store releases and must follow store policies.

Alternatives considered:

- **Bare React Native:** maximum native control, but higher build/signing and maintenance cost without a demonstrated v1 need.
- **Capacitor wrapper:** faster visual reuse, but weaker native UX and offline architecture; risks App Store minimum-functionality concerns and does not solve the current API/auth gaps.
- **PWA only:** remains valuable, but does not satisfy the roadmap goals for store presence, native push, and deeper device integration.

## 4. Release scope

### 4.1 v1 reader experience — P0

**Status: Recommended baseline.** The roadmap already identifies home, reader, notifications, and profile as core mobile surfaces; the detailed boundary below still requires product acceptance under §16.

- Account sign-in, sign-out, registration entry points, session recovery, and account switching safeguards.
- Role-aware mobile home with continue-reading, recent activity, notifications, and relevant quick actions.
- Library and book discovery: browse/search, book detail, author profile, and add-to-library/wishlist where supported.
- Native reading: chapter navigation, typography/theme controls, reading progress, bookmarks, and annotations.
- Explicit book download, offline library management, storage usage, update state, and remove-download controls.
- Deterministic synchronization of reading progress, bookmarks, and annotations after reconnect.
- Notification inbox, unread count, preferences, and deep links from supported push notifications.
- Direct messages in a focused mobile presentation, subject to moderation and real-time architecture readiness.
- Compact reading goals, streaks, achievements, timer, and reading statistics.
- Profile, accessibility preferences, privacy controls, support, terms, and account deletion entry.

### 4.2 v1 community experience — P1

**Status: Recommended, conditional on schedule and moderation readiness.**

- Book-club discovery, membership, schedules, discussions, and event details.
- Forum browsing, posting, and replies where moderation coverage is confirmed.
- Co-reading and live-session discovery with join/reminder actions; full live collaboration may remain web-linked.

### 4.3 v1 author experience — P1

**Status: Recommended candidate scope; final inclusion is governed by OQ-7.**

- Compact author dashboard: active books, writing goals/streak, notifications, messages, and submission status.
- Book/chapter status lists and read-only performance summaries.
- Lightweight notes, short edits, writing timer/sprints, goals, and mood tracking.
- Reader communication, author Q&A, and basic public profile/storefront management.

### 4.4 v1 publisher experience — P1/P2

**Status: Recommended candidate scope; final inclusion is governed by OQ-7.**

- Organization selection and compact portfolio overview.
- Author roster, book/submission status, urgent notifications, and headline KPI/revenue cards.
- Safe review/triage actions for clearly bounded queues where server authorization and audit logging are verified.
- Messages and operational alerts.

### 4.5 Explicitly deferred from v1

**Status: Recommended deferral baseline.** Any exception requires the scope-control rule in Appendix B and product acceptance.

- Full book/chapter creation, manuscript upload, compilation, rich formatting, and long-form collaborative editing.
- Organization administration: member roles, invitations, domains, branding, API keys, webhooks, and destructive settings.
- Native checkout, plan changes, payout setup, tax workflows, or payment-method management; use approved web/hosted flows until §9 is decided.
- Full analytics, predictive reporting, custom dashboards, exports, platform-owner administration, database monitoring, and email campaigns.
- AI book generation, media/photo-book creation, voice/audiobook generation, and advanced marketplace creator tooling.
- Real-time collaborative manuscript editing and full co-reading/live-session parity.
- Tablet-specific productivity UI, desktop parity, watch/TV apps, and offline AI generation.

Deferred functions remain available through the responsive web app where appropriate. Mobile may deep-link to a secure web flow rather than duplicate a complex or policy-sensitive experience.

## 5. Navigation and information architecture

**Recommended:** role-aware navigation rather than reproducing the web sidebar.

### Reader tabs

1. **Home** — continue reading, recommendations, activity, quick goals.
2. **Library** — saved/downloaded books, status filters, offline state.
3. **Discover** — search, books, authors, clubs, community.
4. **Inbox** — notifications and messages.
5. **Profile** — stats, achievements, preferences, privacy, support.

### Author adaptation

- Home becomes an author summary with writing actions.
- A prominent **Write** action opens lightweight writing tools.
- Library includes authored books and submission status.

### Publisher adaptation

- Home becomes the selected organization summary.
- Library becomes portfolio/submissions.
- Discover is replaced by Authors/Team where useful.

### Screen hierarchy

Detail screens (book, chapter, author, club, thread, conversation, submission) push above tabs. Compose/edit flows use modals or full-screen stacks. Push notifications and universal/app links must route through a single validated deep-link map and enforce authorization after navigation.

## 6. Native authentication and sessions

### Current state

**Decided/observed:** the web app primarily uses Passport/Replit OIDC and server-side PostgreSQL sessions with an HttpOnly production cookie. Email/password and Google-related code also exist. The current API has no verified mobile bearer-token and refresh-token contract.

### Required mobile contract

**Recommended prerequisite:**

- Add versioned token endpoints for sign-in/exchange, refresh, revocation, and current-user retrieval.
- Use short-lived access tokens and rotating, single-use refresh tokens.
- Store refresh tokens only in SecureStore/Keychain/Keystore; keep access tokens in memory where practical.
- Bind refresh-token records to a device/session identifier, support remote revocation, and expose active-device management.
- Never embed provider client secrets in the app.
- Use Authorization Code with PKCE for browser-based OAuth.
- Require verified redirect/universal-link/app-link allowlists.
- Apply rate limiting, login abuse detection, and auditable token revocation.
- Define account linking rules so email/password, Google, Apple, and Replit identities cannot create accidental duplicates.

### Provider parity

- **Open Question OQ-1:** choose the primary native authentication set. If a third-party social login such as Google is offered on iOS, include Sign in with Apple where Apple policy requires equivalent treatment.
- Replit OAuth may remain an option, but it must be validated as an acceptable and understandable mobile sign-in path for non-Replit consumers.
- Email/password can provide a universal fallback only after email verification, password reset, and account recovery are production-ready.

### Biometric unlock

**Recommended for post-login convenience, not identity proof:** Face ID/Touch ID/Android biometrics may gate retrieval of a locally stored refresh credential. Always provide device-passcode/system fallback and a full re-authentication path.

## 7. API contract and backend prerequisites

### Current state

**Observed gap:** the backend exposes a large, unversioned `/api/...` surface. No stable `/api/v1` mobile contract is established. The roadmap already identifies API versioning as a prerequisite.

### Required before feature development

1. Establish `/api/v1` for the mobile endpoints; preserve current web endpoints during migration.
2. Publish an OpenAPI contract for the mobile subset and generate or validate a typed client.
3. Define breaking versus non-breaking changes, deprecation windows, and minimum-supported app versions.
4. Return structured errors with stable machine codes, correlation IDs, and retryability.
5. Use cursor pagination for unbounded feeds, messages, notifications, books, and discussions.
6. Support conditional requests/delta sync with update timestamps, cursors, ETags, or explicit change tokens.
7. Make write operations idempotent where mobile retries are expected.
8. Standardize timestamps, time zones, nullable fields, enums, and media URLs.
9. Enforce authorization, subscription limits, organization isolation, and ownership server-side.
10. Correct and test CORS behavior, but do not rely on browser CORS as mobile API security.
11. Introduce app-version and API-version telemetry plus a server-controlled minimum-version response.

The initial mobile contract should expose only endpoints required by §4, not all existing APIs.

## 8. Offline behavior and synchronization

### Current foundation

**Decided/observed:** the PWA already has a service worker, IndexedDB-oriented offline support, downloadable books, and network/cache behavior for selected reading APIs. This demonstrates product intent but cannot be reused directly in React Native.

### v1 offline scope

- Download selected books/chapters and required images with explicit user action.
- Read downloaded content without a connection.
- Queue reading progress, bookmarks, annotations, and approved lightweight edits.
- Display per-item state: downloaded, downloading, queued, syncing, conflict, failed, or update available.
- Allow retry, cancel, remove download, and clear all offline data.
- Enforce logout/account-switch cleanup so one user's cached content is not exposed to another.

### Sync rules

- Server remains authoritative for canonical content and permissions.
- Reading progress uses the furthest confirmed position unless the user explicitly moves backward and that action is timestamped.
- Bookmarks merge by stable identifier.
- Annotations use per-record version/update timestamps; conflicting edits require user choice rather than silent overwrite.
- Deleted/revoked content becomes unavailable after the next successful entitlement check; define an offline grace period.
- Queue writes with idempotency keys and exponential backoff.
- Encrypt sensitive local data using platform-supported storage; do not cache session payloads or broad authenticated API responses indiscriminately.

**Recommended:** define storage budgets and download-size warnings, and test low-storage, interrupted-download, clock-skew, and multi-device conflict scenarios.

## 9. Payments, subscriptions, and store policy

### Current state

**Decided/observed:** BookBridge uses Stripe for web subscriptions and payment management. This remains the source of truth for web and eligible business-to-business transactions.

### v1 recommendation

- Let users sign in and consume benefits purchased elsewhere.
- Show current entitlement and plan status.
- Do not place prohibited external purchase calls-to-action inside native apps.
- Route eligible account/billing management to an approved hosted web or Stripe Customer Portal flow only after policy review.
- Keep publisher organization billing and other clearly business-facing purchases on the web unless counsel/store review says otherwise.

### Digital purchases

**Open Question OQ-4:** decide whether native in-app purchase (IAP) is a firm roadmap commitment.

If native consumer subscriptions or digital content purchases are sold in-app:

- Use Apple In-App Purchase and Google Play Billing where required.
- **Recommended:** evaluate RevenueCat to normalize receipts, entitlement state, grace periods, refunds, upgrades, and cross-platform identity.
- Reconcile store entitlements with existing Stripe tiers without granting duplicate or conflicting subscriptions.
- Model platform fees and store commissions before copying current prices.
- Implement restore purchases, family/account transfer rules, refunds/revocations, and server-side receipt validation.

This section requires legal/commercial review immediately before implementation because store rules and regional exceptions change.

## 10. Notifications

### Current foundation

**Decided/observed:** BookBridge has database-backed in-app notifications, preferences, unread counts, email paths, and WebSocket-based real-time features. Native APNs/FCM device registration and delivery are not yet established.

### Recommended architecture

- Use Expo Notifications initially, delivering through APNs and FCM.
- Store device installations separately from users: platform, app version, locale, time zone, push token, permission state, last seen, and revocation.
- Allow multiple devices per account and remove invalid tokens.
- Map native pushes to existing notification records so the inbox remains the canonical history.
- Send only minimal, non-sensitive preview text; fetch protected detail after authenticated deep-link navigation.
- Respect category/channel preferences, quiet hours, marketing consent, and OS permission state.
- Ask for permission contextually after the user sees value—not on first launch.
- Track queued, provider-accepted, delivered where available, opened, and failed events without placing private content in analytics.

Initial push categories should be limited to high-value events: direct messages, followed-author/chapter activity, book-club events, submission status, and explicitly opted-in streak reminders.

## 11. Analytics, crash reporting, and feature flags

### Analytics

**Recommended:** define a vendor-neutral event interface before selecting a vendor. Track a small, versioned taxonomy:

- App install/open, authentication outcome, onboarding completion.
- Library/book/reader opens, download lifecycle, reading-session completion.
- Bookmark/annotation/progress sync outcomes.
- Notification permission and open outcomes.
- Message/community actions.
- Subscription entitlement views and approved purchase funnel events.

Never send manuscript text, messages, annotation content, tokens, passwords, payment details, or raw personal data as analytics properties.

### Crash and performance reporting

**Recommended:** Sentry React Native, aligned with the web roadmap's Sentry direction. Configure release/environment tags, source maps, privacy scrubbing, network breadcrumbs, performance traces, and alerts for crash-free session regressions. Obtain consent where required.

### Feature flags

**Recommended:** server-controlled flags supporting environment, platform, app version, role, organization, and percentage rollout. Cache the last known safe configuration, define defaults in code, and include kill switches for push, offline writes, experimental AI, and purchase flows.

## 12. Security, privacy, accessibility, and compliance

### Security requirements

- Complete a mobile threat model before external beta.
- Store credentials in Keychain/Keystore through SecureStore; never AsyncStorage.
- Enforce TLS and reject cleartext traffic; evaluate certificate pinning only with an operational rotation plan.
- Protect exported/downloaded files from unintended sharing and backup where platform controls allow.
- Validate deep links, file inputs, and all server authorization independently of UI role checks.
- Redact secrets and user content from logs, crash reports, push payloads, and analytics.
- Add dependency, static-analysis, and secret-scanning checks to CI.
- Define jailbreak/root posture as risk telemetry unless a specific high-risk operation warrants blocking.

### Privacy requirements

- Publish an accurate mobile privacy policy and retention schedule.
- Complete Apple privacy nutrition labels and Google Play Data Safety declarations from an actual SDK/data-flow inventory.
- Support in-app account deletion initiation and explain consequences.
- Provide data export/access routes through an authenticated flow.
- Implement consent management for analytics, marketing, tracking, and notifications by jurisdiction.
- Document data processors (hosting, AI providers, push providers, analytics, crash reporting, payments).
- Do not send private manuscripts or messages to AI providers without clear feature context and applicable consent/terms.

### Accessibility requirements

- VoiceOver and TalkBack testing on all P0 flows.
- Dynamic Type/font scaling without clipped controls.
- Logical focus order, semantic headings, accessible names, and state announcements.
- Sufficient contrast in every supported theme.
- Reduced-motion support and non-color status indicators.
- Keyboard/switch navigation where applicable, including tablets.

## 13. Release pipeline and store readiness

### Build and environments

**Recommended:**

- Separate development, staging, and production API configurations.
- Distinct app identifiers/bundle IDs for preview builds where practical.
- EAS development builds for engineers, preview builds for QA, production profiles for signed releases.
- CI gates: formatting/type checks, unit tests, API contract tests, dependency/security checks, and critical mobile E2E flows.
- No production credentials in repository or client bundle; use environment-scoped secret management.

### Distribution sequence

1. Simulator/emulator and physical-device development builds.
2. Internal QA build.
3. TestFlight internal and Google Play internal track.
4. Small external beta with monitored crash/performance and support intake.
5. Phased production rollout with server-side kill switches.

### Store assets and operational requirements

- Apple Developer Program and Google Play Console accounts with correct legal entity ownership.
- Bundle IDs, signing certificates, provisioning, app records, and team access controlled by the company.
- App name, subtitle/short description, long description, keywords, categories, screenshots, app icon, launch assets, support URL, privacy URL, and review contact.
- Reviewer demo credentials or an approved full-featured demo path.
- Content rating, encryption/export compliance, privacy/data-safety forms, and account-deletion disclosure.
- Support runbook, incident owner, release notes, rollback/kill-switch plan, and review-response owner.

### Principal review risks

- Login wall without usable reviewer access.
- Offering Google/social login on iOS without Sign in with Apple where required.
- External payment messaging or digital purchase flows that violate store rules.
- Thin wrapper/minimum-functionality concerns if native value is not evident.
- Missing account deletion, inaccurate privacy declarations, or undisclosed SDK collection.
- User-generated content without reporting, blocking, moderation, and contact mechanisms.
- AI-generated content without suitable safety, disclosure, and reporting controls.

## 14. Delivery plan, effort, and dependencies

### 14.1 Hard prerequisites

These should land before feature sprint work:

1. Versioned mobile API contract and OpenAPI baseline.
2. Native token/refresh/revocation flow and provider decision.
3. Production-grade email verification, recovery, privacy deletion/export, and moderation coverage.
4. Persistent asset storage; local deployment filesystem cannot be a mobile media source of truth.
5. Reliable background-job architecture for long-running and scheduled work.
6. Error monitoring and mobile-safe CORS/security review.
7. Store account ownership and payment-policy decision.

### 14.2 Recommended phases

| Phase | Scope | Effort |
|---|---|---:|
| 0. Decisions and backend readiness | Resolve OQs; API v1; auth tokens; storage/job/monitoring prerequisites; contract tests | 2–4 weeks |
| 1. Foundation | Expo scaffold, CI/EAS, navigation, design tokens, typed API client, secure auth, telemetry | 1–2 weeks |
| 2. Reader core | Home, library, discover, reader, progress/bookmarks/annotations, offline download/sync | 3–4 weeks |
| 3. Engagement and role slices | Push/inbox, messaging/community subset, author compact tools, publisher review surfaces | 2–3 weeks |
| 4. Hardening and stores | Accessibility, security/privacy, device matrix, beta, store assets/submission fixes | 2–3 weeks |

### 14.3 Reconciliation with the existing estimate

The roadmap states **6–10 weeks** and `ESTIMATE.md` associates mobile with approximately **$300K** investment.

- **Recommended interpretation:** 6–10 weeks is achievable only for a tightly scoped reader-first application **after** Phase 0 prerequisites are complete, using an experienced parallel team and limiting author/publisher functionality.
- Including current backend prerequisites, role slices, offline conflict handling, accessibility, store compliance, and beta stabilization yields a more realistic **10–16 calendar weeks**.
- A solo or mostly solo implementation is likely longer.
- The $300K figure is a strategic planning allowance, not a bottom-up estimate. It can cover a senior cross-functional team, devices, accounts, services, QA, design, compliance review, and contingency, but must be rebudgeted after OQ decisions and staffing are known.

No public launch date should be committed until Phase 0 exits and one signed internal build demonstrates auth, API, and offline reading.

### 14.4 Suggested staffing

- 1–2 React Native engineers.
- 1 backend engineer for API/auth/sync.
- Product design/accessibility support.
- QA automation plus physical-device testing.
- Part-time DevOps/release and security/privacy review.
- Product owner empowered to resolve §15 decisions.

## 15. Open questions and decision log

Each item must be marked **Decided**, **Deferred**, or **Won't Do**, with owner and date. Until then it remains open.

| ID | Decision required | Recommended owner | Deadline/impact |
|---|---|---|---|
| OQ-1 | Primary native auth: Replit OAuth, email/password, Google, Apple, or a defined combination? | Product + Security | Before API/auth implementation; affects App Store compliance. |
| OQ-2 | Mobile project in this repository as a workspace or in a separate repository/package? | Engineering lead | Before scaffold; affects shared types and CI. |
| OQ-3 | Confirm minimum iOS/Android versions and tablet support level. | Product + Engineering | Before dependency and test-matrix lock. |
| OQ-4 | Is native IAP a firm v2 commitment, and should RevenueCat be adopted? | Product + Finance/Legal | Before entitlement architecture and pricing work. |
| OQ-5 | Which analytics and feature-flag providers are approved, and what consent model applies? | Product + Privacy | Before instrumentation. |
| OQ-6 | What content can be downloaded, for how long, under what entitlement/offline grace period, and with what storage cap? | Product + Legal | Before offline schema and UX. |
| OQ-7 | Which author and publisher capabilities are required for the first public release versus beta or later? | Product | Before backlog commitment; controls schedule. |
| OQ-8 | What push categories, quiet hours, and marketing-consent rules launch in each jurisdiction? | Product + Privacy | Before push implementation. |
| OQ-9 | Are Apple Developer and Google Play accounts already active under the correct legal entity, and who owns signing/review access? | Operations | Start immediately; Apple enrollment can add lead time. |
| OQ-10 | Who owns moderation and incident response for UGC, messaging, AI content, and store reviewer escalations? | Operations + Trust/Safety | Before external beta. |
| OQ-11 | What numeric launch KPIs, supported countries/languages, and phased-rollout thresholds define success? | Product + Growth | Before external beta and store metadata. |

## 16. Definition of ready

Mobile implementation may begin when:

- OQ-1, OQ-2, OQ-3, OQ-6, OQ-7, and OQ-9 have decisions.
- The API v1 and native auth designs have approved contracts and threat-model review.
- Store accounts and signing ownership are confirmed.
- The v1 screen inventory and explicit deferrals are accepted.
- Backend prerequisites have owners and delivery dates.
- Product analytics, privacy, and moderation requirements are testable.

## 17. Definition of done for the first public release

- Signed iOS and Android builds pass the supported physical-device matrix.
- P0 flows pass automated and manual end-to-end testing.
- Offline download, reconnect, conflict, logout, account-switch, and entitlement cases pass.
- Push delivery and deep links are verified in production-like environments.
- Accessibility review has no critical blockers.
- Threat model and security review have no unresolved high-severity findings.
- Privacy policy, account deletion, disclosures, store forms, screenshots, and reviewer access are complete.
- Monitoring dashboards, release ownership, support intake, and incident/rollback procedures are active.
- App Store and Google Play approvals are obtained and rollout gates are satisfied.

---

## Appendix A: Decision record template

```text
Decision ID:
Status: Decided | Deferred | Won't Do
Decision:
Owner:
Date:
Rationale:
Consequences / follow-up:
```

## Appendix B: Scope-control rule

Any request to add a deferred workflow to v1 must identify what is removed, how much schedule/QA impact is accepted, and whether it changes store, privacy, payment, or backend prerequisites. The mobile release should optimize for dependable daily value, not route-count parity with the web platform.