# Read-only database monitor review

No monitor behavior, thresholds, queries, configuration, or schema were changed.

## Observed warning

The production revision for the WebSocket release logged, at
2026-11-14 04:21:43.132 UTC:

> Database Health CRITICAL: 11 slow queries in last 5 minutes

The revision-scoped telemetry returned the complete entry. It identifies the
slow-query-count trigger, not an outage or pool exhaustion. The provider labels
it ERROR although the application uses `console.warn`.

## What triggers it

`server/enhanced-db-monitoring.ts`, `DatabaseMonitor`:

| Measurement | Warning | Critical |
| --- | --- | --- |
| Executions taking strictly more than 100 ms in the last five minutes | 6–10 | 11 or more |
| Active / currently allocated pool connections | >75% | >90% |
| Connections waiting | 1–5 | 6 or more |

Only the latest 50 slow records are retained. Duration samples for each query
category are otherwise unbounded. Failed executions also count if slow.
The wrapper measures `db.execute`, not every ORM query or other connection.
Elapsed time includes connection/network/waiting overhead, not just SQL execution.

The utilization denominator is allocated connections, not the configured maximum
of 10: one busy connection out of one allocated can look like 100% utilization
even with spare capacity.

The warning occurred almost exactly five minutes after monitoring initialized.
Startup applied its 17 existing performance indexes successfully. Five explicit
slow CREATE records (200–499 ms) were visible, so startup work plausibly affected
the initial window. There is insufficient evidence to attribute all eleven slow
executions to startup or to claim cold connections caused them.

## Frequency and cost

| Mechanism | Frequency | Added database queries |
| --- | --- | --- |
| Passive monitor in `createMonitoredDatabase` | Every 5 minutes per process | **0/hour**; 12 in-memory checks/hour |
| Admin health, performance, live-query endpoints | On request | 1 each/request |
| Standalone Database Monitoring auto-refresh panel | Three probes every 5 seconds | **2,160/hour/open panel**, plus initial 3 |
| Embedded owner database panel | Manual refresh | 0 until requested; 3 per refresh |
| Service-status page | Every 30 seconds | 120/hour/open page |
| Alternate optimized-database checker | Would run every 60 seconds | Not initialized by current repository callers |

The monitor in `server/db.ts` wraps the pool and reads its counters. It does not
send periodic SQL. The explicit health endpoint has separate latency thresholds:
over 200 ms warning, over 500 ms critical.

Relevant sources: `server/enhanced-db-monitoring.ts`,
`server/database-health-api.ts`, `server/db.ts`,
`client/src/pages/DatabaseMonitoringDashboard.tsx`,
`client/src/pages/PlatformOwnerDashboard.tsx`,
`client/src/pages/service-status.tsx`, `server/routes.ts`.

## Recommendation — not applied

Keep the cheap passive five-minute monitor. Reducing its frequency saves no
database queries and reduces visibility.

Separately, make its alerts more representative: account for startup work,
require sustained slow-query degradation rather than eleven >100 ms samples,
and calculate pool saturation against configured capacity plus queue pressure.
Choose latency thresholds from measured normal timings rather than guessing a
new cutoff.

For actual query cost, keep active probes on demand, including the standalone
monitoring panel. Its automatic polling can add network round trips and keep
database compute awake. No measured billing impact was established by this review.
