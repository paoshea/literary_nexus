# Code-only notification schema fix

Branch: `notification-schema-fix`, based on `domain-launch` (`6cf193cb`),
the common base of Book Instructions and KDP recovery. Neither feature branch
was merged into this fix. No merge, publish, persistent DDL or persistent
application-data changes were performed by this work.

## Database contract and Publish

`shared/schema.ts` now matches the real notification table:

- `id`: serial (integer with the existing sequence default), primary key.
- `content`: required text, no default.
- `message`: required text, default empty string.
- `priority`: nullable text, no default.
- The other real fields, nullability, defaults and foreign keys are retained.
- Indexes match the existing btree definitions:
  `idx_notifications_user_unread(user_id,is_read,created_at DESC)` and
  `idx_notifications_type_priority(type,priority,created_at DESC)`.
  The four nonexistent declared indexes were removed.

The schema drift test compares actual catalog definitions with the Drizzle
declaration, including columns, types, nullability, defaults, PK/FKs and indexes.
It passed. No integer IDs were converted and no historical rows were rewritten.

**No notification changes are expected in Publish's database diff.** Publish
compares the actual development and production databases, not just TypeScript.
Those notification definitions already match, and still match after this work.
This was confirmed with read-only catalog checks, not by publishing.

Persistent public-schema snapshots (columns/defaults, constraints, indexes and
ordered enum values) are byte-for-byte unchanged in each environment before
and after testing. The dev/prod difference remains ONLY the previously existing
Book Instructions table: its five columns, PK/FK and PK index. No production-only
differences or enum differences were found.

## Shared write/read policy

`server/notification-writer.ts` is the single insert boundary:

- The database generates the integer ID. Caller-supplied IDs are stripped.
- Nonblank `content` wins when both fields are supplied. Message-only callers
  are supported; both persisted text fields receive the selected content.
- Empty/missing text fails validation instead of attempting an invalid insert.
- Internal seed timestamps are preserved; callers cannot set a notification ID.
- Numeric ID strings are validated at the API/storage boundary.
- Reads expose numeric IDs and fill legacy empty `message` values from `content`
  in the returned object, without changing historical rows.

The API accepts both content-only and legacy message-only bodies. The
gamification NotificationCenter now uses numeric notification IDs, string user
IDs and canonical content. Unrelated achievement/event UUIDs remain unchanged.

## Every writer covered

All **49 notification write statements** are dynamically discovered and tested.
Unchanged callers below are fixed through their existing shared storage/service
boundary; they do not each need their own copy of the normalizer.

| Source | Writers now using the shared boundary |
|---|---|
| `storage.ts` | `createNotification`, `submitBookForReview`, `updateBookStatus` |
| `notification-service.ts` | `createNotification`, `notifyAchievementUnlock`, `notifyLevelUp`, `notifyMilestone`, `scheduleDailySummary`, `notifyFamilyBookContribution`, `notifyPlatformEvent`, `notifyNewUserSignup` |
| `distributionPartners.ts` | `notifyAuthorOfPublishResult`, `notifyAdminsOfManualReview`, `cancelSubmission`; restart recovery reaches the same writer from `failOrphanedSubmission` and `resumeAmazonKdpSubmission` |
| `kdpCredentialReverifyWorker.ts` | `notifyAuthorNeedsReconnect` |
| `partnerPublishDigestWorker.ts` | `flushUserDigest`, `promotePartnerPublishDigestItem` |
| `enhanced-notification-service.ts` | `createNotification`, `triggerNotification` |
| `simple-notification-service.ts` | `triggerNotification` |
| `tier-specific-notification-service.ts` | `triggerNotification` |
| `cross-platform-achievement-notifications.ts` | `sendSocialRecognitionNotification`, `deliverInAppNotification`, `shareWithBookClub`, `shareWithWritingPartner` |
| `social-achievement-sharing-service.ts` | `shareAchievementWithPartners`, `createWritingGroupCelebration`, `addReactionToSharedAchievement`, `notifyBookClubMembers`, `notifyBookClubCelebration` |
| `social-gamification-service.ts` | `sendFriendRequest` |
| `writing-accountability-service.ts` | `createPartnership`, `recordCheckIn` |
| `realtime-manager.ts` | offline persistence in `sendRealTimeNotification`, now accepting content as well as message |
| `founding-book-club-service.ts` | `sendWelcomeNotification` |
| `writing-progress-service.ts` | `triggerMilestoneCelebration`, `triggerDailyGoalNotification`, `sendEncouragementNotification`, `generateWeeklyProgressSummary` |
| `routes.ts` | `checkAndCreateFoundingMemberNotification`; POST `/api/notifications/create-test`; `/api/admin/distribution/submissions/:id/complete`; `/api/admin/distribution/submissions/:id/fail`; `/api/realtime/notification` |
| `routes/notifications.ts` | POST `/api/notifications` |
| `routes/gamification-notifications.ts` | POST `/api/gamification/test-celebrations` |
| `seed-analytics-data.ts` | `seedNotifications` |
| `seed-comprehensive-data.ts` | `seedNotifications` |
| `seed-writing-analytics.ts` | `generateNotificationHistory`: removes obsolete raw `read_at`/`updated_at` insert, maps read status to `is_read`, preserves JSON metadata as an object |

