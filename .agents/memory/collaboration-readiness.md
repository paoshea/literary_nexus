---
name: Collaboration readiness
description: Why WebSocket handshake success must not be presented as a functioning document editor
---

Validate actual persistence and the browser message protocol before describing
document collaboration as working; a successful 101 upgrade is not sufficient.

**Why:** During development verification on 2026-11-14, the declared
`collaborative_documents` and `document_collaborators` tables did not exist in
the database, while the legacy editor page sent a different message protocol
from the document service. Mocked storage tests could pass despite those gaps.
Production table existence was not checked. Recheck these facts before relying
on them in future work.

**How to apply:** Keep routing-only repairs separate from persistence/editor
repair. Verify real owner/editor updates and readback, not just socket connection
or fail-closed responses for unknown documents. Do not silently provision missing
tables to make a smoke test pass.

The user confirmed that the legacy live document editor is not functional and
should be described as coming soon. Co-reading is a separate, working feature
and must not be disabled with that editor.

**Why:** The user explicitly requested that distinction; a broad “collaboration”
feature gate would incorrectly hide working co-reading.
