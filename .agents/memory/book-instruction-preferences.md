---
name: Book instruction preferences
description: User requirement for opt-in, customizable per-book instructions and agent behavior.
---

Each book project must offer persistent Book Instructions, customizable by the author, with the suggested baseline offered as an option. Apply the author's saved selection to that project's writing agents, not globally.
**Why:** The user explicitly requested project-specific instructions and a baseline selected by user preference.
**How to apply:** Never enable the baseline automatically, replace custom instructions silently, or carry another book's instructions/history into the current project. Disabling should preserve text for reuse.

Use request-isolated context when injecting instructions into shared AI services, including provider retries and multi-stage generation.
**Why:** Singleton service state can leak one author's private creative rules into another request.
**How to apply:** Resolve project ownership and saved preferences server-side before AI work. Test concurrent books and propagate the original book brief to all generation stages.

Use a fixed request-start snapshot through a generation, including detached in-process jobs. Edits and disabling apply to the next request, not to running stages.
**Why:** Changing writing rules halfway through a manuscript produces inconsistent output; disabling cannot retract requests already sent to a provider.
**How to apply:** If resumable jobs are introduced, explicitly persist/version their instruction snapshots rather than resuming with today's preferences. Private author rules must not be automatically injected into reader or shared-session tools without a permission design.

The domain-only release and feature work share a development database even when their Git branches differ.
**Why:** Switching branches does not undo schema changes; a later Publish compares development and production schemas.
**How to apply:** Recheck the schema diff for the domain release after any feature-table additions; do not assume a domain-only branch implies a schema-free deployment.
