# Collaboration authorization fix

Branch: collaboration-authz-fix, based on main ed0c09ae (post-recovery checkpoint).
No schema changes. The original contribution-books audit is included unchanged.

## Shared policy

Signed-in book owner: read, contribute, edit, delete entries, manage members, moderate.
Stored editor: read, add and edit/delete entries, but not moderate or manage members.
Stored contributor: read, add, edit/delete their own entries only.
Stored viewer: read only. Unknown roles and unrelated users: denied.
Photo member permission flags may further restrict adding/editing.
Anonymous users: denied. No client role, public flag, admin flag or identity header grants membership.

Read denial is 404; write denial is 403; anonymous ordinarily 401.
Family Book retains its prior founding-only 404/403 fence and append-only non-owner behavior.
Existing Family Book owner/moderation restrictions are not broadened.

## Confirmed route inventory

These first-registered handlers had authentication but no object-level check.
Before this fix an unrelated signed-in user knowing IDs could reach the described operation.
The new middleware runs before duplicate registrations as well.

| Route | Operation | Previous unauthorized capability |
|---|---|---|
| POST /api/photo-books/:id/invite | Create | Insert invitation to someone else's photo book |
| PUT /api/photo-books/:id/collaborators/:user | Update | Change another book's collaborator role |
| POST /api/photos/:id/approval | Update | Approve/reject another book's photo |
| GET /api/photo-books/:id/photos/search | Read | Reach search without membership; existing helper incorrectly interprets book ID as user ID |
| POST /api/photos/:id/tags | Update | Tag another book's photo |
| DELETE /api/photos/:id/tags | Delete tags | Remove another book's tags |
| GET /api/photo-books/:id/tags | Read | Read another book's tags |
| POST /api/photo-books/:id/photos/bulk-tag | Update | Change arbitrary photo IDs, including another book's |
| GET /api/photos/:id/metadata | Read | Read another photo's metadata |
| POST /api/photos/:id/suggest-tags | Read/derive | Obtain suggestions from another photo's metadata |
| GET /api/photo-books/:id/photos | Read | Read photos in another book |
| POST /api/photo-books/:id/photos | Create | Add photo metadata to another book; supply approval fields |
| POST /api/photos/:id/comments | Create | Comment on another photo |
| GET /api/photo-books/:id/collaborators | Read | Read another book's members, including returned profile fields |
| GET /api/photo-books/:id/pending-approvals | Read | Reach another book's queue; also passed a string to the user-ID overload |
| GET /api/quote-books/:id/comments | Read | Read ordinary private quote-book comments |
| POST /api/quote-books/:id/comments | Create | Add ordinary private quote-book comments |

Family Book already had a central founding gate; the ordinary quote books did not.
None of the above permissions were demonstrated by attacking production.

Additional photo stubs now receive the same gate: POST /api/photo-books/upload;
PATCH /api/photo-books/photos/:id; DELETE /api/photo-books/:id;
POST /api/photo-books/:id/share and /export. Their pre-existing simulated/no-op behavior
was not implemented in this authorization batch.

Quote aliases also covered: GET/PUT/DELETE /api/photo-stories/:id;
PATCH move-to-community; PUT quote edit; POST quote approve/collaborators/share/export;
DELETE photo-story quote; POST quick-quotes/quotes-direct; all photo-story reaction
reads/writes and per-quote reaction writes. Existing owner checks remain for management.
Published-story reaction reads now use the correct published-story column, not the
same-numbered private photo story; they also require authenticated book access.
Requests supplying both reaction target types are rejected.

## Consistency corrections

* Quote collaborators now see their permitted books in the photo-story listing, including filtered lists.
* Photo-book listing includes valid stored collaborator memberships.
* Whole-story UI saves and per-quote edits share the same membership and entry-ownership rule.
  Non-owner saves cannot replace collaborator lists, change attribution/approval, or edit/delete others' entries.
* New entries receive server-stamped attribution. UUID and numeric quote IDs work across edit/delete/approve/reaction routes.
* Explicit quick-quote targets admit permitted collaborators, not only owners.
* Direct quote addition uses authorized storage and optimistic concurrency instead of fragile localhost HTTP recursion.
* Quote subscription access uses the shared membership helper.
* Bulk operations authorize every photo and enforce its parent book.
* Contributor photo creates cannot forge approval; the book's stored review setting determines pending/approved.
* The pending-approval queue is owner-only and passes a numeric book ID to storage.
* Chapter invitation/assignment pages and deep links show Coming soon through the existing availability gate.

## Tests

tests/collaboration-authorization.test.mjs:
route matrix checks anonymous, unrelated, viewer, contributor, editor and owner against
38 concrete routes; denied requests never reach the handler. Actual handlers are also
exercised for whole-story writes, UUID edit/delete/approval and comment creation.
Additional cases cover cross-book bulk IDs, role escalation, forged attribution/approval,
revoked membership, whole-document ownership, and published-reaction alias isolation.
Existing content-authorization tests retain Family Book and private-book protections.
client/src/tests/collaboration-coming-soon.test.ts covers base and deep links.

All providers/mail are mocked or uncalled in these tests. No production mutations.
See the delivery summary for final full-suite/typecheck/build results and environment limitations.

## Verification results

* Focused authorization and availability tests: 41 passed, zero failed.
* All 56 routine suites were attempted (the standard runner stops at its first failure;
  remaining suites were run separately). 54 passed. `manuscript-import.test.mjs`
  and `upload-middleware.test.mjs` fail after their assertions because the unchanged
  App Storage initialization raises `A bucket name is needed to use Cloud Storage`.
* Server type-check passed. Client type-check reports 12 existing errors in unchanged
  `club-events-manager.tsx` (2), `author-analytics.tsx` (9), and `reading-wrapped.tsx` (1).
* Production build passed. Schema declarations and migration files have no branch diff;
  no migration command was run. This is not a fresh Publish schema comparison.
* Development restart was attempted with the existing smoke guard (mocked mail,
  blocked paid-provider traffic). Startup fails at the same App Storage bucket error,
  before listening; the screenshot is therefore blocked. The ordinary `npm run dev`
  workflow command was restored. No browser success is claimed.
* Unrelated Replit-generated temporary port-list changes in `.replit` are excluded
  from the commit. Deployment build/run settings were not changed.
