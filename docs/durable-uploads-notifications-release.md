# Durable uploads and normal-user notifications

## Storage

The prior document/media endpoints wrote to
`path.join(process.cwd(), "uploads", "chapters")` through multer diskStorage,
then returned a filename. There was no authenticated retrieval endpoint.
The live deployment is Autoscale. Its instance filesystem is not durable
storage across republish/replacement/scaling; a same-instance restart is not a
persistence guarantee.

New document/media files are committed to the default Replit App Storage
bucket before a success response. Multer's local file is staging only and
is removed after the remote upload attempt. Validation failures also remove
their own staging file. A storage error fails the request; there is no local
fallback.

Object keys:

`user-uploads/{production|development}/{sha256(sessionUserId)}/{uuid}.{extension}`

Only `NODE_ENV=production` uses the production prefix. Both environments share
the user-configured default bucket; `.replit` records its selection.
Returned URLs are same-origin `/api/uploads/:filename`, not public bucket
URLs. The route requires authentication and derives the key from the session
owner, not a user ID supplied in the request. Another owner's file returns 404.
Downloads use private/no-store caching, attachment disposition and nosniff.
Documents/media are standalone owner-owned uploads, not book-shared files.

Existing local files were not migrated or deleted. The production Git tree
contains **zero tracked files** under `uploads/chapters`; this is **not** a
runtime file count. No live filesystem listing/remote shell is exposed by the
available deployment tools or application routes. The current production
runtime count is therefore **unknown**, not zero. Autoscale may have multiple
instance-local copies. No new production inspection route was added.

References:
- https://docs.replit.com/features/data-and-storage/object-storage
- https://docs.replit.com/features/sdks/object-storage-javascript-sdk
- https://docs.replit.com/features/publishing/overview

## Notification ownership and UI

Signed-in users can list/count their own notifications, fetch one by integer
ID, PATCH one read, PATCH all read, and DELETE one. All single-record queries
include both ID and session user ID; missing/other-owned records return 404.
Platform administrators do not bypass this ownership restriction.
List limits are bounded. Invalid IDs cannot reach SQL.

The main page, bell and gamification component now use PATCH, not POST.
The main page/bell check the JSON success acknowledgement before success
handling; an HTML fallback is not treated as a successful mutation.
The page exposes delete and a list-loading error. Realtime HTTP/WebSocket
read handlers also pass their authenticated user to storage.
The unmounted legacy router's read operation also returns 404 for other-owned
rows and its creation operation derives the recipient from its session.

## Newly successful notification writers

This is the effect of the merged notification schema compatibility fix relative
to production, not a new mass-send operation. The shared normalizer fixes all
49 discovered writer statements. Each is covered by the existing real-table-DDL
write-boundary tests; this does not guarantee every upstream business workflow.

| File | Writer functions/entry points | Email and scheduling |
|---|---|---|
| `storage.ts` | `createNotification`, `submitBookForReview`, `updateBookStatus` | In-app; event-driven |
| `notification-service.ts` | `createNotification`, `notifyAchievementUnlock`, `notifyLevelUp`, `notifyMilestone`, `scheduleDailySummary`, `notifyFamilyBookContribution`, `notifyPlatformEvent`, `notifyNewUserSignup` | In-app; daily-summary method can set scheduled time, but no active startup caller/processor found |
| `distributionPartners.ts` | `notifyAuthorOfPublishResult`, `notifyAdminsOfManualReview`, `cancelSubmission`; original restart recovery reaches author writer via `failOrphanedSubmission`/`resumeAmazonKdpSubmission` | Failure email is attempted separately after a caught insert failure; not newly enabled by successful insertion. Original one-time restart sweep exists; separate recurring KDP feature remains excluded |
| `kdpCredentialReverifyWorker.ts` | `notifyAuthorNeedsReconnect` | In-app only; startup-delayed and daily worker, gated by bridge configuration |
| `partnerPublishDigestWorker.ts` | `flushUserDigest`, `promotePartnerPublishDigestItem` | Digest email; promoted failure can email. Insert errors are caught before email, so email was already possible. Minute tick checks chosen local delivery time; promotion is manual |
| `enhanced-notification-service.ts` | `createNotification`, `triggerNotification` | Trigger can send preference-gated email **after insertion**; successful insert now allows that step. Templates marked scheduled do not themselves register a timer |
| `simple-notification-service.ts` | `triggerNotification` | Sends email **before insertion**, so email was already possible; event-driven |
| `tier-specific-notification-service.ts` | `triggerNotification` | Preference-gated email **after insertion**; now reachable. Event/template invocation, not startup broadcast |
| `cross-platform-achievement-notifications.ts` | `sendSocialRecognitionNotification`, `deliverInAppNotification`, `shareWithBookClub`, `shareWithWritingPartner` | Event-driven; email delivery implementation logs a placeholder, not a real transport |
| `social-achievement-sharing-service.ts` | `shareAchievementWithPartners`, `createWritingGroupCelebration`, `addReactionToSharedAchievement`, `notifyBookClubMembers`, `notifyBookClubCelebration` | In-app; event-driven |
| `social-gamification-service.ts` | `sendFriendRequest` | In-app; event-driven |
| `writing-accountability-service.ts` | `createPartnership`, `recordCheckIn` | In-app; event-driven |
| `realtime-manager.ts` | offline persistence in `sendRealTimeNotification` | In-app; event-driven |
| `founding-book-club-service.ts` | `sendWelcomeNotification` | In-app; founding-club membership event |
| `writing-progress-service.ts` | `triggerMilestoneCelebration`, `triggerDailyGoalNotification`, `sendEncouragementNotification`, `generateWeeklyProgressSummary` | Milestone, daily-goal and weekly-summary emails follow insertion if enabled; encouragement is in-app. Event/API invoked; no startup summary timer found |
| `routes.ts` | `checkAndCreateFoundingMemberNotification`; POST `/api/notifications/create-test`; admin distribution complete/fail; POST `/api/realtime/notification` | Founding welcome on authenticated-user fetch, no email. Distribution failures may invoke separate failure-email path. Test route production-disabled; realtime event calls in-app service |
| `routes/notifications.ts` | POST `/api/notifications` | In-app; this legacy router is not mounted |
| `routes/gamification-notifications.ts` | POST `/api/gamification/test-celebrations` | Test path, production-disabled |
| Three seed scripts | `seedNotifications` in analytics/comprehensive seeders; `generateNotificationHistory` in writing analytics | Manual scripts; not run on startup and not run for this release |

