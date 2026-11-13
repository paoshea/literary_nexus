# Book Instructions — pre-merge review

Date: 2026-11-12. Branch: `book-project-instructions`. No merge or publish performed.

**Updated policy and save contract:** see
[the follow-up report](book-instructions-follow-up.md). Generation now favors
saved rules; interactive responses favor the explicit current request. Saves
require an optimistic concurrency version and record nullable baseline provenance.

## 1. Disabled and unsaved settings

Only a successful owner-authorized PUT to `/api/books/:bookId/instructions`
changes the saved preference. Client-side edits, including selecting the
baseline without saving, do not change what is sent.

The server does not read `instructions`, `bookInstructions`, or `enabled` from
an AI request body. It loads the selected book's stored preference itself.
No selected project, no saved row, or disabled settings produce **no instruction
block**. Turning off instructions preserves the stored text for later reuse.

Negative tests capture real SDK method arguments using stubs (no provider
network calls): OpenAI, Anthropic and the OpenAI-compatible DeepSeek path.
The database/API test also sends forged unsaved fields and confirms that all
three provider payloads contain only the saved preference, or none when disabled.

This guarantee concerns the **Book Instructions setting**, not arbitrary user
messages: someone can still type the same words into their prompt, and an
existing draft/history can contain prose generated under earlier instructions.
Disabling is not retroactive deletion of that content.

## 2. Provider-call inventory and explicit exclusions

The complete machine-readable call-site manifest is
[`tests/ai-provider-inventory.mjs`](../tests/ai-provider-inventory.mjs).
Its automated AST-based test scans `server`, `client/src` and `scripts`;
new SDK call files or changed call counts require an audit decision.
It is a source coverage guard, not proof of model obedience. A separate search
for raw provider HTTP URLs, provider imports and other SDK methods found no
additional direct application inference transports. No browser-side inference
calls were found.

Every direct call is listed below. “Include” means **only** within an authorized
author-project context with enabled saved instructions. Shared helpers outside
that context deliberately receive none; they do not infer a project globally.

| Source | Direct call site | Decision |
|---|---|---|
| `server/ai-service.ts` | `makeAICall` OpenAI / DeepSeek | Include |
| same | `makeAICall` Anthropic | Include |
| same | `performAdvancedGrammarCheck` Anthropic | Include |
| same | `generateContent` Anthropic drafting | Include |
| same | `generateContent` OpenAI-compatible drafting | Include |
| same | `generateContent` OpenAI-compatible quality review | Include; corrected in this review |
| `server/aiService.ts` | `callOpenAI` | Include |
| same | `callAnthropic` | Include |
| same | `generateQuoteReflection` OpenAI primary | Skip: personal reading reflections, not manuscript projects |
| same | `generateQuoteReflection` OpenAI fallback | Skip: same scope |
| `server/ai-personalities-engine.ts` | `generateResponse` Anthropic | Include when invoked in authorized project context |
| same | `updatePersonalityFromFeedback` Anthropic | Skip: persona-wide learning must not absorb a private book's rules |
| `server/routes.ts` | POST `/api/test-openai-keys`, Anthropic call | Skip: credential diagnostic |
| same | POST `/api/test-openai-keys`, OpenAI call | Skip: credential diagnostic |
| same | GET `/api/test-ai-providers`, OpenAI call | Skip: provider diagnostic |
| same | GET `/api/test-ai-providers`, Anthropic call | Skip: provider diagnostic |
| same | GET `/api/test-ai-providers`, DeepSeek call | Skip: provider diagnostic |
| same | POST `/api/quick-quotes`, Anthropic | Skip: photo-story/quote collection, a separate data model |
| same | POST `/api/cv/latex-convert`, OpenAI | Skip: CV conversion, not manuscript writing |
| `server/predictive-analytics-service-simple.ts` | `generateSalesForecast` OpenAI | Skip: business analytics |
| same | `analyzeReaderBehavior` OpenAI | Skip: business analytics |
| same | `predictContentPerformance` OpenAI | Skip: business analytics |
| same | `analyzeMarketTrends` OpenAI | Skip: business analytics |
| `server/predictive-analytics-service.ts` | `generateAIPrediction` OpenAI | Skip: business analytics |
| `server/enhanced-predictive-analytics-service.ts` | `applyMLModels` Anthropic | Skip: business analytics |
| same | `generateBusinessInsights` Anthropic | Skip: business analytics |
| `server/voice-ai-engine.ts` | `detectLanguage` Anthropic | Skip: language utility |
| same | `translateAndNarrate` Anthropic | Skip: reader translation; no author-project authorization bridge |
| same | `optimizeTextForAudio` Anthropic | Skip: audio utility |
| same | `optimizeTextForSpeech` Anthropic | Skip: speech utility |
| `server/voice-learning-center.ts` | `learnPronunciation` Anthropic | Skip: reader learning |
| same | `processVoiceQuery` Anthropic | Skip: reader comprehension |
| same | `processVoiceAnnotation` Anthropic | Skip: reader notes |
| same | `startVoiceQASession` Anthropic | Skip: reader access does not grant access to private author rules |
| `server/voice-reading-assistant.ts` | `processVoiceCommand` Anthropic | Skip: reader commands |
| same | `createVoiceBookmark` Anthropic | Skip: reader bookmarks |
| same | `getReadingAssistance` Anthropic | Skip: reader Q&A |
| `server/enhanced-collaboration-ai.ts` | `detectRealTimeConflicts` Anthropic | Skip: legacy shared-session engine; no author-project authorization bridge |
| same | `generateStyleHarmonization` Anthropic | Skip: same shared-session limitation |
| same | `generateMergeRecommendations` Anthropic | Skip: same; private owner rules must not leak to participants |
| same | `performAIAnalysis` Anthropic | Skip: same shared-session limitation |
| `server/ai-tag-suggestion-service.ts` | `generateTagSuggestions` Anthropic | Skip: taxonomy classification |
| `server/workflow-automation-engine.ts` | `processAIAnalysisStep` Anthropic | Skip: generic workflow execution, not the project-scoped writing tools |

