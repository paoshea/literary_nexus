# Book Instructions pre-merge review

**Historical findings:** KDP branch ownership below has since been resolved.
See `book-instructions-branch-isolation.md` for the separation, recreated tests,
base-header comparison and latest checks.

No merge or publish. Database catalog inspection is read-only; no schema
change or notification fix is included. Isolated browser-test records were
separately approved by the user.

## KDP recovery tests and branch ownership

No KDP/restart/recovery test files are tracked on `book-project-instructions`.
Searching the file trees of all available local branches, all-ref path
history, and test/spec file contents for the recovery functions also found no
such test files. Therefore no tests were moved and no
test-owning branch can be established from this checkout. An isolated task
environment not present in these refs may hold them; this report does not
claim that environment was inspected.

There IS recovery **implementation** on this branch:
`8c523654`, “Retry stuck distribution submission recovery on a schedule”,
changes only `server/distributionPartners.ts` and `server/index.ts`.
It contains no committed tests. It was left intact: authorization was to move
tests, not remove the recovery implementation or rewrite branch history.

## Exact notification schema mismatch

Development and production currently have identical notification columns,
constraints and indexes. Compared with `shared/schema.ts:620`:

| Field | Declared schema | Real table in both environments |
|---|---|---|
| `id` | varchar primary key; no default | integer primary key; `nextval('notifications_id_seq'::regclass)` |
| `content` | not declared | text NOT NULL; no default |
| `message` | text NOT NULL; no default | text NOT NULL DEFAULT `''::text` |
| `priority` | varchar DEFAULT `'normal'` | text, nullable, no default |

All other declared fields exist with matching types/nullability/defaults:
`user_id`, `type`, `title`, `data`, `is_read`, `action_url`, `scheduled_for`,
`metadata`, `organization_id`, `created_at`. Varchars are unbounded.
The earlier missing-field observation is historical: `message`, `data`,
`priority` and `scheduled_for` exist in BOTH databases at this inspection.

The PK and foreign keys to users/organizations match semantically (the PK
column type differs as above). Declared indexes `idx_notifications_user`,
`idx_notifications_type`, `idx_notifications_read`, and
`idx_notifications_scheduled` are absent. Actual indexes instead are
`idx_notifications_user_unread(user_id,is_read,created_at DESC)` and
`idx_notifications_type_priority(type,priority,created_at DESC)`, plus the PK.
These index differences affect query performance, not insert validity.
Notifications have no enum-backed columns.

### Failure mechanisms

1. Writers supplying UUID/`notif_…` IDs fail integer conversion (22P02).
2. Writers omitting IDs can use the sequence, but `content` is still required:
   schema-driven inserts omit it and fail NOT NULL (23502).
3. Direct writers passing a `content` property do not solve this: Drizzle's
   declared table does not contain that column, so it is not emitted.
4. `priority` text versus varchar is not itself a failing cast. Its absent
   default changes behavior to NULL where omitted.
5. Numeric-ID notification reads/counts and mark-all-read operations are not
   inherently broken by these differences. Single-item marking works for a
   numeric ID string; UUID/`notif_…` inputs fail integer comparison. Returned
   numeric IDs also violate the declared string model. Do not describe all
   notification GETs as missing-column failures.

### Affected production code paths

This inventory is from source call sites, not destructive production probes.
It covers all direct insert sites and all callers of the shared notification
creation entry points found under `server/`. A failed notification does not
necessarily fail its enclosing operation: several callers catch/log it.

