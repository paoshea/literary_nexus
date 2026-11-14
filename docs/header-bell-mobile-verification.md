# Header bell and mobile verification

Branch `header-bell-mobile`, based on main `139420ad`. Not published.

## Delivered

- Shared signed-in header: notifications bell, profile and sign-out remain visible
  on home, dashboards, writing, reader, settings, notifications and paused-feature
  pages. Previously bypassed onboarding/paused pages retain AppLayout.
- Real unread-count query shares the Notifications page's invalidation key.
  Zero has no badge; counts 1–9 are shown; larger counts display `9+`. The
  accessible label retains the real count.
- Header controls have minimum 44px targets. Secondary navigation fits the
  existing mobile row/menu. Branding can shrink rather than clipping controls.
- Narrow responsive fixes also prevent overflow in reader format actions,
  reader-dashboard tabs/actions/decorative shimmer effects, the notification
  heading, and the home Quick Quote action row. No blanket overflow hiding.
- The legacy live document editor is marked Coming soon, including direct links
  and onboarding/landing promotions. Co-reading remains unchanged.
- No database-monitor behavior or backend/schema/configuration was changed.
  See `docs/db-health-critical-review.md` for the read-only investigation.

## Checks

| Check | Result |
| --- | --- |
| Full `npm test` | 312 passing tests across 41 routine suites |
| Server TypeScript | Pass |
| Client TypeScript | 12 pre-existing errors; none in changed production files |
| Production build | Pass |
| Publish schema comparison | Empty: `hasDiff:false`, zero SQL statements |
| Git whitespace check | Pass |

Client baseline errors: club-events-manager (2), author-analytics (9),
reading-wrapped (1). They were not changed in this batch.

New regression suites:
- `client/src/tests/header-bell-mobile.test.ts`: 11 tests covering the count
  contract, navigation, count formatting, invalidation updates, errors/recovery,
  signed-out suppression, shared route rendering, target styles, painted SVG
  descendant contrast rules, and responsive layout structure.
- `client/src/tests/collaboration-coming-soon.test.ts`: direct/deep-link gating,
  shared header on paused pages, promotional copy, and co-reading exclusions.

DOM/unit tests do not prove browser geometry. The following live browser checks
were performed separately with normal development accounts.

## Signed-in development smoke

- Badge counts 0, 1, 9 and 10 matched the API. Ten displayed as `9+`.
- Mark read: 10 → 9 without reloading.
- Mark all read: badge disappeared at zero.
- Delete unread: 2 → 1 without reloading.
- Bell opened Notifications; profile navigation and sign-out worked.
- Desktop, 390px and 360px, explicit light and dark themes: bell/profile/sign-out
  were in bounds, hit-testable and at least 44×44px.
- Final painted SVG shapes and desktop sign-out text measured 13.98:1 contrast
  against their button background. Parent-SVG color alone was insufficient:
  global theme rules also targeted child shapes, which the final fix covers.
- Home, reader dashboard, book viewer and notifications: document widths stayed
  within the viewport in both themes at 1280/390/360px. Writing/settings header
  coverage also passed in the initial smoke.
- Legacy collaboration displayed Coming soon, with no editor and with the
  signed-in header.

Final screenshot files (also presented in the asset library):

| Width | Light | Dark |
| --- | --- | --- |
| 1280 | `attached_assets/testing_screenshot/awpct9.jpg` | `attached_assets/testing_screenshot/cj1ruh.jpg` |
| 390 | `attached_assets/testing_screenshot/ukxb6o.jpg` | `attached_assets/testing_screenshot/q1czgh.jpg` |
| 360 | `attached_assets/testing_screenshot/26k4vw.jpg` | `attached_assets/testing_screenshot/lidr0m.jpg` |

The app's founding-member welcome popup covers part of the body in some captures;
it does not obscure the header and was not changed.

## Cleanup and boundaries

One normal disposable account was used per smoke/recheck round. All accounts,
authentication sessions, notification fixtures/welcome rows, and the two test
books/chapters across those rounds were removed. Exact-ID readbacks and residual
text/JSON scans found no leftover test records; baseline totals were restored.
All browser contexts were closed.

Development stayed on the existing guarded process (mock mail, blocked paid
providers). No production writes, emails, paid AI calls, DDL, workflow changes,
or publishing were performed for this batch.
