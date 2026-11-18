# Contribution books: read-only audit

## Scope and confidence

Audited checkout: `main`, commit `6d579654`. This document is the only intended working-tree change. No application changes, database writes, account creation, emails, paid AI calls, restarts, or branch changes were performed.

**This is a code audit, not a completed production or browser audit.** Production schema/count queries failed twice with `couldn't get nix env context canceled`. Consequently, every current production usage count below is **unverified**, not zero. Historical counts are deliberately not substituted. No personal content, names, email addresses, or memories were retrieved.

“Implemented” below means a concrete code path exists; it does not certify successful production operation. Declared tables are not proof that the live database contains them. A read-only audit cannot complete submission, approval, notification delivery, or invitation acceptance journeys without writes.

## Executive conclusion

There is no complete, safe, general-purpose “invite relatives to contribute memories to my manuscript” workflow today. There are several separate systems:

* Family Book quote additions have real persistence, server-derived attribution and conflict detection.
* Quote-book collaborators, photo-book collaborators, and chapter invitations are separate mechanisms, with incompatible access rules and incomplete journeys.
* Co-reading is reading together, not contributing manuscript content.
* Chapter collaboration screens call missing server endpoints.
* Legacy live editing is intentionally Coming soon.
* Several photo/quote endpoints appear to lack object-level authorization. Resolve these before expanding or advertising private contribution books.

Do not use the platform-wide Family Book as a private family memoir: access is based on founding membership, not kinship or invitation to one family.

## 1. Inventory

For every row, live production counts remain blocked by the environment failure.

| Feature / status | Pages, routes and source | Declared storage | Server access and limitations |
|---|---|---|---|
| Family Book / partly working contribution foundation | `/collaborative-quote-book`, `/collaborative-quotes`; `client/src/pages/collaborative-quote-book.tsx`; `server/routes.ts:5624`, `:7441`, `:21666`; PUT `/api/photo-stories/:id`, POST `/api/quick-quotes` | Quotes embedded in `photo_stories.story_data`; `quote_comments`, `quote_reactions`; export repository | `server/security/content-authorization.ts`: stable Family Book ID, any founding/lifetime flag; denied reads 404, writes 403. Non-owner PUT is append-only, attribution stamped from session user; compare-and-update rejects stale saves with 409. This is not owner-moderated submission. |
| Ordinary collaborative quote books / partial and inconsistent | Same quote-book UI; POST `/api/quote-books/:bookId/collaborators`, quote edit/approve, share/export; `routes.ts:6963–7440` | Collaborators and quotes embedded in `photo_stories.story_data` | Owner/editor can add an existing account by email. Detail GET admits listed collaborators, but whole-story PUT rejects non-owner ordinary collaborators, and quick-quote targeting accepts owner or Family Book membership—not ordinary collaborator status. Edit/approve handlers compare numeric quote IDs, whereas Family append can create UUID IDs. |
| Book collaboration / broken journey | `/book-collaborate/:bookId`; `book-collaboration.tsx:151–264` requests `/api/books/:id/collaboration-settings`, `/chapter-invitations`, `/collaboration-analytics`, `/recent-activity` | `chapter_invitations`, `book_collaboration_settings`; `schema.ts:867–918`; storage invitation methods around `storage.ts:3755` | Invitation/settings handlers were not found registered in server source. Token generation and acceptance storage helpers alone do not expose a usable invitation. General book reads still require owner/admin or permitted published visibility; invitation membership is not included in `canReadBook`. |
| Chapter assignment / partial UI, missing integration | `/chapter-collaborate/:chapterId`; `chapter-collaboration.tsx` calls colors/history/assign/start-editing/end-editing/lock/unlock/collaborators | `chapters` assignment/editing fields, `chapter_collaboration_history` | Corresponding chapter endpoints were not found in route search. Ordinary chapter edits remain owner-controlled. A declared assigned author does not establish working contributor access. |
| Collaboration hub / navigation, not contribution intake | `/collaboration-hub`, `/collaboration`; `collaboration-hub.tsx`; founding stats, author books, sessions queries | Existing books/session data | Combines other features; no independent invitation, consent, submission, review or merge process. Live editing link explicitly says Coming soon. `/book-collaboration` actually renders collaboration analytics, not the book invitation screen (`App.tsx:461`). |
| Photo collaboration / partial, authorization concerns | `/collaborative-journals` → `photo-collaboration.tsx`; `/photo-books`; `routes.ts:5272–5358`, `:7674–7750` | `photo_books`, `photo_book_collaborators`, `photo_book_invitations`, `photos`, `photo_comments` | Logged-in endpoints exist, but first registered invite/role/photo-list/photo-add/comment/approval handlers do not check book ownership or membership. Storage methods operate on supplied IDs. Photo collaboration screen instead loads photo stories; collaborator lookup has no matching dedicated handler, and “Start New Collaboration” button has no click action. |
| Co-reading / implemented reading feature, not memoir intake | `/co-reading` and session page; `/api/co-reading/sessions`, join/leave/position/participants/messages; `routes.ts:26879+` | `co_reading_sessions`, `co_reading_participants`, `co_reading_messages` (`schema.ts:6719+`) | Requires sign-in, supports invite code and direct session-ID join; end-session is host-only. Session creation/get/join handlers do not themselves check underlying private-book permission. No guest path or chapter submission/review. Must not treat co-reading membership as manuscript authorization. |
| Comments, reactions, reader notes / partial foundation | Quote comments/reactions; photo comments; `/api/annotations`; reader UI; `routes.ts:3592+`, `:5907+`, `:7077+` | `quote_comments`, `quote_reactions`, `photo_comments`, `book_annotations`, `emoji_reactions` | Annotation updates/deletes use session user. Family quote access has central founding gate. Ordinary quote-comment handlers check login but not story membership. Some reaction reads are public. Comments/reactions refer to quote array indexes, which can shift after deletion/reordering. No accept-as-manuscript mechanism. |
| Legacy live document collaboration / Coming soon | `/real-time-collaboration`; `client/src/lib/feature-availability.ts`; residual routes `/api/collaboration/sessions/:id`, chat, save-version; `server/realtime-collaboration-service.ts` | `collaboration_sessions`; legacy `collaborative_documents`, `document_collaborators`, `document_comments`, operations/version-related structures | UI availability gate disables feature; residual authenticated endpoints/code remain. Prior missing-table/protocol concerns cannot be freshly checked in production here. Keep disabled; a WebSocket connection is not proof of a functioning collaborative editor. |
| Rewards / collaboration analytics / not contribution storage | Collaboration analytics/rewards/leaderboard/session pages; `/api/collaboration/contribute`, stats/leaderboard/team-stats (`routes.ts:4721+`) | `collaboration_contributions`, milestones, leaderboards, rewards | “Contribute” records reward activity, not a reviewed memory. Handler reads session user but forwards body unchanged to storage. Stats can select another supplied user ID. Team statistics contain derived growth and generic “Team Leader”, not measured growth or identified contributor. Do not advertise these as memoir evidence or verified collaboration activity. |
| Other adjacent features | Photo-story sharing/gallery, public book reviews, club discussions, family dashboard/tutor, organization author invitations | `published_photo_stories`, book reviews, club tables, `family_invitations`, `author_invitations` | These are distinct publishing, discussion, household or organization-membership features—not authorization to add a memory to an owner's book. Organization email invitation support must not be confused with implemented chapter invitations. Full independent audits of those adjacent subsystems were not completed. |

