# Broken features repair

Base: main `60dc5e34`. Branch: `fix-broken-features`. No publish or merge.

## Scope and compatibility

- Recommendations: both author joins use `books.author_user_id`; private/draft books remain excluded.
- Writing analytics: sums `duration_minutes` and converts minutes to seconds before the existing hours calculation.
- Reading progress: ORM now describes the existing integer-percentage, chapter-based table. No columns are added. Reader saves to the registered POST route, passes a numeric book ID and fetches its specific book's progress. Session identity overrides supplied identity. Unsupported page/device/time fields are not stored; resume is at chapter granularity.
- Moods: shared validation maps numeric UI values 1–5 to blocked/frustrated/neutral/motivated/excited. Legacy negative/positive map to frustrated/motivated. Other values and out-of-range energy/motivation return 400. Same-day writes upsert. No nonexistent `updated_at` is written. Saved moods populate the form and numeric summaries correctly.
- Quota: consumes `remainingPublications` and `planName`; invalid/missing numeric allowances show “Publishing allowance unavailable”, never NaN.
- Welcomes: transaction locks the recipient row, checks all prior welcomes, then creates one if necessary and records `_foundingWelcomeSent` in existing preferences. The receipt survives notification deletion and stale preference saves. Existing duplicates are not deleted. Deleted historical welcomes with no remaining row/receipt cannot be reconstructed.
- Client bugs: use the real theme provider API, use daily credit stats, restrict author streak freezes to writing, parse annotation-like JSON, type the returned conversion score, and handle a not-yet-loaded photo story.
- Preview: development removes DENY and permits same-origin and Replit workspace ancestors via CSP. Production keeps DENY, without adding this development CSP. Both security-header middleware locations apply the same policy. Embedded sign-in opens a new tab/top-level window. Development OAuth selects only the validated development host, never a production fallback.

## Production welcome cleanup dry-run (no deletion)

| User ID | Welcome rows | Extra rows | Keep oldest ID | Extra IDs |
|---|---:|---:|---:|---|
| 9023199 | 8 | 7 | 8 | 13, 30, 34, 37, 40, 42, 44 |

Oldest is ordered by `created_at ASC NULLS LAST, id ASC`. Cleanup needs separate approval.

## Automated regression coverage

`tests/broken-features.test.mjs`:

- Reading declaration versus live column catalogue; real storage save/update/resume and session ownership.
- Both recommendation branches execute real queries.
- 90 stored writing minutes produce 1.5 displayed hours.
- Every numeric mood level, same-day update, invalid input rejection.
- Welcome deduplication with newer notices, deletion, stale preferences and existing history.
- Quota field contract, zero allowance and non-finite fallback.
- Development CSP and unchanged production DENY.
- Development auth host isolation and missing-dev-host fail-closed behavior.
- Embedded/new-tab and top-level sign-in behavior.
- Theme toggle, credit hook contract, streak freeze, annotation JSON, reader route/ID, nullable story.

Database integration tests use connection-local temporary copies of the real table
shapes, including CHECKs and unique indexes; all serial defaults point to temporary
sequences. No persistent test schema or public sequence writes. Foreign keys are
not copied by PostgreSQL LIKE; ownership is tested separately at the route boundary.
The connection is closed afterward. Other UI regressions use actual extracted
callbacks or source-contract assertions, not a full browser render of every component.

Existing notification writer coverage was extended for the welcome writer. The
custom-domain guard test recognizes the dedicated development-auth host selector.
The test route compiler suppresses application debug dumps (not warnings/errors
or assertions); Node 20's test IPC intermittently failed while streaming those
dumps. A subsequent full run passed.

## Schema and deployment

Read-only development/production catalogue comparisons cover columns/defaults,
constraints, indexes and enums. Both match and neither changed during this work.
Expected Publish schema diff: **empty**. Matching an ORM declaration to existing
columns is a code correction, not a database migration. Startup still runs the
pre-existing idempotent index statements; this batch does not change that policy.

## Remaining client type errors

Actual count: **12**, down from 21.

- `club-events-manager.tsx`: 2 unsupported icon `title` props.
- `author-analytics.tsx`: 9 implicit-any parameters.
- `reading-wrapped.tsx`: 1 unknown value rendered as a React node.

These unrelated errors are intentionally not fixed in this batch.

## Final verification

- `npm test`: 237 tests passed across 21 routine files.
- Server/shared type-check: passed.
- Client type-check: still fails with the 12 pre-existing errors above; no errors in changed files.
- Production build: passed.
- Signed-in development smoke: local signup/login, eight concurrent auth requests plus five after reload with exactly one welcome, book creation, recommendations, writing analytics, chapter save/resume, mood save/update/reload, and quota badge all passed.
- Landing renders; development responses have the intended CSP and no DENY. An emulated iframe opened sign-in in a new tab. Actual cross-origin IDE Preview could not be directly inspected by the tester.
- Reader autosave is every 30 seconds. Chapter resume passed; sidebar highlighting still appeared on chapter 1 while chapter 2 content was shown.
- Separate findings: `/api/author-analytics` returned 500 (the tested working page uses `/api/writing/analytics`); `/api/author/books` returned 403 for the disposable signup after book creation. These were not repaired or established as new regressions in this batch. `/author-analytics` and `/writing-mood-tracking` were incorrect test-plan paths; actual pages `/writing-analytics` and `/writing-mood` passed.
- Tester cleaned all disposable records. Independent read-back found zero test users, books, chapters, progress, mood, notifications and sessions. No Family Book content was touched.
- Both schema snapshots remained unchanged after smoke cleanup and matched one another.
- Smoke ran with outbound email/provider blocking. Normal workflow command restored; the currently running process retains the safety guard until its next restart.

## Pre-publish follow-up

Own-books access no longer requires `isAuthor`; it requires a session and filters
by that session user's author ID. Regression tests exercise a non-author, an
existing author and another owner's records with a forged supplied ID.

Production telemetry checked November 13, 20:49–22:17 UTC: two own-book requests,
both successful (304), no observed 403. Read-only production data found three
accounts owning books with `is_author IS NOT TRUE`. The deployed source retains
the denial rule, but this is evidence of exposure, not a live affected-user
reproduction. The rule is present in the parent of the authorization release;
`fix-authz-batch1` did not introduce it.

Unused `/api/author-analytics` references the nonexistent `book_reviews` table
and nonexistent `reading_sessions.book_id`. No current client references that
endpoint. The actual `/writing-analytics` page already uses `/api/writing/analytics`.
The unused endpoint is left unchanged for later retirement, rather than fabricating
reviews/session data or changing its response contract. No production calls to it
were observed in the checked window.

Reader sidebar now has an explicit “Current chapter” label and `aria-current`,
both tied to the chapter displayed rather than the focused button.
No production welcome duplicate cleanup was performed or scheduled; the owner
will delete their own extras through the notifications UI.

Follow-up results: **240 tests / 21 routine files passed**, server/shared types
passed, client types still report the same 12 pre-existing errors, build passed.
The first smoke found a second client-side author gate; both query-enablement
checks and the page gate now use sign-in rather than author status. A focused
recheck with another brand-new `isAuthor:false` account passed signup, create-book
and viewing the exact draft in My Books. The active analytics page passed in the
first smoke, and the current-chapter marker moved from chapter 1 to chapter 2.
Both disposable accounts and their data were cleaned up; independent reads
confirmed no user, book, chapter, notification or session remained.
Both database schemas remained unchanged. Shared Family Book visibility for
founding members is intentional and was not changed by this ownership fix.