| File | Affected functions or routes |
|---|---|
| `storage.ts:2867` | `createNotification` — common failing insert |
| `notification-service.ts` | `createNotification`; callers `notifyAchievementUnlock`, `notifyLevelUp`, `notifyMilestone`, `scheduleDailySummary`, `notifyFamilyBookContribution`, `notifyPlatformEvent`, `notifyNewUserSignup` |
| `distributionPartners.ts` | `notifyAuthorOfPublishResult` (publish/re-publish success, queued, failure), `notifyAdminsOfManualReview`, `cancelSubmission` |
| `distributionPartners.ts` restart path | `recoverInFlightSubmissions` → `resumeAmazonKdpSubmission` success/failure or `failOrphanedSubmission` → `notifyAuthorOfPublishResult`. Status recovery can finish while the caught notification failure leaves the author without an in-app notice. |
| `kdpCredentialReverifyWorker.ts` | `notifyAuthorNeedsReconnect` |
| `partnerPublishDigestWorker.ts` | `flushUserDigest`, `promotePartnerPublishDigestItem` |
| `routes.ts` | `checkAndCreateFoundingMemberNotification`; POST `/api/notifications/create-test`; `/api/admin/distribution/submissions/:id/complete`; `/api/admin/distribution/submissions/:id/fail`; `/api/realtime/notification`; `/api/test/notification`; `/api/test/family-book-notification`; `/api/test/signup-notification`; PATCH `/api/user/notification-settings` platform-event notification |
| `routes/notifications.ts` | POST `/api/notifications`; individual read marking with a nonnumeric ID |
| `routes/gamification-notifications.ts` | POST `/api/gamification/test-celebrations` |
| `replitAuth.ts` | signup notification call to `notifyNewUserSignup` |
| `realtime-manager.ts` | `sendRealTimeNotification` |
| `enhanced-notification-service.ts` | `createNotification`, `triggerNotification` |
| `simple-notification-service.ts` | `triggerNotification` |
| `tier-specific-notification-service.ts` | `triggerNotification` (all tier templates using this sink) |
| `cross-platform-achievement-notifications.ts` | `sendSocialRecognitionNotification`, `deliverInAppNotification`, `shareWithBookClub`, `shareWithWritingPartner` |
| `social-achievement-sharing-service.ts` | `shareAchievementWithPartners`, `createWritingGroupCelebration`, `addReactionToSharedAchievement`, `notifyBookClubMembers`, `notifyBookClubCelebration` |
| `social-gamification-service.ts` | `sendFriendRequest` |
| `writing-accountability-service.ts` | `createPartnership`, `recordCheckIn` |
| `storage.ts` | `submitBookForReview`, `updateBookStatus` |
| `founding-book-club-service.ts` | `sendWelcomeNotification` (direct insert) |
| `writing-progress-service.ts` | `triggerMilestoneCelebration`, `triggerDailyGoalNotification`, `sendEncouragementNotification`, `generateWeeklyProgressSummary` (direct inserts) |
| seed-only code | `seed-analytics-data.ts` and `seed-comprehensive-data.ts`: `seedNotifications`; `seed-writing-analytics.ts` raw insert also names absent `read_at` and `updated_at`, and omits required `content`. These are not proof of an active production route. |

**Recommended separate fix: a compatibility code change**, not a broad schema
push. Model the real serial ID and required content column, normalize all
notification writes through one adapter, preserve existing integer IDs,
populate content/message consistently, and normalize API ID representation.
Update direct inserts and generated-string-ID callers too; changing only the
storage helper is insufficient. Add isolated regression coverage for restart
notifications and every writer family. Missing indexes can be a separate,
reviewed performance migration.

A migration to varchar IDs is possible but would need preserved historical
IDs, a deliberate default for callers that omit IDs, compatibility for
required `content`, and a review of consumers. Simply adding the four newer
columns or running `db:push` will NOT resolve the current insert failures.
No recommended fix was applied.

During the authorized browser setup, the running development app independently
confirmed this diagnosis: `checkAndCreateFoundingMemberNotification` failed
with 23502, `content` NOT NULL, while handling `/api/auth/user`. No deliberate
failing production insert was attempted.

## Extended development/production comparison

Compared all `public` table constraints using `pg_get_constraintdef`, all
`public` indexes using `pg_indexes`, and ordered `public` enum labels:

- Development-only constraints: `book_instructions_pkey`;
  `book_instructions_book_id_fkey` → `books(id) ON DELETE CASCADE`.
