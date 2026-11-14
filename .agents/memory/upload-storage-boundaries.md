---
name: Upload storage boundaries
description: User-required isolation and legacy-file handling for the shared App Storage bucket.
---

Development and production share the default App Storage bucket. Separate
environment prefixes are mandatory; development cleanup must never touch
production files. Files must stay private and downloads must authenticate the
signed-in owner. Delete disposable smoke-test objects afterward and confirm
cleanup.

Leave existing files in `uploads/chapters` untouched; do not migrate them
without further authorization.

**Why:** The user explicitly required these boundaries when creating the bucket.
**How to apply:** Use exact test-object keys for cleanup, not bucket-wide deletion.
Do not treat a workspace file count as a production runtime file count.

For large production audits, persist bounded results to an ignored private
working directory within the same tool call rather than relying on notebook
variables across calls.

**Why:** the execution notebook exhausted its checkpoint memory during a broad
table inventory even after row projections were bounded. SQL reads and file
writes had completed before the memory error reset its variables.

**How to apply:** verify saved files before retrying a reported failure. Keep
full exports out of Git/deployment and transfer them only to the approved
private App Storage prefix; commit counts/checksums, not raw account rows.
