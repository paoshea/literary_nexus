---
name: Owner metrics policy
description: Why platform metrics are on demand and the scope of the caching guarantee
---

Production platform metrics must not collect automatically. Development collection
must be explicitly opted in and off by default. Owner-dashboard polling reads the
cache only; manual refresh reuses a fresh snapshot for 15 minutes.

**Why:** the user approved eliminating unnecessary database load from two automatic
collectors and repeated dashboard polling. Placeholders must not appear as real
measurements.

**How to apply:** keep collection separate from cache-read endpoints. Do not restore
background collection to populate an empty dashboard. Clearly label stale/empty
snapshots and failures rather than substituting zeros or sample numbers.

The cache/single-flight guarantee is per application process, not distributed
across autoscale instances. Process restarts intentionally lose cached metrics.

**Why:** this code-only implementation adds no persistent schema, cache service or
distributed coordination. Do not describe its savings as a global query limit.

**How to apply:** any later distributed cache should be a separate deliberate change;
retain owner-only access and read-only, bounded database collection.
