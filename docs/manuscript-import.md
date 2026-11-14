# Whole manuscript import

## Release scope

Branch `manuscript-import` starts from the published optional-tag fix
(`f8ac5f3f`), not the older main tip. It does not merge or publish either branch.

- Create the book first, then use **Import Manuscript** in its editor.
- Supports UTF-8 `.md`, `.markdown`, and `.txt` up to 2 MiB and 500 chapters.
- Preview full chapter text, word counts and titles before confirming.
- Automatic splitting prefers chapter labels, then multiple level-one headings,
  then level-two headings. Manual modes select H1, H2, chapter labels, or one
  chapter. Headings inside fenced code are not split.
- Front matter and headings remain in imported content. Line endings and a UTF-8
  BOM are normalized for chapter text; the private archived source retains them.
- Edited titles are validated server-side. Existing chapters are never replaced.
  Chapter numbers append after the current maximum.
- All imported chapters are unpublished, regardless of submitted flags. The
  owner-only HTML viewer includes both drafts and published chapters; it does
  not change publication state. PDF/Astro exports remain published-only.
- Misleading file controls were removed from Create Book and replaced with
  instructions for the actual import flow.

## Persistence and safety

Preview is read-only. On confirmation, the original text is saved privately in
App Storage, using the existing environment and hashed-owner prefixes:
`user-uploads/development/<owner-hash>/...` or
`user-uploads/production/<owner-hash>/...`.
Authenticated `/api/uploads/...` links retrieve only the current owner's source.
No public URLs, local-disk fallback, or migration of legacy files is used.

The server reparses the source, locks the book and its existing chapters, checks
a chapter-revision fingerprint, and inserts the whole import in one transaction.
A stale preview receives 409 and must be reviewed again. Matching retries are
idempotent, including a lost response after a successful commit.

If an insert fails before commit, the transaction rolls back and its staged
source is deleted. If commit outcome is uncertain, the source is retained rather
than risk deleting a successfully imported manuscript's backup. A cleanup
failure is logged without manuscript content; it may leave an orphaned private
source, not partial chapters.

New endpoints require the authenticated owner, not an admin override or a
supplied user ID. Anonymous requests receive 401 and other owners receive 404.
Preview responses are private/no-store. Markdown raw HTML is escaped, TXT is
displayed as text, and HTML runs in a script-disabled iframe. A restrictive
content policy blocks scripts and external images; no remote assets are fetched
from a manuscript. Existing public-reader authorization is unchanged.

There are no schema changes, AI requests, email sends, or automatic publishing.
Production book 79 and its files are not altered by this release.

## Automated coverage

- `tests/manuscript-import.test.mjs`: parser preservation and rejection rules,
  environment/owner-separated storage, real temporary-table API imports, empty
  state, ownership, unpublished state, append numbering, retries, stale previews,
  HTML escaping, storage failures, and rollback/source cleanup.
- `tests/manuscript-import-ui.test.mjs` launches the rendered UI tests under
  `client/src/tests/`: UTF-8/BOM/CRLF preservation, edited titles, duplicate-click
  prevention, correct query invalidation, conflict and retry behavior, file/mode
  resets, inert preview content, sandboxed viewer, empty state, existing export
  actions and listing badges.
- Existing header mobile tests now check the viewer's two responsive action
  groups (private HTML and published PDF) rather than the removed three-group
  markup.

Temporary tables copy the real development schema shape, with temporary
sequences. Those tests make no persistent database writes and mock App Storage.

## Verification results

- All 46 routine suites passed. The subsequent dialog-only contrast correction
  passed all eight targeted UI tests, including real computed colors in light,
  Blue Hour and Dark Premium. Functional logic was unchanged by that correction.
- Server/shared type-check passed. Client type-check reports the same 12
  pre-existing errors in club-events-manager, author-analytics and
  reading-wrapped; none in changed files.
- Final production build passed. Schema comparison is empty.
- One disposable normal development account completed the full signed-in flow:
  empty draft view; Markdown preview with front matter and fenced heading;
  edited title; import three unpublished chapters; reload; private viewer;
  TXT append as chapters four/five; original-source downloads compared
  byte-for-byte; invalid PDF rejection; desktop and 390px layouts.
- Original source files survived reload and were retrievable only after
  authentication. Anonymous private-preview and source requests returned 401.
  Other-owner rejection is covered by the real temporary-table API tests.
- Cleanup removed one user, one book, five chapters, one welcome notification,
  one session and both exact development App Storage objects. Read-back found
  no remaining user references across 171 tables, no remaining chapters, and
  neither source object. Temporary credentials were removed.
- Mail transport was mocked and paid providers blocked during smoke testing.
  The normal `npm run dev` workflow was restored; `.replit` is unchanged.
- No merge, publish or production data changes were performed.

Source headings deliberately remain in chapter content, so an imported heading
may repeat its chapter title in the full preview. Titles can be edited during
preview or afterward without changing the source backup.
