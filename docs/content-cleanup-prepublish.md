# Content cleanup: pre-publish follow-up

## Status labels

The Spotlight renderer now uses each item's declared badge rather than hardcoding
“New.” Learning Center therefore displays “Coming soon.” Its What's New entry
already declares “Coming soon” and sits under “Feature Updates”; the separate
“New Feature Launch” heading belongs to the Collaborative Quote Book, not Learning Center.

## Normal-user Analytics

The normal-user Analytics section now deliberately contains only **Reading
Analytics**. This restriction is shared by desktop, mobile and header navigation.
Owner menus remain available to the owner.

| Removed from the normal Analytics section | Reason |
| --- | --- |
| Achievements / Achievement Dashboard | Legacy achievement handlers coerce string account IDs to integers; not a reliable account-specific summary. |
| Reading Wrapped | Estimates and an annual label over broader activity; retained elsewhere with estimate labels, not presented as strictly measured analytics. |
| Blog Analytics | Synthetic view-history curve and estimated visitors. |
| Writing Analytics | Placeholder targets and fallback metrics. |
| Self-Publishing / Publisher Analytics | Business/platform reporting, not a verified personal reading summary. |
| Tag Analysis | Tag analytics service receives a time range, not the signed-in user ID. The page remains routable for the requested link verification. |
| Real-Time / Predictive / Collaboration Analytics / Predictive Reports | Platform-wide, forecast/demo or admin data. Direct normal-user page access is also gated. |
| Writing Productivity | Legacy backing URLs are not registered; cannot represent verified personal statistics. |

Reading Analytics uses `/api/reading/stats` and `/api/reading-progress`. Both
derive identity from the authenticated session. Aggregates filter by that ID;
the storage query also filters `reading_progress.user_id`. A supplied query/body
user ID is not used.

Its visible summary now uses recorded books, chapters, in-progress books and
streaks. Removed the invented 25-pages-per-chapter conversion, zero-hour total,
24-book annual target and unverified goal/achievement tabs. Missing per-book
reading time is hidden. Fetch failures retain the explicit error/retry state.

## Automated checks

- 289 tests across 38 routine suites passed.
- Server type-check passed; client type-check retained the same 12 baseline errors.
- Production build passed.
- No schema declaration/migration changes.

## Browser verification

The final manifest is `docs/content-cleanup-link-sweep.json`.

- 124 unique page paths: 93 live home/sidebar links plus 31 baseline-only paths.
  The earlier “104” count could not be reproduced; the sweep used the larger union.
- 100 ordinary pages rendered, 20 correctly showed an owner gate, and 3
  authentication/dashboard aliases redirected. The recommendation readers and
  referral page passed.
- Tag Analysis initially crashed because it treated `{tags, total}` as an array.
  This was fixed, including the cluster response adapter. A targeted browser
  recheck confirmed all five tabs render without a crash.
- That recheck exposed an additional analytics API **400** from a numeric-ID route
  shadowing the named analytics route. Fixed afterward; the route regression
  test and the actual read-only database analytics query both passed. This last
  API-routing fix was not followed by another browser sweep. The manifest marks
  this row `FIXED_AFTER_BROWSER`, not a fully browser-reverified pass.
- Legacy `/login` and `/auth-register` 404s were fixed with aliases and verified
  signed in and signed out.
- Learning Center's Coming soon badge and the single-entry normal Analytics menu
  were confirmed in the browser.
- Expected owner/tier gates and development-only Vite HMR warnings are distinct
  from application crashes. Tier-restricted Tag Analysis requests are no longer
  issued by accounts lacking access.

Both disposable normal development accounts were removed, including their
sessions, welcome notifications and automatically created notification settings.
The tester scanned all 171 public tables and found zero references after each
cleanup. Protected books 76–78 and James Bond club 6 remain intact.

No production changes, paid AI calls, emails, merge or publication. The saved
development workflow command was restored after testing; the running test
process used the existing outbound-provider/mail safety guard.
