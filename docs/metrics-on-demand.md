# On-demand owner metrics

## Runtime policy

- Both metrics collectors are disabled in production, regardless of configuration.
- Development timers require **both** `NODE_ENV=development` and
  `ENABLE_BACKGROUND_METRICS=true`. The flag is absent/off by default; this change
  does not set it in any environment. Tests/other environments never start them.
- The comprehensive collector's former initial timer and activity-buffer timer
  are removed. Its opted-in development timer checks the same snapshot cache.
- The legacy real-time engine is retained only as an opt-in development tool.
  Its sample fields are explicitly listed in its payload.
- No database migration, new table, persistent schema setting, email, or AI call.

## Manual refresh, caching and authorization

The owner dashboard defaults to Live Mode off. Loading the page or enabling
cache polling sends GET requests only. These read in-memory snapshots, including
expired snapshots, and **never** initiate database collection.

`POST /api/platform-admin/metrics/refresh` is the only owner-dashboard collection
trigger. A successful snapshot is reused for 15 minutes. Manual refresh does not
bypass a fresh cache. Concurrent refreshes share a single promise. Every
successful snapshot contains the overview, users, content, system and live data,
so the five existing GET endpoints cannot start independent collections.

All six endpoints require a session user with `platformRole=platform_owner` or
`isPlatformAdmin===true`: anonymous requests receive 401, ordinary users 403.
HTTP responses are private/no-store; the cache is server-side, not a public CDN.

The displayed last-updated time comes from the server's last successful
collection, not page load or a button click. Expired snapshots remain visible
with a stale notice. Failure leaves both the previous snapshot and its timestamp
intact, returns 503, increments the failure count once per collection, and displays
a real error. Five consecutive failures block further refreshes for one minute.
This circuit breaker uses timestamps, not another timer.

**Scope of guarantees:** cache and single-flight are per application process.
An autoscaled second instance has its own cache; a restart loses the snapshot.
No claim of cross-instance shared caching or distributed single-flight is made.
After restart, GET returns an empty snapshot until an admin manually refreshes.

The embedded database diagnostic panel is separately manual-only on this page;
its own Refresh button still runs its existing diagnostic endpoints. Its standalone
page is unchanged. Revenue drill-down remains a separate admin-only endpoint,
not polled by this dashboard; `includeStripe=true` remains explicit opt-in.

## Query timeout and failure handling

The new collector executes one SQL statement containing grouped aggregates and
subqueries, on one borrowed connection inside `BEGIN READ ONLY`.

- `SET LOCAL` via `set_config` establishes PostgreSQL `statement_timeout=12000`
  and `idle_in_transaction_session_timeout=15000`.
- PostgreSQL itself cancels an overdue statement. There is no `Promise.race`
  that leaves an unrestricted query running.
- Each driver operation also has a 15-second network timeout. Any failure
  destroys that connection rather than returning it to the pool. Disconnect
  rolls back the read-only transaction; settings never leak to another borrower.
- Success commits and releases normally. Pool acquisition retains the existing
  15-second connection timeout.
- Query failures are not converted to zeros or cached as successes. The entire
  snapshot succeeds or fails; no misleading partial snapshot is published.

## Real fields versus removed sample values

Real values (at collection time, per instance where applicable):

| Fields | Source/meaning |
|---|---|
| Total users, books, chapters | Actual row counts |
| Today's/week's signups and content | `created_at` filters; today starts at midnight UTC |
| Founding members | Accounts flagged founding author or reader |
| Active users | Distinct user IDs in reading sessions UNION writing timers in the last seven days; zero stays zero |
| User tiers, book statuses, top authors | Database grouped counts and computed percentages |
| Writing-session words | Sum of actual session words recorded today |
| Chapter snapshot words | Sum of snapshot words added today, kept separate from session words to avoid double-counting overlapping sources |
| Active writing sessions, reading sessions, comments, bookmarks | Actual filtered counts |
| Recorded revenue / subscription conversions | Existing successful-payment and completed-sale records / new active subscriptions; not live Stripe verification |
| Collection duration | Measured elapsed time including connection acquisition and aggregate query; not general API latency |
| Uptime, resident memory, process CPU counters, Node version | Node process measurements |
| Pool total/idle/active | Actual pool counters, not database-wide connection counts |

