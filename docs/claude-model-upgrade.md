# Claude migration — 2026-11-15

Not published. No emails or production database writes.

## Configuration and behavior

- `ANTHROPIC_MODEL`: defaults to `claude-sonnet-5-5`; writing, chat, chapters, personalities.
- `ANTHROPIC_MODEL_FAST`: defaults to the same model; tags, workflow/collaboration analysis, quote reflections and provider probes.
- No environment settings were changed. Defaults are in `server/anthropic-provider.ts`, the only application file containing a Claude model ID literal.
- Haiku 5.5 is documented as the fast classification/extraction model, but its migration guide did not establish `between_tools` support. Sonnet is the conservative fast default, as authorized. A different override needs capability and pricing verification.
- `callClaude` removes sampling parameters, old thinking settings/budgets, and streaming; short/chat calls set `between_tools` with low effort. Writing leaves adaptive thinking at the provider default.
- Prefill moves into a final user instruction. Forced tool choice becomes `auto`, with tool-use guidance appended to the system prompt.
- Text is joined only from text blocks. Refusals, empty text, truncated output and context-window exhaustion fail explicitly. Refusals are not sent to a fallback provider by the chat service.
- Requests log only the model, token counts and stop reason. Provider error bodies are not logged by the helper. SDK retries are disabled per request.
- Minimum output budget: 512 short/chat, 8,192 writing; maximum 64,000. Book chapters receive up to `2 × requested words + 8,192` tokens. These are ceilings, not guaranteed lengths. No error string is returned as a generated chapter.
- Existing Book Instructions request snapshots and precedence remain unchanged, in the system prompt. No automatic injection into tags, shared collaboration or reader tools.
- Cost estimates use documented Sonnet prices ($2/M input, $10/M output). Unknown configured models produce an unavailable estimate (JSON null), not a fabricated zero. This is not a billing calculation.

## Call-site accounting

Original total: 28 calls. **15 active sites migrated; 13 retired sites blocked**, not upgraded.

| File | Sites | Feature / treatment |
|---|---:|---|
| `server/aiService.ts` | 1 | Shared chat, writing and document analysis |
| `server/ai-service.ts` | 3 | Shared generation, grammar, content expansion |
| `server/ai-personalities-engine.ts` | 2 | Personality reply and feedback analysis |
| `server/ai-tag-suggestion-service.ts` | 1 | Optional tag suggestions |
| `server/enhanced-collaboration-ai.ts` | 4 | Legacy shared-session analysis helpers; does not enable the disabled editor |
| `server/workflow-automation-engine.ts` | 1 | Workflow analysis |
| `server/routes.ts` | 3 | Two provider diagnostics and quick-quote reflection |
| `server/enhanced-predictive-analytics-service.ts` | 2 retired | Transport disabled |
| `server/voice-ai-engine.ts` | 4 retired | Transport disabled, pending code removal |
| `server/voice-learning-center.ts` | 4 retired | Transport disabled, pending code removal |
| `server/voice-reading-assistant.ts` | 3 retired | Transport disabled, pending code removal |

Only the shared helper makes active Anthropic SDK requests. Retired modules retain inert method bodies for separate removal, but use a throwing transport, never an SDK client. Browser speech synthesis/narration is unchanged.

Provider probes remain `/api/test-openai-keys` and `/api/test-ai-providers`. `secureRouteRegistration` in `server/security/route-policy.ts` does not register them in production; development requires authentication and a database-verified platform-admin or platform-owner role. No key previews were introduced.

## Predictive analytics decision

The routed pages `/predictive-analytics` and `/enhanced-predictive-analytics`, plus `/prediction-reports`, use prediction APIs. This is not unused code. However the enhanced service mixes random growth/revenue data, fictional accuracy/validation scores, and sample fallbacks with real inputs. It is not a trustworthy live forecast.

