# BookBridge Mobile Strategy

**Status:** Recommended strategic overlay; requires owner acceptance
**Last updated:** August 28, 2026
**Filename:** `Mobile_Strategy.md`
**Applies to:** Native mobile validation, architecture selection, beta distribution, and launch sequencing
**Decision vocabulary:** **Confirmed input** = supplied and accepted for planning; **Recommended** = proposed direction requiring approval; **Decision gate** = evidence required before commitment; **Open** = named owner must decide.

---

## Executive decision

BookBridge should use an **iOS-first, internal-TestFlight validation strategy**, but it should not yet commit the production application to Expo/React Native or SwiftUI.

The first native deliverable should be a time-boxed reader prototype on a physical iPhone. It must prove the hardest, most product-defining behavior: one real paginated chapter, precise text selection, persisted multi-color highlighting, restart recovery, server synchronization, offline recovery, and VoiceOver.

The first public application should then remain a focused companion: reading/offline, notifications, account access, and a compact continue-reading/progress/streak home. Quote capture is the leading evidence-gated differentiator. Photo capture, native messaging, broad gamification, and role-specific tools belong later unless their stated gates and scope trade-offs are accepted.

The architecture decision follows that evidence:

1. Use **Expo/React Native** if it meets the reader-quality gate without fragile workarounds.
2. Use a **React Native shell with a native Swift reader module** if shared cross-platform product surfaces work well but the reader needs native control.
3. Use **SwiftUI for the iOS product** if native reader quality is materially better and the business accepts a separate Kotlin implementation or delayed Android release.

The reader prototype and stack-independent backend work should run **in parallel**. Internal TestFlight removes Apple enrollment and initial public App Review from the prototype critical path; it does not remove API, authentication, storage, privacy, moderation, external-beta, or public-release obligations.

The older [native mobile implementation scope](docs/planning/features/MOBILE_IMPLEMENTATION_SCOPE.md) remains the detailed feature and compliance baseline. This document changes the **decision and delivery sequence**, not the underlying product obligations.

## 1. Purpose and authority

This document answers four strategic questions:

1. Why should BookBridge build a native application when it already has a capable PWA?
2. How does existing Apple Developer and App Store Connect access change the critical path?
3. How should BookBridge choose between Expo/React Native, SwiftUI, and a hybrid architecture?
4. What should happen before internal TestFlight, external beta, and public distribution?

### Source documents

- [Authoritative mobile implementation scope](docs/planning/features/MOBILE_IMPLEMENTATION_SCOPE.md)
- [Mobile implementation scope pointer](MOBILE_IMPLEMENTATION_SCOPE.md)
- [Current product roadmap](UP_NEXT.md), especially §5.6
- [Strategic estimate](ESTIMATE.md), especially §§6–7 and §10
- [Platform scope and measured architecture](PLATFORM_SCOPE.md)
- [Evaluation of the mobile strategy assessment](attached_assets/Pasted--Evaluation-of-the-Mobile-Strategy-Assessment-Two-docum_1787973654746.txt)
- [TestFlight-first sequencing assessment](attached_assets/Pasted-That-changes-the-sequencing-meaningfully-OQ-9-was-the-o_1787973713790.txt)
- [Phone-first companion-app assessment](attached_assets/Pasted-A-useful-filter-here-don-t-ask-what-does-the-platform-h_1787974312332.txt)

### Authority rule

| Document | Authority |
|---|---|
| This strategy | Why native, architecture decision process, and revised sequencing |
| Mobile implementation scope | Detailed v1 scope, API/auth/offline requirements, compliance, and definitions of ready/done |
| `UP_NEXT.md` | Broader product priorities and roadmap context |
| `ESTIMATE.md` | Strategic valuation context, not a bottom-up mobile budget |
| `PLATFORM_SCOPE.md` | Existing platform scale and architectural context |

If this strategy and the implementation scope appear to conflict, use this strategy for **sequence and architecture-gate decisions** and the implementation scope for **feature, security, privacy, accessibility, and release obligations**. Record any lasting change in both documents after the relevant decision is accepted.

## 2. Changed assumptions

### 2.1 Confirmed input

The product owner is an Apple Developer and has App Store Connect access suitable for preparing signed builds and distributing through TestFlight.

This changes the plan because Apple enrollment is no longer assumed to be an external lead-time blocker for the iOS prototype.

### 2.2 What still requires verification

Apple access does not fully close OQ-9. Before a signed build is treated as a company release asset, verify:

- The Apple Developer membership and App Store Connect organization are held by the intended legal entity.
- The appropriate Account Holder, Admin, App Manager, Developer, and finance/legal responsibilities are assigned.
- Bundle identifier ownership, signing certificates, profiles, app records, and recovery access are controlled by the intended organization.
- Agreements, tax, banking, encryption/export, privacy, and other current App Store Connect prompts relevant to the selected distribution stage are understood.
- The intended internal testers are App Store Connect team members with the necessary access.
- The current requirements for external TestFlight and public review are checked directly in App Store Connect and current Apple documentation before those gates.

**OQ-9 status under this strategy:** **Open, with confirmed Apple access.** Legal-entity ownership, operational ownership, and the Google Play path remain open until documented.

### 2.3 What Apple access genuinely accelerates