### Production count checklist (blocked, not completed)

When read-only SQL works, first confirm actual columns/tables, then aggregate:

* Books with collaboration settings; invitations by status; assigned chapters/history counts.
* Photo stories by template; number of embedded quotes and collaborators (JSON lengths only).
* Photo books, collaborator memberships, invitations by status, photos by approval status, comments.
* Quote comments/reactions, public/private annotations.
* Co-reading sessions/participants/messages and legacy collaboration records.
* Distinct contributors and distinct affected books, not their identities or content.

No runtime usage classification can be inferred from empty UI defaults or declared schema.

## 2. Contributor journey

### Invitation and first visit

* **Ordinary quote book:** owner/editor supplies email. Server looks up existing accounts, returns 404 for unknown email, immediately appends collaborator metadata. It does not send email, create an expiring acceptance token, or record acceptance (`routes.ts:7210–7268`). Submitted invitation message is unused.
* **Photo book:** invitation row with seven-day expiration is inserted. The inspected route does not send mail, and no complete token/acceptance journey was found. An expiry column is not an enforced guest capability.
* **Chapter:** UI and token/status storage exist; matching registered invitation endpoints were not found.
* **Share link:** quote sharing generates a token/QR URL but persistence is commented out (`routes.ts:7269`). Shared page then fetches `/api/photo-stories/:id`, expecting a story ID. This is not a working invitation-by-link system.
* **Guest:** no simple account-free contribution path found. An older relative currently faces sign-up/sign-in plus disjoint screens; mobile guest usability is untested.

### Submission

Family quotes support text, author/source, theme, reflection and added timestamp/user. Photo schema supports caption/description, date, place, people, metadata and contributor, but these fields are not one cohesive memory form. Dates use timestamps, not a dedicated uncertain historical-date model. No unified event, “how I know this”, source-person, consent or voice-note contribution record exists.