Indirect signup/family/platform events and tier/template entry points inherit
these writer fixes. No mass backfill or re-send was added.

### First-hour estimate

Read-only production snapshot, 2026-11-13:

- Digest queue: **0 items**, digest-enabled users: **0**.
- Distribution submissions: **1 failed**, **0 active restart-recovery candidates**.
- KDP credentials: **3**, but neither bridge base nor bridge API key is
  configured in production; reverify worker does not start.
- Due/next-hour scheduled unread notifications: **0**.
- Existing notifications: **35 unread rows across 3 users**; these become
  accessible in the normal-user UI, without creating new rows or emailing.
- Founding users with member numbers: **14**. **11** have no welcome and are
  eligible for one on their next authenticated-user fetch.

With unchanged queues/configuration and no user activity, expect **zero new
scheduled notifications and zero emails** in the first hour. If all 11 eligible
founding users visit, expect about **11 in-app welcomes**, plus notifications
caused by new activity. This is not a hard cap: the existing welcome check only
examines the latest notification and can create another welcome after an
unrelated newer notification. Signup/new activity and future queue changes
cannot be predicted. No production notifications or emails were sent.

## Verification

Automated results:

- `npm test`: **184 reported tests, 18 suites, all passed**; includes the 32
  existing hotfix/Stripe security tests.
- Server/shared `npx tsc --noEmit --pretty false`: **passed**.
- Client `npx tsc -p tsconfig.client.json --pretty false`: **21 pre-existing
  errors in nine unchanged files**; none in files changed for this request.
- `npm run build`: **passed**, with existing bundle-size/Browserslist warnings.
- `git diff --check`: **passed**.
- `explainSchemaDiff`: **hasDiff=false**, no statements or warnings.

Unchanged client-error files: club-events-manager, desktop-sidebar,
dynamic-upgrade-prompt, author-analytics, author-gamification, book-reader,
free-tier-analytics, photo-story-sharing and reading-wrapped.

Signed-in development smoke:

- TXT (75 bytes) and PNG (68 bytes) uploads: 200; after browser reload,
  owner downloads: 200 and exact byte match.
- Actual App Storage SDK confirmed both development objects existed.
- Anonymous downloads: 401. Second normal user's downloads: 404.
- Normal-user notification list/read/mark-all/delete: passed and persisted
  after reload. Cross-user GET/PATCH/DELETE: JSON 404; original row unchanged.
- Simulated mark-all 503: error toast, no success toast, unread count unchanged.
- All three disposable accounts, sessions, notifications and FK references
  were removed. Both exact development object keys were deleted and subsequent
  SDK `exists` returned false. No production keys or legacy local files touched.
- No paid AI requests, emails or publication. A browser notebook reset meant
  upload and notification checks used separate disposable primary accounts;
  each requested behavior above was verified, not a single uninterrupted session.
- Two duplicate founding welcomes were observed on the notification test user,
  consistent with the existing latest-notification-only check described above.
- Header Notifications button: opens `/notifications`, which displayed owned
  content/count and persisted mark-read after reload. A popover-specific test
  expectation failed: the active header navigates instead. The header/layout
  files are identical to production, so this is existing behavior, not a
  regression and not a newly implemented popover. The fourth disposable user,
  its session and three notifications were also deleted; FK scan was empty.

This report supersedes the notification failure/local-upload findings in
`domain-launch-release-review.md`; other unrelated backlog findings remain.
Routine tests never call paid providers or send emails.
`tests/notification-ownership.test.mjs` uses real storage methods and actual
route handlers against session-local exact-DDL temporary PostgreSQL tables.
The fixture verifies the persistent schema is unchanged and closes its connection.
`tests/upload-middleware.test.mjs` uses actual multer/validation/routes with a
fake storage SDK; browser smoke separately checks the real bucket.
