---
name: Security release boundaries
description: User-approved scope for the isolated test-route security hotfix
---

The user approved main as the hotfix base because it adds only documentation
after the publication marker; the actual live deployment Git SHA remains
unverified. Do not represent a publication-marker commit as verified deployed code.

**Why:** the deployment metadata did not expose a Git SHA, and the user explicitly
approved this fallback rather than including feature branches.

**How to apply:** keep this release isolated. No merge or publish without approval.
The user will approve only the additive book_instructions table in the Publish
schema diff. Never treat that as permission to apply database DDL directly.

The user subsequently approved development restart (existing startup index DDL
expected to be no-op), disposable smoke-test records and their cleanup. This is
not permission to publish or to mutate production.