- Signed iOS reader prototypes can reach physical devices early.
- Internal team testing can begin before public-launch metadata and full distribution readiness.
- Reader quality, accessibility, offline behavior, crash characteristics, and architecture can be tested with real hardware.
- Expo-versus-Swift assumptions can be replaced with measured evidence.

### 2.4 What Apple access does not accelerate

- `/api/v1`, OpenAPI, token/refresh/revocation, and account-linking design.
- Persistent media storage and dependable background processing.
- Offline entitlement, conflict, and synchronization rules.
- Privacy-law duties for real beta users and their content.
- Reporting, blocking, moderation, and incident ownership for user-generated content.
- External TestFlight review, public App Review, or Google Play readiness.
- Long-term maintenance of one cross-platform codebase versus two native codebases.

## 3. Why native, independent of roadmap valuation

The decision to build native should not rely on the mobile valuation uplift or engagement multipliers in older planning documents. Those figures are directional planning claims, not independently validated demand evidence.

### 3.1 Strategic reasons that can justify native

| Reason | Native advantage | Evidence still needed |
|---|---|---|
| Distribution and credibility | App Store presence can improve trust with readers, publishers, schools, libraries, and institutional partners. | Partner/customer interviews and acquisition attribution |
| Reader quality | Native control may improve pagination, text selection, annotation, accessibility, and offline reliability. | Physical-device prototype and usability test |
| Re-engagement | Native push and home-screen presence can be more dependable and visible than PWA behavior, particularly on iOS. | Push opt-in and return-rate experiments |
| Operational reliability | Native local storage and background behavior may make downloaded reading more dependable. | Network-loss, low-storage, restart, and sync testing |
| Platform access | Native APIs create options for richer accessibility and future device integrations. | Specific product requirement; not capability for its own sake |

### 3.2 Existing PWA value that must not be discounted

BookBridge already has installability, service-worker behavior, IndexedDB-oriented offline capabilities, downloaded reading, background synchronization intent, responsive mobile navigation, and web push foundations. Native must deliver measurable incremental value rather than merely reproduce the mobile website.

### 3.3 Recommended business framing

Native mobile is initially a **distribution, credibility, and reader-quality experiment**. It is not evidence that all 85+ mobile-web destinations belong in the native application, and it is not automatically a $300K commitment.

The first question is not “How quickly can an agent generate Swift or React Native?” It is:

> Can a native BookBridge reader create enough quality, reliability, and distribution advantage to justify its continuing product and maintenance cost?

## 4. Strategic principles

1. **Test the reader, not the dashboard.** Conventional forms and lists do not answer the architecture question.
2. **Use one acceptance test for every stack.** Architecture comparisons are invalid if they solve different problems.
3. **Treat AI coding tools as accelerators, not maintainers.** Codex or other agents can reduce authoring time, but platform upgrades, QA, accessibility, security, and divergent behavior remain lifecycle costs.
4. **Keep backend prerequisites stack-independent.** API, auth, storage, sync, and observability work must survive any client-stack decision.
5. **Do not confuse internal beta with release readiness.** Internal TestFlight is an evidence channel, not a compliance exemption.
6. **Use the phone-advantage filter.** Include a workflow only when a phone makes it materially better or the capability exists because the phone is present.
7. **Preserve an Android decision.** iOS-first is a sequence; it must not become an unrecorded cancellation of Android.
8. **Make deferrals explicit.** Every addition to native v1 must remove comparable effort or move a date and risk gate.
9. **Keep the native v1 a companion, not a compressed desktop.** The responsive web application remains the route for complex author, publisher, billing, creation, analytics, and administration workflows.

## 5. Initial native product boundary

### 5.1 Prototype boundary

The stack-selection prototype contains only:

- One real, representative BookBridge chapter.
- Paginated reading in portrait and landscape.
- Typography and theme controls sufficient to test reflow.
- Precise text selection across realistic paragraph boundaries.
- At least the existing multi-color highlight model.
- Highlight persistence after force-close and device restart.
- Server upload and recovery of highlights on a second session/device identity.
- Reading-position persistence and deterministic recovery.
- Deliberate offline use, reconnection, and conflict behavior.
- VoiceOver reading order, selected-text feedback, controls, and state announcements.
- Basic crash/performance instrumentation.

It deliberately excludes production navigation, community, messaging, author tools, publisher tools, payments, broad analytics, and store marketing assets.

### 5.2 Phone-advantage inclusion filter

Every proposed native workflow must pass at least one of these tests:

1. **Better on a phone:** the workflow benefits materially from portability, one-handed use, immediate capture, reliable offline access, push, biometrics, camera, audio, widgets, or system automation.
2. **Possible because the phone is present:** the workflow depends on a device capability or in-the-moment context that a laptop cannot provide as naturally.

Passing the filter makes a feature eligible for consideration; it does not make the feature P0. It must still pass value, prerequisite, privacy, accessibility, architecture, and schedule gates.

Features that are merely possible on a phone—but clearer, safer, or more productive on a large screen—should remain on the responsive web application with an authenticated deep link where useful.

### 5.3 First-public-release must-have set

**Status: Recommended through OQ-7.** The native first public release should contain four coherent jobs:

| Job | Minimum native outcome | Why the phone improves it |
|---|---|---|
| Reading and offline | Downloaded books; typography/themes; progress; bookmarks; notes and multi-color highlights; restart and reconnect recovery | Portable, dependable reading without a network |
| Notifications | Inbox, unread count, preferences, native push, and authorized deep links to supported destinations | Timely re-engagement when BookBridge is not open |
| Authentication and account | Sign-in, recovery, biometric convenience unlock, profile/accessibility settings, privacy controls, and account deletion | Secure repeated access on a personal device |
| Continue reading and streak | A compact home with the current book, progress, and streak—not a dashboard | One-glance continuity and a daily return cue |

Discovery should be limited to what is necessary to find, open, and retain reading material. It should not become a second broad mobile-web navigation system.

### 5.4 Evidence-gated v1 differentiator — quote capture

**Status: Recommended candidate; not P0 until its proof gate passes.**

Quote capture is strongly aligned with the phone-advantage filter: a reader sees a line in a physical book and can capture it before the moment is lost. The proposed flow is:

1. Open quote capture from the native home, reader, widget, or system action.
2. Type or photograph the quote.
3. Run on-device OCR where viable; if remote OCR is proposed, disclose transmission and retention before capture.
4. Show editable recognized text and require confirmation rather than silently saving uncertain OCR.
5. Add source metadata such as book, author, page/location, tags, and optional reflection.
6. Save into the approved BookBridge quote/reflection destination and update streak behavior only when the product rule permits it.

The existing Quick Quotes, Quote Books, Family Book, reflection, and streak concepts make this promising, but the current routes, storage contracts, permissions, and data ownership must be verified rather than inferred from roadmap labels.

Quote capture becomes P0 only if a physical-device proof demonstrates:

- Fast capture from camera and manual entry.
- Acceptable OCR on representative print, lighting, angle, language, and accessibility cases.
- Manual correction, cancellation, and duplicate prevention.
- Clear camera/photo permission timing and a usable denial/recovery path.
- No unexpected retention of source photos; retention behavior is explicit.
- Offline draft persistence and deterministic later synchronization.
- VoiceOver labels, focus, capture guidance, and correction flow.
- A confirmed API/storage contract and destination inside BookBridge.

If this gate fails, quote capture moves to v1.1 without delaying the four must-have jobs.

### 5.5 v1.1 candidates

#### Photo capture for Photo Story Books

**Status: Recommended first v1.1 candidate.**

Camera and photo-library capture remove real desktop friction, but this feature is blocked until persistent asset storage, upload authorization, resizing, metadata/privacy handling, retry, and deletion are production-ready. Local deployment storage must never be its system of record.

#### Direct-message response

**Status: Recommended. Release classification: v1.1 or later.**

V1 may show a supported notification and deep-link to the authenticated web experience for reply. Native composition/reply waits for reporting, blocking, moderation coverage, abuse controls, and a named incident owner under OQ-10.

#### Broader gamification

**Status: Recommended. Release classification: v1.1 or later.**

V1 shows reading progress and current streak only. Achievement catalogs, leaderboards, challenges, timers, and historical statistics are browsing surfaces unless a later experiment proves a specific mobile retention benefit.

### 5.6 Native-value extensions

#### Home-screen widget

**Status: Recommended after the core continuity contract is stable.**

The initial widget should show the current book, progress, and streak with a deep link to continue reading. It must:

- Render useful stale-safe data without exposing sensitive content on a locked device.
- Respect account switch/logout and refresh timelines.
- Open only validated, authorized destinations.
- Pass Dynamic Type, VoiceOver, contrast, and placeholder/error-state checks.

Widgets require platform extension targets and shared data boundaries. In Expo/React Native they require validated config-plugin/development-build support or custom native work; they are not assumed to be available in a purely managed workflow.

#### Shortcuts and Siri

**Status: Recommended after reading-session behavior is stable.**

The first action should be narrowly bounded, such as “Start a BookBridge reading session” or “Continue my current book.” It must confirm the active account, avoid exposing protected data in spoken responses, handle locked/offline states, and record session data exactly once.

Shortcuts/Siri require native intents/app-intent integration. Their cost and test surface must be represented in the architecture decision rather than treated as free cross-platform functionality.

### 5.7 Validation-gated wildcard — voice and text-to-speech

**Status: Decision gate.**

Background listening with a shared read/listen position could change BookBridge from a focused reader into a differentiated reading-and-listening product. Existing platform documents describe Voice AI and text-to-speech capabilities, but those claims are not sufficient evidence for mobile P0.

Before voice receives a release priority, prove end to end:

- The current service generates acceptable audio from real BookBridge content.
- Voice/profile rights, content rights, consent, moderation, and commercial terms support the intended use.
- Audio is stored and delivered persistently with predictable cost and latency.
- Playback works with lock screen controls, interruptions, route changes, headphones, and background execution.
- Reading and listening share a deterministic position model.
- Downloads, expiry/entitlement, low storage, and offline playback are defined.
- Accessibility, privacy, analytics, and deletion behavior are approved.
- The selected architecture can support platform audio sessions without weakening reader stability.

If this gate passes before scope lock, product may consider voice for P0 only by explicitly removing comparable work and revising positioning, estimates, API scope, QA, and store disclosures. Otherwise it remains a v2 initiative.

### 5.8 Explicitly web-first or web-only

The following are desk-oriented and should not be native first-release goals:

- Manuscript and long-form chapter editing.
- Book compilation, production, and complex file export.
- AI book generation and advanced creator tools.
- Full analytics, custom reporting, and data export.
- Marketplace creator operations.
- Publisher organization and member administration.
- Platform-owner and VIP administration.
- Complex billing, payouts, tax, and destructive settings.
- CV Builder and other unrelated productivity tools.

Where valuable, the native app may show a concise status or notification and open a validated authenticated web route. A deep link does not justify recreating the workflow natively.

### 5.9 Role boundary

**Status: Recommended through OQ-7.**

Remove author and publisher work surfaces from the first public native release. Authors and publishers may still use the same account to read, receive approved notifications, and open relevant web destinations. Dedicated native author/publisher workflows require a later phone-advantage case and their own scope trade-off.

These recommendations refine the strategy; they do not silently amend the authoritative implementation scope.

## 6. Architecture options

### 6.1 Option A — Expo/React Native application

**Best when:** Simultaneous iOS and Android delivery and shared product iteration outweigh the need for platform-specific reader control.

**Advantages**

- One primary UI/product codebase for iOS and Android.
- Alignment with the existing React/TypeScript team model.
- Reuse of TypeScript API types, validation, domain rules, and client conventions.
- Lower duplicated maintenance for non-reader screens.
- EAS can simplify builds, signing, and distribution.

**Risks**

- Paginated text selection and annotation may require WebView/native workarounds.
- Complex accessibility behavior can expose framework or library limitations.
- Native dependency compatibility and EAS vendor reliance require active management.
- Widgets, App Intents/Shortcuts, advanced camera/OCR, and background audio require validated development-build, config-plugin, prebuild, or custom-native support; they are not assumed to work in a purely managed workflow.
- Direct React DOM component reuse is not available.

### 6.2 Option B — SwiftUI iOS, Kotlin/Compose later

**Best when:** iOS is the committed first market, native reader quality is materially superior, and the business accepts Android delay or a second implementation.

**Advantages**

- Direct access to Apple text, accessibility, storage, rendering, and background APIs.
- Strongest control over iOS interaction details and diagnostics.
- Matches the product owner's Apple experience and TestFlight access.
- Direct implementation path for WidgetKit, App Intents/Shortcuts, Vision-based OCR, and platform audio sessions.
- Removes cross-platform abstraction when solving iOS-specific reader problems.

**Risks**

- Swift is an iOS implementation, not a complete iOS-and-Android strategy.
- Android requires Kotlin/Compose or another later client.
- Product behavior, defects, release processes, and tests can diverge.
- Shared TypeScript domain logic becomes generated contracts or duplicated native models.
- AI-assisted generation reduces build time but not long-term dual-platform ownership.

### 6.3 Option C — React Native shell with native reader modules

**Best when:** Shared cross-platform application surfaces are valuable but reader quality cannot meet the gate in cross-platform UI alone.

**Advantages**

- Shared navigation, account, library, discovery, notifications, and settings.
- Native Swift reader control on iOS, with an Android reader implementation behind the same interface.
- Limits duplicated native work to the product's hardest and most differentiated surface.
- Preserves a path to replace or evolve reader implementations independently.

**Risks**

- Highest integration complexity at the JavaScript/native boundary.
- Requires expertise in React Native and native platform code.
- Reader APIs, event contracts, persistence ownership, and debugging must be designed carefully.
- Android still needs an equivalent native reader or a separately accepted reader approach.

### 6.4 Decision scorecard

Score each candidate from 1 (unacceptable) to 5 (excellent) using the same prototype fixture.

| Criterion | Weight | Hard gate |
|---|---:|---|
| Pagination stability and reflow | 15% | No lost position or broken layout |
| Text-selection precision | 15% | Reliable across representative content |
| Multi-color annotation fidelity | 15% | Correct range, color, persistence, and recovery |
| VoiceOver and Dynamic Type | 15% | No critical accessibility blocker |
| Offline/reconnect correctness | 10% | No silent data loss |
| Sync/conflict behavior | 10% | Deterministic and observable |
| Crash/performance characteristics | 5% | No prototype-stopping issue |
| Delivery speed after prototype | 5% | Credible team plan |
| Long-term maintainability | 5% | Ownership and upgrade path identified |
| iOS/Android lifecycle cost | 5% | Cost is explicit and accepted |

**Rule:** A weighted total cannot compensate for failing a hard gate.

The core reader score remains the architecture gate. Optional native differentiators are assessed separately so an attractive camera, widget, or audio demo cannot compensate for weak reading, offline behavior, synchronization, or accessibility.

| Secondary capability | Evidence to collect | Architecture question |
|---|---|---|
| Quote capture and OCR | Capture speed, OCR accuracy, correction, denial/recovery, offline draft, photo retention, VoiceOver | Can the candidate provide a dependable, private capture flow without disproportionate native work? |
| Widget | Stale-safe current-book/progress/streak data, locked-device privacy, deep-link reliability, account cleanup | What extension target, shared container, plugin, or native module is required? |
| Shortcuts/Siri | Intent discovery, locked/offline behavior, duplicate prevention, authorized deep links | Can the candidate own App Intents/system automation safely across releases? |
| Background voice/TTS | Real audio, lock-screen controls, interruptions, background execution, offline entitlement, position sync | Is the capability real and supportable, and does it materially alter the stack or scope? |

Failure of a secondary capability changes that feature’s release classification unless the feature was separately accepted as essential. It does not lower a core reader hard gate.

