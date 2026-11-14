# Private preview and internal-link audit

## Preview

The manuscript remains in a script-disabled sandbox. A prominent **Open full private
draft in a new tab** link uses the existing authenticated, owner-only HTML endpoint,
with `target="_blank"` and `rel="noopener noreferrer"`. A **Scroll inside the manuscript**
hint immediately above the iframe explains the embedded scrolling and the full-page
alternative. The iframe references this hint with `aria-describedby`.

No stored chapters, manuscript imports, database schema, or access controls were changed.
The `/book-viewer/:bookId` alias now reads its book parameter correctly instead of
silently leaving the preview query disabled.

## Link repairs

`client/src/lib/legacy-app-links.ts` documents the exact compatibility redirects.
They redirect into the existing router; they do not bypass destination authorization.

| Area | Repair |
|---|---|
| Book links | `/book/:id` opens the reader; `/books/:id/chapters` opens the editor |
| Author collaboration | `/book-collaboration/:id` opens `/book-collaborate/:id` |
| Book community | Opens the shared community forum; there is no separate per-book forum |
| Messaging | Registers `/chat/:userId/:bookId` and `/chat/:userId`, matching the existing Chat consumer; `/chat` opens the conversation selector |
| Messaging content | Hoists the peer-name helper so existing message threads no longer crash during rendering |
| Offline library | Registers `/mobile-reader/:bookId`, which supplies the reader's existing parameter; online metadata and chapters are fetched separately rather than assuming metadata includes chapter text |
| Library | Deduplicates books returned by both the catalog and owner endpoints |
| Renamed tools | Writing, generation, self-publishing, chapter collaboration, analytics and library aliases resolve to their existing canonical pages |
| Authentication | Older login/signup spellings redirect to the existing auth pages |
| Landing information | Feature information links to the public About page rather than a nonexistent pricing-details page; no new public paid-plan screen |
| Live editing sessions | Links explicitly say Coming soon and open the already-paused live-document page; co-reading unchanged |
| Campaign creation | Returns to the existing marketing list |
| Missing campaign detail/edit screens | Actions disabled and labeled Coming soon |
| Missing creator profile screen | Action disabled and labeled Coming soon; no creator ID is incorrectly treated as a user ID |
| Missing collaboration metric drill-downs | Removed broken click handlers; summary explains detailed reports are coming soon |

## Verification and limits

- `node --import tsx scripts/audit-app-links.mjs`: 439 production client source files,
  878 internal navigation references, 246 route declarations, zero unresolved destinations.
- The scan checks JSX links, navigation configuration and common navigation calls,
  including literal branches and template-literal paths. It recognizes documented
  redirects and paused-feature notices; API, download and static-asset URLs are excluded.
- This is not a guarantee about runtime-generated URLs, record existence, role-specific
  access, or the functionality of every destination. A valid route may correctly return
  an authorization or missing-record state.
- `tests/app-link-routing.test.mjs` adds the audit and route/parameter regressions to
  the routine test runner.
- `client/src/tests/manuscript-import-ui.test.mjs` verifies the hint, new-tab security
  attributes, script-disabled sandbox, legacy URL and read-only preview requests.
- `tests/link-destination-content.test.mjs` covers existing chat threads, mobile chapter fetching and library deduplication using local fixtures.
- `npm test`: all 51 routine suites passed. Server type-check and production build passed.
- Client type-check: 12 existing errors in club-events-manager, author-analytics and
  reading-wrapped; no new errors in changed files.

No publish was performed. The new fixes branch must be retained until merged.