Family non-owner append preserves previous entries and rejects stale JSON; ordinary JSON edit paths do not provide the same comprehensive version history. Whole-story owner editing and numeric/UUID quote-ID differences make reusing the existing quote handlers risky.

### Owner review

Quote approve and photo approve/reject endpoints exist, but they do not form an enforced pending-review pipeline:

* Family additions enter the quote array immediately.
* Photo schema defaults approval to `approved`; inspected add handler does not enforce `requireApproval`.
* Pending-photo route passes a string ID to storage, where strings mean user ID—potentially returning the wrong/empty queue.
* Ordinary quote edit/approve exists but uses numeric ID matching.
* No complete request-changes/follow-up state, accepted-contribution-to-chapter merge, or immutable original/source link was found.

### Credit and later visibility

Family append stamps contributor identity and added time server-side. Ordinary quote JSON contains contributor/edit/approval metadata, but this is not immutable provenance. Photos use contributor ID. Access after invitation differs across GET/PUT/quick-quote paths. No per-contribution anonymous-public-credit setting or contributor dashboard with withdrawal tracking was found.

### Notifications and email

`server/email-service.ts` has real Nodemailer transport support including Gmail and organization/referral invitation methods. That does **not** prove chapter/photo contribution invitation mail is wired or currently deliverable.

Inspected quote invitation and photo invitation routes do not call it. Family PUT's “notify” section only tracks comments/no-op; non-owner append returns before it. Quick quotes broadcast to book/Family channels and update streaks, rather than sending a contribution email. `realtime-manager.ts:186–230` checks channel access, including founding status for Family Book. No complete notify-at-submit/review/reject/follow-up chain was found. No emails were sent or delivery logs accessed.

## 3. Memoir-specific safety

* **Provenance — partial:** free-text author/source and contributor/time exist; controlled eyewitness/reported/family-story/document categories, source-person linkage and confidence are missing.
* **Conflicting accounts — partial:** separate quotes/photos can coexist, but no shared event identity, “alternative account” relation, or side-by-side comparison. Do not overwrite one person's account when an owner edits another.
* **Consent — missing as a contribution workflow:** no versioned permission-to-use agreement, publication scope consent, attribution/anonymous preference, withdrawal lifecycle, or living-third-party review. Ordinary delete is not consent management.
* **Privacy — partial, with serious gaps:** books have private/public/organization rules; Family Book is founding-only, not family-only. Quote-story detail checks owner/collaborator. Photo endpoints and ordinary quote-comment/export-adjacent paths need a comprehensive object-permission review before promising family privacy. Known photo-list/collaborator-list handlers may disclose content or account details to unrelated signed-in users. No exploit attempted.
* **Search/Discover/exports — not certified leak-free:** the general book read guard protects private books, but that does not cover every photo/quote alias or public annotation/reaction feed. No unified contribution visibility filter governs all surfaces. Submitted/unapproved data must never enter public exports/search by accident.
* **Preservation — partial:** quote export produces PDF/JSON for the owner. JSON maps `createdAt` while append commonly records `addedAt`, and assumes `contributor.name`; attribution/dates can be missing or error for differing shapes. Other requested formats return ready/download metadata without generating the file. This is not a lossless all-contributions archive.
* **Recovery — missing in the feature:** photo child records use cascading deletion; quote deletion rewrites embedded JSON. No contribution revision bin or reversible withdrawal workflow found. Platform/database recovery may exist independently but was not verified; do not promise item-level undelete.
* **Moderation — partial:** authentication, Family append protections and some editor/owner roles exist. Approval flags do not enforce a safe default pending queue. No complete abuse/rate-limit/content-validation/attachment-scanning/appeal workflow established by this audit.

## 4. Gap matrix and wider possibilities

Effort = rough engineering days including focused automated tests, not commitments. Estimates overlap; do not sum all rows mechanically.