## 7. Recommended architecture experiment

### 7.1 Shared test fixture

Create one fixture with:

- The same chapter content and structural edge cases.
- The same annotation identifiers, colors, and sync payloads.
- The same offline and conflict scenarios.
- The same iPhone models, iOS versions, accessibility settings, and network conditions for the initial iOS gate.
- The same observer checklist and defect severity rules.

The initial experiment establishes an **iOS architecture result only**. If the selected Android position is a same-window release, mirror the accepted fixture on representative physical Android devices—including TalkBack, offline/reconnect, storage pressure, pagination, text selection, and annotation sync—before the architecture is accepted for both platforms.

After the reader hard gate, run only the secondary capability proofs needed for the proposed release:

- A quote-capture fixture with representative print layouts, lighting, angles, languages, corrections, permission denial, and offline recovery.
- A minimal widget/shortcut fixture if either extension is proposed for the release.
- A voice/background-audio fixture only after the existing service produces verified, rights-cleared audio through a stable contract.

These secondary fixtures inform feature inclusion and architecture cost; they do not replace the shared reader fixture.

### 7.2 Time-boxed comparison

**Recommended:** Build two disposable vertical slices, not two application foundations:

- **SwiftUI slice:** establishes the attainable native iOS quality baseline.
- **Expo/React Native slice:** establishes whether the cross-platform option reaches that baseline without fragile or disproportionate work.

The product owner's Apple experience and AI-assisted development can make the SwiftUI baseline inexpensive enough to be informative. Neither slice should accumulate production navigation, generalized design systems, or broad feature work before the gate.

**Indicative time box:** 5–10 engineering days total, potentially shorter if work is parallel. This is a planning range, not a commitment.

### 7.3 Conditional hybrid-boundary gate

If the Expo slice fails one or more reader hard gates but the React Native shell remains strategically attractive, build a third, narrowly scoped boundary spike before selecting the hybrid architecture.

That spike must embed the native Swift reader inside the React Native host and prove:

- A versioned reader interface for content load, position, selection, annotations, settings, and errors.
- Event ordering and lifecycle behavior across mount, background, resume, teardown, and upgrade.
- Clear ownership of files, database records, caches, and synchronization queues.
- VoiceOver focus and announcements across the React Native/native boundary.
- Structured diagnostics and reproducible debugging on both sides of the bridge.
- No silent loss or duplication during restart, reconnect, account switch, or bridge failure.

The hybrid option remains **unproven and unavailable for production selection** until this boundary gate passes. If same-window Android remains the target, an equivalent Android reader boundary and fixture must also pass before hybrid is accepted as the dual-platform architecture.

The hybrid gate adds work beyond the 5–10 day initial iOS comparison; estimate it after the first two slices reveal the actual boundary required.

### 7.4 Decision outcomes

| Evidence | Decision |
|---|---|
| Expo passes every iOS hard gate and is close to the SwiftUI baseline | Accept Expo/React Native for iOS; require the mirrored Android gate before claiming a dual-platform result or committing a same-window Android release. |
| Expo shell is sound, but reader gates require native control | Run the conditional hybrid-boundary gate; choose hybrid only if that gate passes on every platform included in the committed release window. |
| SwiftUI is materially better and iOS-first is commercially accepted | Choose SwiftUI for iOS; explicitly replan Android and total lifecycle cost without treating the iOS result as Android evidence. |
| Neither prototype demonstrates dependable reader value | Pause native investment; strengthen the PWA and reassess the business case. |

No production scaffold should be treated as committed architecture until the decision record is accepted for the specific platform or platforms supported by its evidence.

## 8. Revised delivery sequence

The implementation scope currently presents Phase 0 followed by foundation and reader work. This strategy changes that sequence by running the architecture experiment during Phase 0.

| Phase | Indicative timing | Primary owner | Work | Exit gate |
|---|---:|---|---|---|
| S0. Access and decision setup | 1–2 days | Product + Apple account owner + Engineering | Verify signing/app ownership; define fixture; decide OQ-1 direction; open OQ-6/OQ-7/OQ-10 decisions; confirm Android-account plan | Prototype can be signed; acceptance test and owners are recorded |
| S1A. Reader architecture experiment | 5–10 engineering days for initial iOS comparison; conditional gates additional | iOS/React Native engineering + Accessibility | Build SwiftUI and Expo slices; run the hybrid-boundary gate if needed; mirror on Android if same-window Android is proposed; collect scorecard evidence | Platform-specific architecture decision record accepted |
| S1B. Backend Phase 0 | 2–4 weeks, parallel | Backend + Security | API v1, OpenAPI subset, token design, storage, sync contract, monitoring, and contract tests | Mobile-safe contracts approved |
| S1C. Optional differentiator proofs | Time-box after reader gate | Mobile + Product + Privacy/Accessibility | Prove quote capture; assess widget/Shortcuts; verify voice only if real audio is available | Each idea is classified P0, v1.1, v2, or rejected |
| S2. Production foundation | 1–2 weeks after stack gate | Mobile + Backend | Selected project scaffold, CI, environments, minimal navigation, secure auth, telemetry, and local data boundary | Signed internal build with real auth and API contract |
| S3. Reader-first internal beta | 3–4 weeks | Mobile + Backend + QA | Four must-have jobs; quote capture only if its gate passes; privacy controls; no native DM/author/publisher scope | Internal TestFlight exit criteria met |
| S4. Controlled external beta | 2–3 weeks minimum | Product + QA + Privacy + Trust/Safety | Approved engagement subset, external testers, Beta App Review readiness, support and incident operations | External-beta evidence and public-release decision |
| S5. Public-release hardening | Schedule after evidence | Cross-functional | Store metadata, compliance evidence, full device matrix, rollout/rollback, final defects | Implementation scope §17 definition of done |