Those pages now show a paused/coming-soon state and `/api/predictive-analytics/*` returns 503 with an explicit reason before any provider work. The enhanced service also blocks direct generation and uses a disabled transport. Its two Claude calls were not migrated. The synthetic legacy implementation should be removed or rebuilt against real data in separate work, not silently presented as real forecasts.

## Verification

- `npm test`: 55 routine suites passed before the manual checks; final rerun recorded in delivery.
- Server type-check passed.
- Client type-check: the existing 12 errors only (club-events-manager: 2; author-analytics: 9; reading-wrapped: 1).
- Build passed.
- Publish schema comparison: `hasDiff: false`, no SQL statements.
- No signed-in browser test or real user records were used.
- Regression tests: `tests/anthropic-migration.test.mjs`, updated provider inventory and Book Instructions policy test. Existing disabled/unsaved instruction and concurrency tests remain in the full suite.

## Five live checks, no automatic retries

Manual script: `scripts/claude-migration.live.mjs`, deliberately excluded from the routine test runner. Requires explicit environment opt-in and development execution. It uses synthetic text, stubs database-dependent setup, limits inference to five attempts and reserves worst-case token cost before each call.

All five returned `end_turn`; all used the configured Sonnet default.

| Check | Input tokens | Output tokens (including thinking) | Estimated USD | Result |
|---|---:|---:|---:|---|
| Chat | 16 | 13 | 0.000162 | Pass |
| Tags | 685 | 179 | 0.003160 | Pass |
| Short chapter-style generation | 122 | 1,222 | 0.012464 | Pass |
| Book Instructions | 159 | 214 | 0.002458 | **Failed exact suffix assertion** |
| JSON | 23 | 12 | 0.000166 | Pass |
| Total | 1,005 | 1,640 | **0.018410** | 4/5 acceptance checks |

Worst-case reserved ceiling was $0.225872, below the $0.50 cap. The actual usage estimate is $0.018410; billing is owned by Anthropic.

The instructions test required the output to end exactly with `LANTERN`. The API succeeded but this assertion failed. The output itself was not retained, so punctuation versus substantive noncompliance cannot be distinguished. Mock tests establish that the saved rule reaches the system prompt, but this alone does **not** establish live compliance. Work stopped at five paid calls pending separate approval; do not present the original five as an all-green acceptance result.

### Separately approved additional instruction check

The user subsequently authorized exactly one additional check capped at $0.10.
It repeated the original instruction and user request through the same generation
service, retaining only the harmless synthetic response for diagnosis.

- Model: configured Sonnet default.
- Rule confirmed in the system prompt, not in user messages.
- Input tokens: 159; output tokens: 357; stop reason: `end_turn`.
- Estimated cost: **$0.003888**; pre-request worst-case reservation: $0.083154.
- Exact suffix assertion: **passed**.
- Response: “Waves folded softly onto the empty sand while the last light faded and a single glow burned from a distant LANTERN”

Six authorized calls in total now cost an estimated **$0.022298**. The additional
check establishes one live success for instruction compliance; it does not
retroactively explain the earlier failure or guarantee deterministic compliance.
No application code changed for this check, and no other live checks were rerun.

## Other provider review (read-only)

OpenAI's current API deprecation page lists GPT-4o/GPT-4o-mini snapshots for shutdown January 14, 2027, and the `gpt-4` / `gpt-3.5-turbo` families as shut down October 23, 2026. This app still references these families. No OpenAI calls or code were changed.

DeepSeek's current model/pricing page lists `deepseek-flash` and `deepseek-v4-pro`, not this app's `deepseek-chat`. That establishes a need to review the old alias, not a verified retirement date or proof of API failure. No DeepSeek call was made or model changed.

## Official references checked

- https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide
- https://platform.claude.com/docs/en/models/overview
- https://platform.claude.com/docs/en/models/haiku-5-5/overview
- https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide
- https://developers.openai.com/api/docs/deprecations
- https://api-docs.deepseek.com/quick_start/pricing
