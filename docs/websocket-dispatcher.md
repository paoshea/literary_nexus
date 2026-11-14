# WebSocket routing batch

Branch: `websocket-dispatcher`, based on main `d7914e57`. Not published.

## Routing and authentication

One HTTP upgrade listener owns path dispatch:

| Path | Handler |
| --- | --- |
| `/realtime-ws` | RealTimeManager, document channels and co-reading invalidations |
| `/ws/collaboration` | RealtimeCollaborationService, document protocol |
| `/ws` | Existing Q&A/general handlers |
| `/main-ws` | Existing general ping/bullet-journal handler |
| `/analytics-ws` | Existing analytics handler |
| `/__vite_hmr` | Vite, development only, with `vite-hmr` subprotocol |

Application upgrades reuse the HTTP session-cookie verification, session store,
and Passport authentication before returning 101. Missing/invalid sessions receive
401; unknown paths receive 404. Session loading is bounded by an eight-second
handshake timeout (503); late completion cannot upgrade an ended socket.

The dispatcher records the verified identity on the request. Message-supplied
user IDs, roles, subscription tiers, and collaboration tokens cannot replace it.
Platform-owner analytics messages also require an admin/owner session.
The previously unused collaboration service is now registered, its unsigned JWT
decoder is removed, and document access/edit permissions are checked before
handling messages. Its legacy reading/Q&A commands are not enabled by this batch.

Vite's own upgrade callback is delegated, rather than installed as a competing
HTTP listener. Vite retains its token validation. The proxied browser connection
uses the browser's current host/port and the explicit HMR path. An explicit
server port also prevents the `localhost:undefined` fallback target.
Production cannot delegate to Vite.

Co-reading retains authoritative HTTP writes and polling fallback. After joining,
its existing shared WebSocket client subscribes to a membership-checked channel.
Chat/position writes broadcast a session-ID-only invalidation, causing immediate
query refresh. No message contents are broadcast to arbitrary channels.

## Verification

- Final full routine tests passed: **39 suites, 299 tests**, including all
  10 dispatcher/identity/document-permission regression tests.
- Server TypeScript passed.
- Client TypeScript retains 12 pre-existing errors: club-events-manager (2),
  author-analytics (9), reading-wrapped (1). No errors in changed client files.
- Production build passed.
- Publish schema comparison: `hasDiff: false`, zero SQL statements.
- No schema source or deployment/run configuration changes.
- Development ran under the existing smoke guard: mocked mail and blocked paid
  providers. The temporary workflow command was restored in `.replit`; the
  already-running guarded process was not replaced with an unguarded restart.

Automated regression coverage lives in `tests/websocket-dispatcher.test.mjs`:
five real network upgrade paths with signed session cookies (101), anonymous and
forged cookies (401), unknown paths (404), production HMR rejection, exclusive
development Vite delegation, session identity precedence, and document
owner/editor/viewer/outsider authorization using a mocked storage adapter.
`tests/content-authorization.test.mjs` retains its message-level identity and
Family Book restrictions under the new dispatcher registration.

## Two-account development smoke

Two normal accounts registered and logged in using genuine signed cookies.
Both received 101 on all five application paths; anonymous requests received 401;
unknown paths received 404. Forged collaboration identity fields did not replace
the cookie identity. Actual browser Vite HMR connected without the prior warning.
After removing a proxy-only port override, local Preview also logged
`[vite] connected`, and a token-authenticated upgrade through the development
proxy returned 101. The generated Vite client has a defined fallback port.

Both accounts joined a disposable co-reading session. A's chat appeared for B
after a `co_reading_updated` frame; B's reply likewise appeared for A. Position
updates also emitted an invalidation. Screenshots and frame capture confirmed
these were WebSocket-triggered updates, not just polling.

### Blocked: positive document editing

**Do not mark live document editing as verified.** Development does not contain
`collaborative_documents` or `document_collaborators`, despite their declarations
in shared/schema.ts. Therefore the owner/editor edit-and-database-readback smoke
could not run. No tables were created. Denying an unknown document is inconclusive
as a live authorization test because missing-table errors also fail closed.
The automated permissions test uses mocks and is not a substitute for this smoke.
Production table existence was not investigated in this batch.

The legacy `/real-time-collaboration` page also uses a different protocol:
`/ws` with `join_collaboration`/`live_edit`, rather than the document service's
`join_document`/`collaborative_edit`. No functioning editor UI was verified.
Repairing that feature requires a separately scoped persistence/protocol decision;
a successful 101 handshake does not establish that the editor works.

### Cleanup

Exact-ID cleanup removed both accounts, both sessions, their two welcome
notifications, the disposable book, co-reading session, two participant rows,
and six message/system rows. Readback and text/JSON residual scans found none.
Both authenticated browser sessions subsequently returned 401 and were closed.
No production records, emails, or paid AI calls were used.

Two pre-existing observations were not broadened into this routing batch:
joining through the HTTP setup and page can add duplicate system join messages;
deleting the session during cleanup while its page was open exposed a missing
client not-found guard.