S1A and S1B begin together. S2 cannot begin until both the architecture gate and relevant backend contracts are accepted.

### 8.1 Feature dependency map

| Feature or release slice | Required first | Consequence if unresolved |
|---|---|---|
| Reading and offline | `/api/v1`, native token contract, content/download entitlement, sync semantics | Prototype may use controlled fixtures; production implementation remains blocked |
| Progress, bookmarks, and annotations | Stable identifiers, idempotent writes, conflict/version rules, account cleanup | No production beta because silent loss or cross-account exposure is unacceptable |
| Native push and inbox | Device-installation records, APNs credentials, preferences, deep-link authorization | Use in-app/web notifications until ready |
| Quote capture | Verified quote destination/API, OCR/correction proof, camera/privacy rules, offline draft sync | Move to v1.1 |
| Photo Story Book capture | Persistent asset storage, authorized upload pipeline, safe metadata/retention/deletion | Remains v1.1 and blocked |
| Direct-message reply | Reporting, blocking, moderation tooling, abuse controls, incident owner | Notification and web deep link only |
| Widget | Stable continuity snapshot, shared-data boundary, lock-screen privacy, account cleanup | Defer extension without affecting core v1 |
| Shortcuts/Siri | Stable session/deep-link contract, App Intent ownership, privacy review | Defer system action without affecting core v1 |
| Voice/TTS | Verified audio generation, rights, persistent delivery, background playback, position sync, entitlement | Remains v2; do not use it to justify the initial stack |
| Author/publisher native tools | OQ-7 decision plus a specific phone-advantage case | Web/deep-link only for the first public release |

## 9. Open-decision order

The eleven open questions in the implementation scope remain the authoritative list. Their sequence changes as follows:

| Order | Decision | Required before |
|---:|---|---|
| 1 | **OQ-1 — Native authentication providers and account linking** | Any production auth code or beta account creation |
| 2 | **OQ-6 — Download entitlement, offline grace, and storage cap** | Offline schema and production reader persistence |
| 3 | **OQ-7 — Author/publisher and engagement scope** | Production backlog and external-beta feature set |
| 4 | **OQ-9 — Apple/Google ownership and release access** | Signed organization-owned builds; Apple portion is only partially resolved |
| 5 | **OQ-10 — Moderation and incident ownership** | External users, DMs, forums, or UGC interaction |
| 6 | OQ-2/OQ-3 — Repository, OS, device, and tablet boundaries | Production scaffold and test matrix |
| 7 | OQ-4/OQ-5/OQ-8/OQ-11 — IAP, analytics, push, markets, and KPIs | Their dependent production features and external beta |

The reader architecture experiment may use controlled internal identities and a constrained prototype service, but it must not create a throwaway authentication pattern that later needs account migration.

## 10. TestFlight strategy

### 10.1 Development and direct-device testing

Use simulator and signed physical-device builds for rapid debugging before every TestFlight upload. TestFlight should validate distribution, installation, upgrade, telemetry, and real-device behavior; it should not replace the fastest development loop.

### 10.2 Internal TestFlight

**Purpose:** Architecture validation and controlled team QA.

Entry criteria:

- Company ownership and signing responsibilities are verified.
- The build contains no production secrets.
- Test data and account use are explicitly controlled.
- Crash collection and support ownership are active.
- Prototype limitations are documented for testers.

Internal TestFlight can precede full public-launch compliance, but privacy, security, and data-handling duties still apply to any real accounts or content.

### 10.3 External TestFlight

**Purpose:** Validate usability, reliability, retention signals, and support operations with people outside the App Store Connect team.

Before external testing:

- Check current Beta App Review and App Store Connect requirements directly.
- Complete OQ-1 and required account-linking behavior.
- Provide account deletion/access routes appropriate to collected data.
- Complete OQ-6 for any downloadable controlled content.
- Complete OQ-10 before enabling messaging or other interactive UGC.
- Provide accurate privacy disclosures for included SDKs and data flows.
- Establish reporting, blocking, support, and incident response for enabled social features.

### 10.4 Public App Store distribution

Public distribution remains governed by the implementation scope’s store, security, privacy, accessibility, and definition-of-done requirements. TestFlight success is necessary evidence, not approval by proxy.

## 11. TestFlight exit criteria

Internal TestFlight is complete when:

1. The architecture scorecard and accepted decision record identify Expo, hybrid, SwiftUI, or pause.
2. The selected architecture has a signed upgradeable build using the approved API/auth contract.
3. Reader hard gates pass on the agreed physical-device and accessibility matrix.
4. Offline, restart, reconnect, logout, account-switch, and conflict tests show no silent data loss.
5. Crash/performance evidence is sufficient to start controlled external testing.
6. OQ-1, OQ-6, OQ-7, and the Apple portion of OQ-9 are decided.
7. OQ-10 is decided if any external or interactive UGC testing is planned.
8. A dated decision explicitly chooses external beta, public hardening, another internal iteration, or pause.

