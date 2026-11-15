---
name: Claude migration boundaries
description: Model configuration, disabled legacy features, and bounded live acceptance policy.
---

Keep normal writing and fast-task model choices separate, and validate thinking capabilities before selecting a cheaper model. Short-task latency control matters, not just price.

**Why:** The user requested `between_tools` for short tasks; the reviewed Haiku guide did not establish support, so Sonnet was deliberately kept as the fast default.

**How to apply:** Do not silently switch the fast default to a model that rejects its request parameters. Verify pricing before presenting cost estimates for an override.

Do not revive legacy server voice features or use paid Claude calls to produce synthetic predictive analytics.

**Why:** The user explicitly excluded legacy voice from migration and required fake/unused predictive calls to be disabled.

**How to apply:** Preserve browser narration independently. Treat any real predictive-analytics implementation as separate work, with real data and transparent validation.

Live inference budgets count attempts, not successes; never rerun an acceptance script automatically after a failed assertion.

**Why:** The user limited this migration to five paid calls total and $0.50. A successful API response is not proof that its output followed a saved writing rule.

**How to apply:** Report model compliance failures separately from request/transport failures and request fresh authorization before further paid checks.