| Capability | Exists | Partial | Missing | Evidence / building block | Main risk | Effort |
|---|:---:|:---:|:---:|---|---|---|
| Existing-user quote invitation | | X | | routes:7210; photo-story JSON | Inconsistent contribution permissions | 1–2 |
| New-user/guest expiring links | | | X | Chapter token helpers; photo expiry fields | Bearer-link disclosure, abuse, revocation | 3–5 |
| Simple mobile intake | | | X | Existing forms only | Older relatives lose drafts | 2–3 |
| Text submission | | X | | Family append/quick quotes | Not a private reviewed memory | 1–2 |
| Photo + caption/date/place/people | | X | | photos schema; existing private upload service | Access control, EXIF location, file limits | 3–5 |
| Voice-note contribution | | | X | Existing media infrastructure; browser recording would be new intake | Permissions, codec/browser support, privacy | 3–5 |
| Optional cost-capped transcription | | | X | Provider infrastructure, not a completed voice-note path | Cost, explicit consent, third-party disclosure | 2–4 later |
| Provenance tags and source person | | X | | Free-text source/contributor | Hearsay presented as fact | 1–2 |
| Owner accept/edit/reject | | X | | Quote approval/photo flags | Approval bypass, overwriting original | 3–4 |
| Follow-up questions | | X | | Comment tables | Thread access and delivery | 2–3 |
| Accepted contribution → chapter draft | | | X | Chapters/editor | Loss of attribution, unsafe automatic publication | 3–5 |
| Immutable original + edit history | | | X | Legacy chapter history is not contribution history | Disputes, accidental loss | 2–4 |
| Credit and anonymity choice | | X | | Contributor metadata | Identity leaking in export/API | 1–2 |
| Consent and withdrawal | | | X | No complete consent lifecycle | Rights and third-party privacy | 3–5 plus policy decisions |
| Family-only book access | | X | | Book visibility + separate membership systems | Confusing platform founding access with family access | 2–4 |
| Notifications per stage | | X | | Notifications, real mail service | Missing/duplicate mail, exposing memory text | 2–3 |
| Lossless attributed export | | X | | Existing PDF/JSON serializers | Missing timestamps, phantom exports | 2–3 |
| Backup/recovery assurance | | X | | Platform capabilities separate from app | Unverified retention/recovery | 1–2 assessment |
| Moderation + abuse controls | | X | | Auth and some approval fields | Public/paid/storage abuse | 2–4 |
| Targeted memory prompts | | | X | Invitation/mail infrastructure | Unwanted messages; recipient consent | 2–3 manual first |
| Family timeline | | | X | Photo dates/location | Approximate dates, timezones, sensitive places | 3–5 |
| Event view / conflicting accounts | | | X | Multiple independent entries | Flattening disagreement into one “truth” | 3–5 |
| Co-reading | X | | | co-reading routes/tables | Not an intake substitute; private-book checks need review | Keep separate |
| Simultaneous manuscript editing | | | X | Disabled legacy code | Missing integration/protocol guarantees | Separate project; do not revive for MVP |

## 5. Recommended smallest useful release

**First prerequisite:** close photo/quote object-authorization gaps, inventory the actual production tables/counts, and choose one contribution model rather than wiring together the incompatible legacy systems.

Then offer **one private book contribution inbox**:

1. Owner creates a scoped, expiring, revocable link and shares it manually. No automatic email or paid AI dependency.
2. Mobile contributor provides text and optional photo, approximate event date/place, source category and source person, chosen credit, and explicit use permission.
3. Guest can submit but cannot browse the manuscript or other submissions. Add request limits, attachment limits/private storage, and a secure receipt for corrections/withdrawal requests. Do not expose raw tokens in logs.
4. Everything enters pending review. Owner accepts, rejects, or asks for clarification; original remains preserved with revisions.
5. Only accepted entries can be inserted into a draft chapter, with stable source IDs and attribution retained. Publication is separate.
6. Owner exports all originals, revisions, credit, timestamps, consent state and attachments; normal public book exports include only explicitly selected approved content.

Approximate total: **12–18 engineering days** for this safe first release, subject to the blocked production inventory and authorization findings. A text-only, signed-in-contributor version could be smaller (about 6–9 days), but would not meet the low-friction guest-relative goal.

Next: event grouping/conflicting accounts → date-aware timeline → manual memory prompts/follow-up notifications → browser voice notes → optional explicit, capped transcription. Do not add AI rewriting until attribution and source preservation are reliable.

## 6. Keep disabled / remove misleading claims

* Keep legacy live document editing Coming soon; co-reading stays separate.
* Hide or clearly label chapter-invitation/assignment screens until their API and permissions work.
* Replace phantom share/export success with honest unavailable states in a later implementation.
* Remove any implication that generic team labels/formula growth are measured contribution activity.
* Consolidate duplicate photo-book routes: earlier registrations shadow later handlers, so fixing only a later copy is ineffective.
* Do not promise arbitrary quote-book contributors can add memories while PUT/quick-quote rules reject them.

## 7. Remaining validation before a complete audit sign-off

1. Restore read-only production SQL access, then collect the aggregate checklist above and compare actual schema to declarations.
2. Verify deployed source matches the audited checkout; not checked in this run.
3. With separate authorization, run a development owner/contributor/unrelated-user journey with disposable records and mocked email/providers. Include anonymous, expired/revoked link, concurrency, denied reads/writes, approval bypass, export redaction, and cleanup.
4. Review all public photo/annotation/search/export aliases and WebSocket subscriptions before certifying confidentiality.

The audit is **complete as a documented code assessment, incomplete for current production usage and runtime verification**. No application fix is implied by this report.