The team should set the target decision date when S0 starts. Build-expiration or re-upload mechanics must not become the project schedule.

External TestFlight is complete when:

- The agreed beta cohort and duration are reached.
- Critical usability and reliability findings are resolved or accepted.
- Support, moderation, privacy, and incident processes have operated successfully.
- Public-release KPIs and rollout thresholds are decided.
- The implementation scope §17 release checklist is either complete or has an owned closure plan.

## 12. Android strategy

iOS-first is recommended because Apple access and owner expertise enable faster evidence. It does not automatically remove Android from the product strategy.

Before choosing the production stack, decide one of these Android positions:

| Position | Consequence |
|---|---|
| Same-window iOS and Android release | Strongly favors Expo or a hybrid shell; Google Play account setup starts during S0 |
| iOS first, Android within a defined later window | SwiftUI remains viable, but Kotlin scope, staffing, contract parity, and date must be budgeted now |
| iOS-only until commercial evidence | SwiftUI becomes more attractive; Android is explicitly deferred with a review trigger |
| Android not strategically justified | Update the implementation scope and roadmap rather than leaving Android marked Decided |

If Android remains in scope, begin Google Play Console legal-entity and identity verification during S0 even if Android feature work starts later.

An iPhone/TestFlight experiment cannot approve an Android production architecture. For same-window delivery, the mirrored physical-Android gate is required before the architecture decision is final. For a defined later Android window, the iOS gate may authorize iOS production while Android remains a separately gated commitment.

## 13. Ownership and decision records

| Area | Accountable owner | Required evidence |
|---|---|---|
| Native business case | Product owner | Distribution/credibility hypothesis and reader-value target |
| Apple assets and signing | Apple Account Holder/operations owner | Organization, roles, recovery, identifiers, and release access |
| Architecture gate | Engineering lead + product owner | Completed scorecard, defects, lifecycle estimate, accepted record |
| Reader quality | Product/design + accessibility + QA | Physical-device observations and hard-gate results |
| API/auth/storage | Backend + security | Approved contracts, threat model, and test evidence |
| Offline entitlement | Product + legal/commercial | OQ-6 decision |
| Native scope | Product owner | OQ-7 decision and explicit deferrals |
| Moderation | Trust/Safety + operations | OQ-10 owner, policy, response process, and tooling |
| External beta/public release | Product + privacy/legal + release owner | Current store requirements and implementation scope gates |
| Android path | Product + engineering | Selected position, account ownership, staffing, and review date |

Every architecture or scope decision should use the decision-record template in the implementation scope Appendix A.

## 14. Principal risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Dashboard-first prototype falsely validates the stack | Production reader failure after sunk cost | Prototype the real reader hard parts before scaffolding broad UI |
| Swift is selected because it is familiar, without Android cost | Delayed or duplicated Android product | Require explicit Android position and lifecycle estimate at the gate |
| Expo is selected for code sharing despite reader defects | Weak core product and accessibility | Hard gates cannot be offset by schedule or weighted score |
| Hybrid is assumed to be “best of both” without integration cost | Complex boundary and specialist dependency | Prototype the native boundary and define ownership before commitment |
| Internal TestFlight becomes indefinite | Continuous beta without launch or validated learning | Dated gate, exit criteria, and explicit go/iterate/pause decision |
| Prototype auth becomes production auth | Account-linking migration and security debt | Resolve OQ-1 before real beta identities |
| DMs/UGC enter beta before moderation | Safety, legal, and review exposure | Keep excluded internally or complete OQ-10 and required controls |
| Apple access is personal rather than company-resilient | Signing/release continuity risk | Verify legal entity, roles, recovery, and organizational control |
| Android is silently abandoned | Roadmap contradiction and later rewrite | Record Android position during S0 |
| Roadmap valuation claims drive scope | Overspend without demand evidence | Use prototype, acquisition, and partner evidence for investment gates |

## 15. Immediate next actions

1. **Accept or amend this strategy** and name the product and architecture decision owners.
2. **Verify Apple organizational control** and record the partially resolved OQ-9 details without exposing credentials.
3. **Choose the Android position** and, if retained, begin Google Play Console verification.
4. **Resolve OQ-1 direction** before production auth or real beta accounts.
5. **Prepare the shared reader fixture and scorecard** with one representative chapter and annotation edge cases.
6. **Time-box SwiftUI and Expo vertical slices** against the same acceptance test.
7. **Start Phase 0 backend readiness in parallel**, because it is required for every architecture outcome.
8. **Decide OQ-6 and OQ-7** using the four-job v1 boundary, quote-capture gate, and explicit web-only list.
9. **Prototype quote capture only after the reader gate** and classify it P0 or v1.1 from physical-device evidence.
10. **Verify current voice/TTS end to end** before giving it mobile priority; keep it v2 if real audio, rights, storage, background playback, and position sync are not proven.
11. **Estimate widget and Shortcuts/Siri extension work** against the selected architecture after continuity contracts stabilize.
12. **Keep native direct-message reply disabled** until OQ-10 and its reporting/blocking/incident dependencies are decided.
13. **Record the architecture gate outcome** and only then begin the selected production scaffold.
14. **Set a dated internal-TestFlight exit decision** and external-beta entry checklist.

