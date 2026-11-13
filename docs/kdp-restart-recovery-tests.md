# Isolated restart recovery regression tests

Run `node --test --test-force-exit tests/kdp-restart-recovery.test.mjs`
with the development database configured. Never run against production.

Five cases cover orphaned uploading/pending/awaiting_asin, resumed status URL
returning an ASIN, repeated sweeps, terminal states and absent bridge config.
All five pass (Node reports six tests including the parent).

The real recovery implementation and Drizzle queries execute against
session-local temporary tables on one dedicated connection. The search path
is restricted to pg_temp; defaults and public sequences are not copied.
The transaction is rolled back and temporary objects disappear on disconnect.
No persistent schema or application records are changed.

A loopback HTTP server supplies the fake KDP bridge. The bundled test module
replaces bridge configuration without changing workspace environment settings.
Notifications are captured in memory to isolate the known notification schema
mismatch; email and secret access fail if unexpectedly invoked. No AI or real
KDP calls occur. This verifies recovery and notification intent, not delivery
through the currently mismatched notification table.