Indirect signup callers in `replitAuth.ts`, platform/family/signup test routes,
notification-settings events and tier/template entry points inherit the fixed
service methods above. No seed program, signup workflow, email delivery or
third-party notification workflow was executed against persistent data.
The family/signup test routes also had incorrect service arguments (a book ID
in place of contributor text, and a user object in place of a user ID).
Those mappings are corrected and missing fields return 400; their real handler
bodies and service methods are exercised against the temporary table.

## Test construction and limits

`tests/notification-fixture.mjs` reads the **real table's catalog DDL**, not
the application declaration, to construct a temporary table with the same
columns, types, defaults, PK/FK constraints and indexes. The serial sequence
is recreated using its real configuration as a TEMP sequence. Only namespace
references are relocated to `pg_temp`; foreign keys point to isolated temporary
user/organization fixtures. No default points at the public sequence.

All writes use one dedicated connection per fixture with the search path
restricted to `pg_temp`. A transaction rollback removes temporary tables;
the pool/connection is closed in `finally`. Persistent-schema equality is also
asserted at fixture teardown. Temporary fixture rows are never inserted into
the public tables.

Writer coverage executes the **actual source writer statements and actual
storage/service insertion methods** with fixture business inputs, through
Drizzle into the exact-DDL temporary table. The inventory fails on direct or
raw notification inserts that bypass the shared helper. It is write-boundary
integration coverage, not full end-to-end coverage of every surrounding
business workflow. Names are emitted as `writer: <file>:<function/route>:<line>`.

The HTTP tests mount the actual notification router using the real storage
methods bound to the temporary connection. Test authentication exists only in
the harness.

The KDP tests run the **full actual restart recovery functions**, with a fake
loopback bridge and real notification inserts—not an in-memory notification
capture. Email/secret access is prohibited by test doubles; null fixture email
and notification preferences isolate unrelated delivery channels.

### Committed tests

`tests/notifications.test.mjs`:

- `schema columns, defaults, constraints and indexes match live notifications`
- `normalizer ignores IDs, accepts either text field and gives content precedence`
- 49 `writer: ...` cases (inventory above)
- `real storage and service readers return numeric IDs and canonical text; ownership enforced`
- Three `service route: ... writes real normalized notification` cases for the
  family, signup and platform-event test routes, including invalid-body checks

`tests/notification-http.test.mjs`:

- `actual notification router accepts legacy and canonical bodies and validates integer IDs`

`tests/notification-kdp-recovery.test.mjs`:

- `orphaned restart states create persisted failure notifications exactly once`
- `resumed fake-bridge ASIN creates persisted success notification`

Run each with `node --import tsx --test --test-force-exit <file>`, or run
`npm test`. The routine runner intentionally excludes live tests, legacy
subscription suites and setup/seed scripts. No paid AI/KDP/Stripe/email calls.

## Files changed

Application:
`shared/schema.ts`, `server/notification-writer.ts`, `server/storage.ts`,
`server/notification-service.ts`, `server/routes.ts`,
`server/routes/notifications.ts`, `server/realtime-manager.ts`,
`server/founding-book-club-service.ts`, `server/writing-progress-service.ts`,
`server/seed-analytics-data.ts`, `server/seed-comprehensive-data.ts`,
`server/seed-writing-analytics.ts`,
`client/src/components/gamification/NotificationCenter.tsx`.

Verification/configuration:
`package.json`, `tsconfig.client.json`, `tests/run-routine.mjs`,
`tests/notification-fixture.mjs`, `tests/notification-writer-paths.mjs`,
and the three test suites named above. This report is also committed.
The project-memory index and `notification-compatibility.md` record the user's
decision to preserve live integer IDs rather than convert the database.

## Verification results

- `npm test`: **PASS**, seven routine suites, 133 reported tests.
- `npx tsc --noEmit`: **PASS** (server/shared).
- `npx tsc -p tsconfig.client.json --pretty false`: **FAIL**, the existing
  21 diagnostics in nine unchanged files; none in this fix's files.
- `npm run build`: **PASS**, existing bundle-size/Browserslist warnings.

Untouched client errors:
club-events-manager (2 unsupported Lucide `title` props);
desktop-sidebar (2 missing theme API members);
dynamic-upgrade-prompt (missing credits);
author-analytics (9 implicit-any parameters);
author-gamification (2 impossible reading-category comparisons);
book-reader (Response-to-data cast);
free-tier-analytics (missing credits and engagementScore);
photo-story-sharing (nullable story);
reading-wrapped (unknown ReactNode).

The running application was deliberately **not restarted**: its startup runs
persistent index DDL, which this task prohibits. Verification used the build
and isolated tests; no signed-in browser was used to create persistent data.

## KDP branch dependency

`kdp-restart-recovery` still starts from the old base and does not contain this
fix. **Rebase it onto this fix before a standalone KDP merge and rerun its five
recovery tests plus these notification tests.** Alternatively, land this fix
in the shared base first, then update/retest KDP against that base.

Git itself does not require a rebase if the fix is merged into the target first,
but the old KDP branch alone still has the broken notification contract. Its
in-memory notification-capture tests do not prove live notification delivery.
No rebase or merge of that branch was performed in this task.
