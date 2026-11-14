# Batch T1: UI polish

Branch `ui-polish`, based on main `1106a611`. Not merged or published.

## Changes

1. Empty readers display **No chapters yet**, without chapter controls or invalid
   numbers. Progress, reading sessions and annotation writes require chapters.
   Persisted positions and chapter word counts are normalized before use.
2. Book Clubs and other home cards use contrast-safe surfaces and text. Quick
   Quote and welcome banners also needed fixes. Real Chromium computed-color
   tests cover all eleven themes, painted icon descendants, gradient samples
   and settled button hover states. Measured fixture minima: cards 6.775:1,
   banners 5.726:1, Quick Quote 6.776:1, Quick Connect hover 8.147:1.
3. Writing goals send/return `YYYY-MM-DD`, using the existing date storage
   adapter. Calendar component formatting and day arithmetic avoid the UTC
   midnight shift. Client defaults use the local calendar day plus 30 days.
   Existing timestamp-shaped values are interpreted by their date component.
4. One provider owns theme state; preferences load before the first save.
   Theme tiles commit their choice rather than just previewing it. Persistence
   covers reloads and later signed-in sessions **in the same browser/profile**,
   not synchronization across devices. The success toast now states that scope.
5. Co-reading inserts membership and its joined announcement atomically.
   Repeated joins refresh membership without another announcement. Removed the
   unload leave beacon: reload/navigation retains membership; the explicit Leave
   button still removes it. Deleted or ended sessions replace cached data with
   the missing-session state, disable child polling and unsubscribe the socket.

## Committed regression coverage

- `client/src/tests/ui-polish-visual.test.ts`: nine tests for finite reader
  state, rendered empty reader and write suppression, persisted theme load,
  theme provider/remount behavior, theme selection, home invalid-progress
  suppression and computed contrast.
- `tests/ui-polish-behavior.test.mjs`: Costa Rica calendar dates; cache replacement
  after 404/end; missing detail lists; repeated membership joins in temporary
  real-database tables; reload cannot send a leave beacon.
- `tests/writing-goal-storage.test.mjs`: create/list/edit date-only deadlines
  through the actual storage adapter against the legacy table shape.
- Temporary database fixtures roll back and close their dedicated connections.

## Validation

- `npm test`: 43 routine suites passed; no live provider tests.
- Server/shared type-check: passed.
- Client type-check: 12 pre-existing errors, independently reproduced by
  extracting main to `/tmp` and compiling it against the same dependencies.
  None remain in changed files:
  - `club-events-manager.tsx`: 2 unsupported SVG `title` props.
  - `author-analytics.tsx`: 9 implicit-any callback parameters.
  - `reading-wrapped.tsx`: 1 unknown value used as ReactNode.
- Production build: passed.
- Schema comparison: empty, zero statements; no schema edits.
- Normal development command restored to `npm run dev`; `.replit` has no diff.
  During smoke tests only, the existing guard mocked email and blocked paid AI.

## Signed-in development smoke

One disposable normal account covered the main journey; a second covered only
the co-reading fix found by that journey. Both used local signup/login, never
seed credentials or a real account.

| Check | Result |
|---|---|
| Empty private book reader, light/dark, no invalid values | Passed |
| No progress/bookmark records created for empty book | Passed |
| Home cards, light/dark | Passed; CSS contrast also tested across all themes |
| Dark Premium after reload, sign-out and sign-in | Passed |
| Goal due November 20, reload and date-only API value | Passed |
| Costa Rica timezone | Automated test passed; browser was Los Angeles |
| Setup → co-reading page, one joined announcement | Passed |
| Reload preserves one announcement, no leave message | Passed on focused recheck |
| End session while open | Passed |
| Physically delete disposable session while open | Passed; missing state, controls removed, no crash |

Initial browser testing found an old unload beacon caused joined/left/joined on
reload. This was fixed and rechecked. Later banner refinements were verified by
the computed-color regression rather than another full browser pass.

Both accounts and every record they created were deleted with exact-ID filters:
three books, one goal, two co-reading sessions and their children, two welcome
notifications and authentication sessions. Read-back found zero occurrences of
either disposable user ID across all 171 public tables, and zero of the exact
book/goal/session IDs. No production writes, emails or paid AI calls.

## Screenshot evidence

Files are git-ignored under `generated-artifacts/t1-smoke/`:

- `01-reader-empty-dark.jpeg`, `02-reader-empty-light.jpeg`
- `03-home-bookclubs-dark.jpeg` (home upper viewport),
  `04-home-bookclubs-light.jpeg` (Book Clubs card)
- `06-theme-applied-dark-premium.jpeg`, `07-theme-after-reload.jpeg`,
  `08-theme-after-relogin-dark-home.jpeg`
- `09-writing-goal-created-dark.jpeg`, `10-writing-goal-light.jpeg`
- `14-cor-ended-dark.jpeg`, `15-cor-ended-light.jpeg`
- `recheck-01-setup-to-session-joined-once.jpeg`
- `recheck-04-after-db-delete-session-not-found.jpeg`

The screenshot named `recheck-02-after-reload-still-one-joined.jpeg` was mostly
blank; the successful reload assertion is supported by browser text and database
message counts, not that screenshot.

Unrelated observations left unchanged: a blank root immediately after sign-out
in one browser navigation (fresh anonymous load subsequently worked), Radix
dialog-description warnings, an unknown `unsubscribed` socket log, and the
co-reading picker excluding private books.
