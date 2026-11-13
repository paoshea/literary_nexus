---
name: Development preview boundary
description: User requirement to keep development navigation/authentication off production
---

Development Preview and authentication must return to the development domain, never the published custom domain.

**Why:** the user reported a blank embedded Preview and explicitly required development to stay on its own host.

**How to apply:** isolate any Preview framing allowances to development, preserve production anti-framing protections, and fail closed rather than choose a production OAuth fallback when a development hostname is unavailable.
