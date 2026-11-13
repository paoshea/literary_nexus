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
