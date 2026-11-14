---
name: Calendar deadlines
description: Writing-goal deadlines represent calendar days, not instants.
---

Writing-goal deadlines must remain calendar dates throughout input, storage
and display, including America/Costa_Rica. Interpret legacy midnight timestamp
strings by their date component, not by converting the instant to local time.

**Why:** UTC-midnight input displayed in Costa Rica shifted the deadline one
day earlier. The existing deployed goal table already supports date storage;
this correction does not require a schema migration.

**How to apply:** use date-only API values and calendar-day arithmetic; preserve
the selected day on reload and validate both explicit and default deadlines.