Hidden/removed from the owner dashboard and its cached snapshot:

- Hard-coded 5.2% growth and signup/book counts incorrectly presented as
  percentage changes.
- Invented active users (15% of total, or substituting signups for activity).
- Estimated chapter word counts (500 words/chapter).
- Random engagement predictions, arbitrary forecast confidence and fixed
  future growth multipliers.
- Invented API latency, request rate and error rate.
- Random/fixed connection-pool values.
- Unsupported “healthy” / “all operational” claims for API, AI, email, uploads
  and WebSockets.
- The arbitrary 200-member capacity/remaining-spots display.
- Misleading live badges and a fabricated 30-day analytics retention setting.

The opt-in legacy development engine is **sample data**, not production
telemetry: its predictions, estimated revenue, health status/response/error rate,
CPU/memory usage percentages, request rate and processing rate are listed in
`sampleDataFields`. Its “active users” is a user-analytics row count, and active
sessions may use a fallback estimate; it is not used by the owner dashboard.

## Estimated load

Per continuously running instance, assuming successful collections:

| Scenario | Before | After |
|---|---:|---:|
| Comprehensive background collector | 2,760–2,880 SELECTs/hour | 0 |
| Legacy five-second background engine | About 6,480 SELECTs/hour | 0 |
| No dashboard/manual refresh | About 9,240–9,360 SELECTs/hour across those collectors | 0 |
| Five-second cache polling | Previously at least 16,560–17,280 additional SELECTs/hour for the live endpoint alone | 0 |
| Repeated manual refreshes | Each request collected | At most about four collections/hour per warm instance, spaced 15 minutes apart |

Each new collection sends four SQL commands: BEGIN, session-local configuration,
one aggregate SELECT, COMMIT. Thus sustained manual refresh is about four data
SELECTs/hour (16 total commands/hour). The aggregate statement still contains
multiple table scans; this is not a claim that consolidation alone reduces CPU
by the SQL round-trip ratio. The major saving is eliminating background work
and reusing snapshots. Restarts, new instances and failures affect these estimates.
Other application workers and separately requested diagnostics are excluded.

## Committed verification

`tests/metrics-on-demand.test.mjs`, automatically included in `npm test`:

1. Neither collector schedules timers in production (even with flag true);
   development must explicitly opt in.
2. Concurrent refreshes share one promise; cache TTL and passive reads are honored.
3. Failures count once, preserve last success and timestamp, and circuit-break.
4. Actual registered owner routes return 401/403 appropriately; cache polling
   never collects and concurrent HTTP refreshes perform one collection.
5. Network/query failures destroy the connection instead of recycling it.
6. Real development PostgreSQL cancels `pg_sleep` with SQLSTATE 57014; connection
   settings reset; the actual snapshot SQL succeeds inside a read-only transaction.
   This test performs no DDL or data writes and closes its dedicated pool.
7. Dashboard source contract: Live Mode off, manual POST, server timestamp,
   no displayed sample API figures, embedded diagnostics manual-only.

No production data writes, paid calls, email or persistent test records.

### Verification results

- Full `npm test`: **191 tests across 19 suites passed**.
- `npm run check` (server/shared): passed.
- `npx tsc -p tsconfig.client.json`: 21 pre-existing errors in nine files,
  all byte-identical to the base for this branch. No errors in changed files.
  Affected files: `club-events-manager.tsx`, `desktop-sidebar.tsx`,
  `dynamic-upgrade-prompt.tsx`, `author-analytics.tsx`, `author-gamification.tsx`,
  `book-reader.tsx`, `free-tier-analytics.tsx`, `photo-story-sharing.tsx`,
  `reading-wrapped.tsx`.
- `npm run build`: passed; existing large-bundle/dynamic-import warnings remain.
- Publish schema comparison: empty, no statements or warnings.
- Development workflow restarted successfully; `/api/health` returned 200.
  No automatic metrics collection appeared in its startup observation.
- The anonymous mobile preview loaded the landing/sign-in experience.
  **The signed-in owner dashboard was not browser-tested**; its routes and cache
  behavior were exercised by HTTP integration tests and its UI contract by a
  source regression test. No sign-in, email or paid-provider flow was exercised.
