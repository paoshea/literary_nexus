# Batch 4: honesty and broken features

Branch: `content-cleanup`, based on main `2298c816`. Not merged or published.

## Scope delivered

| Section | Result |
| --- | --- |
| A: access and honesty | Owner-only navigation/direct-page gates; Learning Center Coming soon with random scores removed; server voice routes blocked before providers; browser Read retained; marketplace browsing retained and both purchase entry points blocked; unused author analytics returns 410. Fabricated comprehensive, platform-history and revenue responses replaced with explicit no-data responses. |
| B: working features | Both AI home links and Manage Clubs fixed; session-based goal identity and owner-only edits; real-table writing-goal adapter; Reading Stats driver-result fix and visible error/retry state; friendly empty Discover search; four Bullet Journal request argument fixes. |
| C: numbers | Hardcoded level removed; Wrapped estimates labeled; founding count queried rather than 750; What's New updated. |
| D: challenges | Server and client require a future end date; friendly empty/error states. No challenge rows changed. |
| E: contrast | Quick Quote uses opaque background/text pairs. Subtitle measured 17.22:1 in light/blue-hour and 16.30:1 in explicit dark. Heading uses the same safe color pair. |

Co-Reading's sessions 500 was a small fix: four queries used a nonexistent cover-image column. It remains available.

Smoke testing also found missing What's New and Tag Analysis route registrations, recommendation links to nonexistent book-detail URLs, and the referral page expecting a flat response instead of the API's nested response. These were fixed. Referral earnings/conversion placeholders are now “Not tracked yet,” and commission payments are explicitly unavailable.

Writing Goals needed more than the login helper: its ORM declaration does not describe the deployed table. The code adapter uses the actual columns and allowed values without changing the schema. UI choices now match the existing CHECK constraint. A blank deadline explicitly defaults to 30 days; owner identity cannot be supplied by the client.

## Verification

- `npm test`: **280 tests across 34 suites passed** before the final navigation/referral fixes; **281 tests across 35 suites passed** afterward.
- Server type-check: **pass**.
- Client type-check: **12 existing errors**, no new errors: club-events-manager (2), author-analytics (9), reading-wrapped (1).
- Build: **pass**.
- Schema diff: empty; no schema file or migration changed.
- Writing-goal storage regression test uses a session-local copy of the real table, including CHECK constraints; sequence redirected to a TEMP sequence; rollback and connection close.
- Other new tests cover session identity/ownership, reading-stat result shape, empty searches, feature gates, purchase blocking, voice gating, no fabricated analytics, real founding counts, challenge expiry, navigation, estimates, contrast and referral response mapping.

## Browser smoke results

Three disposable normal development accounts were used: initial sweep, a targeted check of repaired gaps and previously unvisited destinations, and a narrow contrast measurement. No production accounts or data were used.

Passed: local signup/login; home; Co-Reading (sessions 200); Learning Center Coming soon; Writing Goals create/reload/update (including 24% progress after update); Reading Stats (200, and an injected failure shows an error rather than zeros); Book Clubs/management; CV Studio; sprints; Author Q&A; Wrapped labels; marketplace browsing/disabled purchase; Discover empty search; Bullet Journal create/list/delete; photo-story page; quote books; Connect; achievements; feed; browser narration controls; mobile layout without horizontal overflow; owner navigation hidden and direct owner-page gate.

AI Assistant, Nexus One, Create Book, Offline Library, Dashboard and Quick Connect destinations were opened without triggering generation, invitations or payments. The expanded sweep checked 104 home/sidebar hrefs. The missing Tag Analysis route, three recommendation book links and referral rendering crash were repaired afterward and covered by regression tests and type/build checks, **not a third browser sweep**. Do not describe that last sweep as an all-green browser run.

No paid AI, emails or payments were made. Browser narration controls were checked, not audible playback.

### Cleanup

- Initial account: user, session and welcome notification removed; journal entry deleted; failed goal insert left no row.
- Follow-up account: user, session, welcome notification, author notification settings and goal removed.
- Contrast account: user, session and welcome notification removed.
- A scan of all 171 public tables found zero references to each disposable account after cleanup.
- Books 76–78 and all clubs, including James Bond (ID 6), remained untouched.
- Temporary test tables/sequences were connection-local and removed by rollback/connection close.

## Remaining observations outside this batch

- Pre-existing Vite HMR WebSocket URL/upgrade warning. The `localhost:undefined` URL came from Vite's HMR client, not Co-Reading application code.
- An existing empty book reader shows “Chapter 1 of 0,” Infinity progress and NaN reading time.
- Book Clubs card has low dark-theme contrast; Quick Quote subtitle itself was addressed.
- Goal deadline display may show the previous local calendar day; observed during smoke, not independently confirmed.
- The explicit Dark Premium theme selection appears to restore blue-hour after reload; theme persistence was not changed.
- Existing client type errors listed above remain.

## Boundaries and evidence

- James Bond club preservation is recorded in the seed-removal policy.
- No seed removal, contact-email change, external branded-link cleanup, production mutation or publication.
- The development workflow temporarily used the existing no-email/no-paid-provider smoke guard. Its saved command was restored to `npm run dev`; deployment/run settings were not otherwise changed.
- Before: `attached_assets/testing_screenshot/ma4ool.jpg` from the preceding main-branch audit.
- After: `attached_assets/testing_screenshot/batch4-home-fullpage-light-AFTER-v3.png`. Earlier v2 captures predate the final contrast correction. The v3 blue-hour capture verifies subtitle contrast but predates the final heading color alignment; it is not the final dark-theme visual.
