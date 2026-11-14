# Optional book tags

## Scope

Book creation must not depend on Nexus Tag Suggestions. On the creation page,
typing and accepting tags no longer initiate automatic AI requests. The author
can explicitly request suggestions, ignore them, or save while they are pending
or unavailable. Existing publishing-limit checks are unchanged.

Accepted tags stay in the form and travel with the ordinary book-creation
request. No tag associations are written for unsaved content ID zero; both
client and server reject that persistence path. Suggestion controls are explicit
non-submit buttons.

The provider call has a 10-second timeout and no SDK retries. The browser stops
waiting for suggestions after 15 seconds. The existing local keyword fallback
now iterates a finite set of candidates and may return fewer than three tags.
Previously, an already-selected fallback tag could make it loop forever.

This does not resolve the underlying provider 404 or change provider credentials
or models. Other pages retain their existing automatic-suggestion behavior.

## Automated regression coverage

`client/src/tests/optional-book-tags.test.ts` renders the actual Create Book page
and suggestion component/hook, with network responses intercepted and the
category selector simplified for the test DOM. The Anthropic SDK and database
are isolated; no external API calls or persistent test records are needed.

Seven tests cover:

1. Typing a description makes no tag requests; a book can save with no tags.
2. Saving after a failed suggestion request.
3. Saving after a suggestion timeout.
4. Saving while a suggestion request remains pending.
5. Accepting suggestions neither submits the form nor regenerates/persists
   tags prematurely; accepted tags are included in the book save.
6. Mocked provider 404, quota, and timeout failures terminate with every
   fallback tag already selected.
7. Fallback candidates are unique and skip selected tags; unsaved tag
   persistence is rejected before database access.

These tests are automatically discovered by `npm test`. Book saves in the new
UI tests are mocked responses, not claims of new production books.

## Verification

- All 44 routine test suites passed, including the seven regressions above.
- Server/shared type-check passed.
- Production build passed.
- Client type-check retained the same 12 existing errors in
  `club-events-manager.tsx`, `author-analytics.tsx`, and `reading-wrapped.tsx`;
  none are in files changed here.
- Development server restarted successfully; anonymous Preview loaded normally.
  The signed-in form was exercised in the mocked render tests, not through a
  newly created account.
- Publish schema comparison reported no changes and no SQL statements.
- No production data changes, real AI requests, or test emails were made.