## 16. Reconciliation with older documents

### 16.1 Statements that remain authoritative

From the mobile implementation scope:

- Reader-first native v1 and explicit feature deferrals.
- Versioned API and native token authentication prerequisites.
- Persistent storage, background processing, offline synchronization, and entitlement requirements.
- Security, privacy, accessibility, moderation, and store-readiness obligations.
- The distinction between a 6–10 week post-prerequisite build and a broader 10–16 week planning range.
- Definitions of ready and done, except that the architecture prototype may begin before the full production definition of ready.

From `UP_NEXT.md`:

- API versioning and pre-launch trust/compliance work remain prerequisite priorities.
- Native mobile remains a strategic option rather than a replacement for the web platform.

From `ESTIMATE.md` and `PLATFORM_SCOPE.md`:

- The platform has substantial reusable backend and TypeScript domain investment.
- Valuation and growth figures remain directional context and must not be treated as verified mobile ROI.

### 16.2 Sequence recommendations changed by this strategy

1. Internal TestFlight reader validation moves before the production foundation.
2. The reader architecture experiment runs concurrently with backend Phase 0.
3. Expo changes from the default production recommendation to a candidate at an evidence gate.
4. SwiftUI becomes an explicit candidate because Apple access and owner expertise lower the cost of establishing a native quality baseline.
5. The hybrid native-reader path becomes a first-class outcome rather than a brief escape hatch.
6. OQ-9 becomes partially resolved for Apple access, while ownership verification and Google Play remain open.
7. The phone-advantage filter replaces route parity as the native inclusion rule.
8. Public v1 narrows to reading/offline, notifications, account, and compact continuity.
9. Quote capture becomes the leading evidence-gated native differentiator.
10. Direct-message reply, broad gamification, and role-specific author/publisher tools move out of the recommended first public release.
11. Photo Story Book capture becomes a v1.1 candidate gated on persistent asset storage.
12. Voice/TTS remains v2 unless an end-to-end capability gate justifies a deliberate P0 scope trade.
13. Widgets and Shortcuts/Siri are assessed as real native-extension work after core contracts stabilize.

### 16.3 Amendments to make after strategy acceptance

Do not silently change the older planning documents. After the relevant decisions are accepted:

- Update the mobile implementation scope §3.2 with the architecture decision record.
- Update §13 with the confirmed TestFlight and account-ownership sequence.
- Update §14.2 so the architecture experiment and backend Phase 0 are visibly parallel.
- Update §15 OQ-9 with the verified Apple status and Android account decision.
- Update §16 to distinguish permission to begin the architecture experiment from readiness for production feature development.
- Update §4 so the accepted first-public-release boundary reflects the four must-have jobs, quote-capture decision, direct-message deferral, reduced gamification, and OQ-7 outcome.
- Update §5 navigation after the accepted scope so it does not imply broad community, author, or publisher parity.
- Update §§7–8 and §10 with the approved quote, push, offline-draft, and capture contracts.
- Add Photo Story Book capture to the v1.1 plan only after persistent asset storage is complete.
- Add voice/background audio only after its validation record proves a production-capable service and accepted rights model.
- Record widget and Shortcuts/Siri extension requirements in the selected stack plan.
- Update `UP_NEXT.md` §5.6 so “React Native” is no longer presented as decided before the gate.
- Update estimates only after scope, stack, staffing, and Android timing are decided.

## 17. Strategy acceptance checklist

This strategy is accepted when the accountable owner records:

- [ ] Native is being pursued for stated distribution, credibility, and/or reader-quality hypotheses.
- [ ] Internal TestFlight is the first iOS evidence channel.
- [ ] Expo, SwiftUI, and hybrid remain candidates until the reader gate.
- [ ] The prototype acceptance test and time box are approved.
- [ ] The phone-advantage filter is accepted as the native scope rule.
- [ ] The four-job first-public-release boundary is accepted or amended through OQ-7.
- [ ] Quote capture is classified as evidence-gated P0 or v1.1.
- [ ] Photo capture, direct-message reply, broad gamification, and role-specific tools are deferred as stated or traded explicitly.
- [ ] Voice/TTS remains v2 unless its end-to-end validation gate passes.
- [ ] Widget and Shortcuts/Siri work is estimated as native extension work, not assumed free.
- [ ] Backend Phase 0 proceeds in parallel and remains stack-independent.
- [ ] The Apple ownership verification owner is named.
- [ ] The Android position and review date are recorded.
- [ ] OQ-1, OQ-6, OQ-7, OQ-9, and OQ-10 owners are named.
- [ ] Internal-TestFlight exit criteria and target decision date are recorded.
- [ ] The older documents will be amended only after accepted decisions.

---

## Strategy conclusion

Existing Apple Developer and App Store Connect access changes BookBridge’s **sequence**, not yet its **architecture**.

The correct next move is to exploit that access for early physical-iPhone evidence while avoiding premature commitment. A real reader prototype should establish whether Expo is sufficient, a native reader boundary is necessary, or SwiftUI quality justifies an iOS-first native product and a separately funded Android path.

This approach gets BookBridge onto TestFlight earlier, tests the product’s hardest technical claim first, and preserves the backend, compliance, and cross-platform decisions that still determine whether the application can progress from an internal build to a durable public product.