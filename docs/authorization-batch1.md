# Authorization batch 1

Branch: `fix-authz-batch1`, based on main `1f2d01e6`.
No merge or publish. No production queries, writes, emails or paid-provider calls
were used to implement or test this batch. No schema, migration or startup DDL changes.

## Implemented policy

* Family Book is the existing photo story with ID 12, not any story with a matching
  editable title. Any of the four stored boolean flags qualifies: founding author,
  founding reader, founding member, lifetime membership. A membership number alone
  does not. Platform-admin status alone does not bypass this rule.
* Anonymous/non-founding Family Book reads return 404, writes 403. This applies
  before side effects to photo-story/quote-book aliases, quick quotes, reactions,
  Family Book feeds, repository exports/downloads/previews.
* Founding non-owners can read and append quotes, not replace/delete other quotes,
  change ownership/settings/collaborators, share the book publicly or delete it.
  New contributor identity is server-stamped. Unchanged metadata from existing
  clients is accepted; modified metadata is rejected.
* The owner must also qualify as founding. Existing owner quote-edit paths remain;
  deleting the whole Family Book or using public-sharing/move-to-community routes
  is denied even for the owner. Empty-book cleanup excludes the Family Book.
* Photo-story lists use the same four-flag policy. Personal story search retains
  its owner filter when search text and template filters are present.
* All new signups intentionally keep their existing founding/lifetime access.
  No signup, entitlement or Stripe policy was changed.

## Book access

* Book ID/ISBN reads, chapter reads/lists and manuscript exports have a central
  authorization fence installed after session setup and before content handlers.
* Authors and stored platform administrators can read their drafts/private books.
  Public readers see published/public books and published chapters only.
  Published organization-only books require actual organization membership.
* Full manuscript exports can include unpublished chapters, so they are limited
  to the author/platform administrator, not public readers.
* Review mutations require a stored platform administrator or an owner/admin of
  that book's organization. Membership in a different organization is insufficient.
  Submission history is restricted to the author or an authorized reviewer.
* Chapter updates cannot reassign the parent book or IDs.
* Book list/search filters respect visibility; global search and autocomplete
  expose only published/public books and chapters. Global author search returns
  public identity fields, not passwords, email addresses, tokens or account flags.

## Other authorization gaps closed

* The onboarding role endpoint accepts only the author preference; supplied tier,
  platform/admin and founding flags return 403. It no longer resets an existing
  tier or platform role. Both onboarding callers send only the author preference.
* `/realtime-ws` now reuses the HTTP session-cookie verification and Passport
  session middleware. A client-provided user ID or role cannot authenticate it.
  Subscriptions check content access, including founding membership for Family
  Book. Public readers cannot join editing sessions; Family Book generic
  collaboration edits are disabled in favor of its guarded HTTP contribution path.
* Unrecognized real-time channels fail closed. Existing clients using unsupported
  channel names may need explicit, resource-scoped authorization added later;
  they must not regain unrestricted subscriptions.
* Family append and quick-quote saves use a JSONB compare-and-swap update. A stale
  snapshot gets 409 rather than replacing quotes added since it was read.
  Existing owner editing paths are not claimed to have full concurrent-edit
  conflict resolution.
* Private quote text is no longer logged in either quote-add endpoint.

## Automated verification

`tests/content-authorization.test.mjs` is automatically discovered by `npm test`.
It exercises the real middleware over HTTP, extracted real route handlers with
isolated storage doubles, real search-query construction (without executing SQL),
and the real real-time-manager connection handlers with an isolated socket adapter.
It covers the four flags, forged identity/privileges, anonymous/non-member status
codes, append-only behavior, stale saves, no unauthorized writes, private/draft
reads, organization review scope, chapter reparenting, list filtering, onboarding
privileges, SQL owner filters and public search projections.

The new tests create no database records and call no email or AI service. Existing
routine suites include their established isolated/temporary database fixtures.
These tests do not substitute for a signed-in browser check or a real-cookie
WebSocket handshake through the deployment proxy.

Results:

| Check | Result |
| --- | --- |
| `npm test` | PASS: 221 tests, 20 routine suites |
| New authorization suite | PASS: 30 tests |
| Server/shared type-check | PASS |
| Client type-check | FAIL: the same 21 audited errors in 9 unchanged files; none in the two modified onboarding files |
| Production build | PASS; existing large-bundle warning |
| Whitespace/diff check | PASS |
| Schema files/migrations | Unchanged from main |

After the user approved the development restart, the signed-in browser/proxy
checks passed with disposable fixtures and an outbound email/provider guard.
The owner-dashboard check used a disposable owner surrogate, not the real owner's
session. See `authz-abuse-and-dependencies-2026-11-13.md` for the production
read-only abuse review, per-flow smoke results, cleanup and dependency proposals.

## Deferred, deliberately unchanged

* Contact email change: the selected address is hello@milagro-nexus.com, with the
  existing Gmail sender retained and Reply-To changed unless send-as is verified.
  Gmail alias configuration was **not checked** in this authorization batch.
* Seed-removal dry-run/backups: no deletion, reassignments or exports performed yet.
  Preserve all Family Book quotes and real-user content. Before deletion, inventory
  every dependency and provide exact per-table delete/keep/reassign counts and a
  backup under `user-uploads/production/backups/seed-removal/`.
* Recommendation author-column and writing-duration bugs remain separate from
  this authorization-only batch. No placeholder counters or UI cosmetics changed.
* The audit's 21 existing client type errors remain outside this branch's changes.
* No change to production schema or access flags is required to deploy this code.
  No live schema comparison or Publish preview was run for this batch.