- Development-only index: `book_instructions_pkey`, unique btree `(book_id)`.
- Production-only constraints/indexes: none.
- Enum definitions and ordered labels: identical.
- No other constraint/index differences were found, including notifications.

Scope is the application's public schema, not provider-managed schemas,
permissions, triggers or stored functions. Matching databases do not imply
matching TypeScript declarations.

## Client type check

Reproducible command: `npx tsc -p tsconfig.client.json --pretty false`.
The new config includes `client/src`, Vite types and both path aliases.
Result: **fails with 21 existing diagnostics in 9 unchanged files**.
Compared diagnostic paths against `git diff --name-only domain-launch...HEAD`.
**Zero errors in files this branch changed**, so no client fixes were needed.

Untouched errors, retained as requested:

| File | Locations | Diagnostics |
|---|---|---|
| `components/club-events-manager.tsx` | 513:60; 515:62 | TS2322: Lucide icon props do not accept `title` |
| `components/desktop-sidebar.tsx` | 245:11; 245:18 | TS2339: theme context lacks `theme` and `setTheme` |
| `components/dynamic-upgrade-prompt.tsx` | 64:11 | TS2339: hook lacks `credits` |
| `pages/author-analytics.tsx` | 58:42,47; 224:37,43; 284:41,46; 292:57; 293:61,66 | TS7006: implicit-any callback parameters (9) |
| `pages/author-gamification.tsx` | 356:19; 359:62 | TS2367: comparison with impossible `"reading"` category |
| `pages/book-reader.tsx` | 242:14 | TS2352: casting Response as liked/likeCount data |
| `pages/free-tier-analytics.tsx` | 31:11; 54:46 | TS2339: missing `credits`; missing `engagementScore` |
| `pages/photo-story-sharing.tsx` | 121:12 | TS18047: possibly-null story |
| `pages/reading-wrapped.tsx` | 207:65 | TS2322: unknown is not ReactNode |

## Obsolete subscription suites

Deleted the three unsafe suites rather than retaining executable copies.
See `docs/obsolete-subscription-tests.md` for names and rationale.
They were not run. Their historical code remains recoverable from Git.
The routine runner no longer needs an exclusion for these nonexistent files.

## Signed-in browser check

Performed against the running development app, using actual instruction APIs,
after the user's explicit approval for isolated test records. The assistant
route used was `/ai-assistant`.

| Check | Result | Evidence |
|---|---|---|
| Saved On indicator | PASS | UI save PUT 200, GET confirms enabled text, “Book Instructions: On” visible |
| Exclusion note | PASS | `/quick-quotes` displays “Book Instructions don’t apply here” |
| Two-tab stale save | PASS | Tab 1 saves a newer version; tab 2 PUT returns actual HTTP 409; reload message appears and its stale draft remains |
| Unsaved-change warning | PASS | Home navigation prompts to discard; dismissing keeps the route and draft |
| Mobile at 390×844 | FAIL | Instruction card is readable, but header Notifications/Profile controls are clipped; Profile spans x=394–426 outside the viewport, without usable horizontal scrolling |

The mobile failure is reported, not fixed as part of the requested type-error
cleanup. The enabled switch was semantically checked but looked off in some
screenshots; the textual saved-state indicator passed.

Setup initially stopped because the manual book form automatically requested
AI tags. That application request returned **403 before importing/calling the
AI provider**, confirmed by server logs and the tier check in routes.ts.
The same tester then resumed the blocked check with a seeded private book and
browser-side AI request interception. **No provider calls were made.**

Cleanup: the private book was deleted (200), and its instruction endpoint
returned 404 afterward. Both isolated accounts created across interrupted
setup/continuation were deleted through the account endpoint and signed out.
That endpoint anonymizes rather than physically removes accounts, so anonymized
test-user rows remain. No schema changes, migrations or workflow restarts
were made.

Additional verification: the 13 committed jsdom UI tests passed again;
`npx tsc --noEmit` passed for server/shared. The full client check failed only
with the 21 untouched-file errors listed above. The database-writing routine
suite and obsolete subscription suites were not run in this review.
