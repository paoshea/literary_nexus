---
name: Development smoke-test network safety
description: Runtime constraints when blocking mail and paid calls during development tests
---

When guarding development smoke tests against outbound email and paid AI calls,
allow the internal database proxy host `helium` as well as legitimate auth/database
traffic. The database driver can use this local HTTP/WebSocket proxy.

**Why:** blocking that internal host makes the Neon driver fail and can cause
misleading secondary connection errors, even though the database itself is healthy.

**How to apply:** fail closed for email/provider traffic, but verify the internal
database path before browser testing. Keep test-only network guards out of
deployment configuration and restore the ordinary workflow command afterward.