**Scope correction:** Book Instructions do not currently govern *every AI
feature in the product*. They govern the author-facing project-selected book
generator, assistant, editor suggestions, document analysis and personality
chat. The assistant's collaboration-feedback tab uses the covered shared
service; the separate legacy shared-session collaboration engine above does
not. Voice/reader, analytics and generic automation remain deliberately outside
the authorization boundary. Supporting those would require a separate
permission design rather than automatically distributing an author's private
instructions to collaborators/readers.

### Route-to-context bridge

POST `/api/ai/*`, `/api/ai-chat`, `/api/ai-personalities/chat`, and
`/api/generation-jobs` resolve a top-level selected `bookId`.
`/api/chapters/:chapterId/ai-suggestions` derives it from the chapter;
`/api/books/:bookId/ai-metadata` derives it from the URL.
Existing conversation messages derive the project from the stored conversation.
Conflicting IDs are rejected, and all selected books must belong to the
authenticated author. The background-job and metadata bridges were added
during this review.

## 3. Prompt placement, precedence and limit

- **OpenAI/DeepSeek shared transports:** append the instruction block to the
  existing system message. If none exists, create a system message before the
  user messages. Never mutate the caller's original message array.
- **Anthropic:** the same block goes into the top-level `system` field.
  Content generation previously put its combined guidance in the user message;
  it now uses `system` consistently.
- **Generation:** original book brief, setting, character notes and themes go
  into outline and chapter user messages. Chapters also get the outline/plan.
  The saved instruction block reaches title, outline and every chapter.
- **Precedence contract:** platform/security constraints and required response
  formats take priority. Saved author preferences take priority over generic
  style defaults. If the current request conflicts with saved preferences,
  the assistant is told to flag the conflict instead of silently dropping
  the saved rules. Authors should edit/save their settings to change them.
- **Limit:** 12,000 JavaScript UTF-16 code units (not tokens or bytes), enforced
  by server Zod validation and textarea `maxLength`. For example an emoji
  can use two code units. Enabled whitespace-only instructions are rejected.
  Over-limit submissions fail; there is no silent truncation.

Precedence is a model instruction, not a deterministic validator. We do not
claim arbitrary natural-language rules are always obeyed. There is currently
no automated post-generation rule validator or automatic repair loop.

## 4. Instructions changed during generation

**Decision: immutable request-start snapshot.** The middleware loads one saved
preference and freezes the context (book ID/title, active text and saved
timestamp). AsyncLocalStorage carries it through title, outline, chapters,
provider retries and detached in-process jobs.

- Save/edit/disable while a job runs: that job finishes using its initial
  snapshot. The next request loads the new settings.
- This avoids mixed styles and makes a multi-stage run internally consistent.
- Disabling does **not** cancel a running job or retract provider requests.
- Restarting the server loses the in-process operation; this feature does not
  introduce resumable generation. A newly submitted request uses current saved
  instructions. Saved job rows are not a persisted instruction-snapshot replay
  mechanism; do not implement resume later by silently loading changed rules.
- Concurrent books/users have isolated contexts. An automated test holds a
  request between “title” and “chapter”, edits the database through PUT,
  confirms the old snapshot remains, then confirms the next request sees the
  new setting.

## 5. API privacy tests

Automated database-backed HTTP tests cover:

- Anonymous GET and PUT: 401.
- Another authenticated user GET or PUT: 404, including after private rules
  have been saved; the owner's data remains unchanged.
- Project listing: only owned projects.
- Cross-owner AI use: 403; cross-owner conversation: 404.
- Chapter/conversation mismatched book IDs: 400.
- Valid owner save/read, exact limit, over-limit and empty-enabled validation.

The integration harness uses test-only authentication middleware, real routes,
real development PostgreSQL, and stubbed providers. It does not replace or
bypass authentication in the application. The real smoke test separately used
the actual registration/login/session endpoints.

## 6. Migration, existing books, deletion, duplication and rollback

The schema source is `shared/schema.ts`. This feature adds only:

```sql
CREATE TABLE book_instructions (
  book_id integer PRIMARY KEY REFERENCES books(id) ON DELETE CASCADE,
  enabled boolean NOT NULL DEFAULT false,
  instructions text NOT NULL DEFAULT '',
  updated_at timestamp NOT NULL DEFAULT now()
);
```

This table exists in **development only from this feature's setup**; no
production migration was run. Production status must be checked in Publish
before release rather than inferred from a branch name.

- **Existing books:** no backfill and no alteration to manuscripts, accounts,
  subscriptions or existing book columns. A missing row reads as empty/disabled.
- **New books:** identical opt-in behavior. No defaults are activated merely
  by opening the page.
- **Delete:** successful deletion of the parent book cascades its instruction
  row. Tested against PostgreSQL. The existing book-deletion workflow can still
  fail for unrelated dependencies; if the parent remains, its instructions
  remain too.
- **Duplicate:** there is no general manuscript duplicate-book API found in
  this project. Creating a new book or manually copying manuscript content
  creates a new ID with empty/disabled instructions. There is no implicit
  instruction inheritance. Any future duplicate feature should offer explicit
  “copy instructions” consent rather than copying private settings silently.
- **Migration release:** Replit-managed Publish compares development and
  production schemas. Review the complete proposed diff, not just this table,
  and reject unrelated/destructive changes. Do not add migration SQL to app
  startup/build, do not run `db:push --force` against production, and do not
  select a data-overwrite option.
- **Rollback:** before merge, simply do not merge/release this branch. After an
  authorized release, restore the previously approved application revision
  while leaving the additive table intact. Old code ignores it. Do not drop
  the table as routine rollback: that would discard saved author instructions.
  A later explicit schema cleanup would be a separate destructive operation.
  Do not reset the whole database or restore old manuscript data.

Branches share the development database. This feature changes the dev→prod
schema diff even when checking out the domain-only release; re-review that
release's diff before publishing. No DNS, production secrets or live data were
changed.

## 7. One real, low-cost end-to-end check

Evidence: [`book-instructions-live-result.json`](book-instructions-live-result.json).
One development HTTP run used real signup/login, created a disposable book,
saved/reloaded its instructions, and requested one chapter via the real
`/api/ai/generate-book` route. No SDK monkey-patching or fake model responses
were used for this run.

- Date: 2026-11-12.
- Model reported by app: GPT-4o.
- Three calls: title, outline, one short chapter.
- Rule present **only in saved instructions**, not the book prompt:
  begin chapter prose with `The copper lighthouse sleeps.`
- **PASS:** the returned chapter starts with that exact sentence.
- Reported usage: 1,324 tokens; app-estimated cost **$0.01018**, not a verified
  provider invoice. No retries or additional real generations.
- Honest limitation: a secondary “under 100 words” request was not met
  (108 measured whitespace-separated words). The primary exact-prefix test
  passed; this is evidence that prompt delivery works, not guaranteed rule
  enforcement. The existing app's reported “qualityScore” is a hardcoded
  metric and is not used as test evidence.
- All disposable account/book/session/instruction fixtures were removed.

## 8. Repository tests and how to run them

| File | Automated evidence |
|---|---|
| `tests/book-instructions.test.mjs` | Optional baseline, disabled context, prompt immutability, concurrent project isolation |
| `tests/book-instructions-providers.test.mjs` | SDK payload delivery to OpenAI/Anthropic; title/outline/chapter propagation; negative payloads for disabled/no-project and unsaved fields, including DeepSeek and direct content generation |
| `tests/book-instructions.db.test.mjs` | Real DB + HTTP routes: owner/anonymous/other-user access, boundaries, saved-vs-forged-unsaved provider payloads, mid-generation edit snapshot, next-request updates, chapter/conversation context, cascade deletion |
| `tests/ai-provider-inventory.mjs` | Explicit per-call policy manifest (test data, not itself a test) |
| `tests/ai-provider-inventory.test.mjs` | AST-based direct-call inventory coverage guard |
| `client/src/lib/book-generation-result.test.ts` | Generator response normalization regressions |
| `tests/book-instructions.live.mjs` | Opt-in real paid HTTP test; excluded from routine `.test.mjs` runs |

```sh
node --import tsx --test-force-exit tests/book-instructions.test.mjs
node --import tsx --test-force-exit tests/book-instructions-providers.test.mjs
node --import tsx --test-force-exit tests/book-instructions.db.test.mjs
node --import tsx --test tests/ai-provider-inventory.test.mjs
node --import tsx --test client/src/lib/book-generation-result.test.ts
npx tsc --noEmit
npm run build
```

The DB test is development-only and cleans its own fixtures. No routine test
contacts a paid provider. The opt-in real test requires
`RUN_BOOK_INSTRUCTIONS_LIVE=1`; it accepts development URLs only.
The earlier signed-in browser save/reload/mobile check was a one-off check,
**not** a committed automated browser test. This review did not rerun it,
because it changed server policy/tests/docs rather than the UI.
