---
name: Notification compatibility
description: Why notification repairs preserve the live database rather than converting IDs.
---

Preserve existing integer notification IDs and adapt legacy callers in code.
Do not convert the live notification ID column to varchar as schema cleanup.
**Why:** The user explicitly chose compatibility with development/production,
which contain live data, instead of a destructive type migration.
**How to apply:** Keep proposed schema migrations separate from compatibility
repairs and obtain explicit authorization before changing persistent database
objects. For isolated regression tests, relocate sequence defaults and foreign
keys into temporary objects; a transaction rollback alone cannot undo a public
sequence advance.
