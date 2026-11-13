# Book Instructions follow-up — release and verification report

This report supersedes the original review's conflict policy and save contract.
Work is on `book-project-instructions`. **Do not merge or publish without
approval.** No paid comparison or real generation was run for this follow-up.

## Item-by-item implementation

### 1. Precedence split

**Files:** `server/book-instruction-context.ts`,
`server/routes/book-instructions.ts`.

The server selects precedence from the route, never from a client preference:

- `/api/ai/generate-book` and `/api/generation-jobs`: **saved rules win** over
  conflicting requests. Conflicts should be flagged without breaking the
  endpoint's required output format.
- Interactive assistant, AI chat, personality chat and chapter suggestions:
  **the explicit current request wins for this response only**. Saved settings
  are not changed.
- Both retain platform/security and required-format constraints, and prefer
  saved rules over generic defaults. The limit remains 12,000 UTF-16 code units.
- Request-start snapshot behavior is unchanged.

**Tests:** `mocked route prompts split generation and interactive precedence`
in `tests/book-instructions-policy.test.mjs`; route-derived wording is also
checked through the real context middleware in
`tests/book-instructions.db.test.mjs`.

**Command:** `node --import tsx --test-force-exit tests/book-instructions-policy.test.mjs`

### 2. Anthropic role-placement regression

**File/test:** `tests/book-instructions-policy.test.mjs`,
`Anthropic disabled instructions: full before/after payload differs only by system placement`.

The test stubs Anthropic and captures the complete payload with disabled
instructions. Full fixture before the earlier role-placement change:

```json
{
  "model": "claude-test-model",
  "max_tokens": 100,
  "messages": [
    {
      "role": "user",
      "content": "You are a professional writing assistant specializing in content expansion and improvement. Expand the given text with rich details, sensory descriptions, and deeper context while maintaining the original tone and style.\n\nUser request: A gull circled.\n\nExpansion type: detailed\nTarget length: brief"
    }
  ]
}
```

Full captured payload now:

```json
{
  "model": "claude-test-model",
  "max_tokens": 100,
  "system": "You are a professional writing assistant specializing in content expansion and improvement. Expand the given text with rich details, sensory descriptions, and deeper context while maintaining the original tone and style.",
  "messages": [
    {
      "role": "user",
      "content": "User request: A gull circled.\n\nExpansion type: detailed\nTarget length: brief"
    }
  ]
}
```

Deep equality checks confirm the selected model, token budget, guidance words,
user-request words and role of the remaining user message are unchanged.
Concatenating `system + "\n\n" + user content` reproduces the old message exactly.
There are no book instructions in either disabled payload.

**Important:** moving guidance into `system` intentionally changes its
instruction priority. Stubs prove payload preservation, not identical real
model behavior. No paid comparison was run.

**Command:** same policy-test command above.

### 3. Metadata and background-job coverage

**File:** `tests/book-instructions.db.test.mjs`.

The real database and real context middleware are exercised over HTTP.
`/api/books/:bookId/ai-metadata` derives the project from the URL, includes
enabled rules, rejects other authors, and omits disabled rules.
`/api/generation-jobs` includes enabled rules, uses generation precedence, and
omits disabled rules.

These handlers are test doubles downstream of the real middleware, not paid
provider jobs. Provider injection is separately exercised at SDK boundaries.
Existing concurrency/snapshot tests cover asynchronous context isolation.

**Test name:** `preferences persist, are opt-in, isolated and owner-protected`
(contains the route, privacy, CAS and lifecycle assertions).

**Command:** `node --import tsx --test-force-exit tests/book-instructions.db.test.mjs`

### 4. Visible scope and On indicator

**Files:** `client/src/components/book-instruction-settings.tsx`,
`book-instruction-scope-notice.tsx`, `client/src/App.tsx`,
`VoiceReaderControls.tsx`, `ai-tag-suggestions.tsx`, `working-ai-tags.tsx`,
`client/src/pages/home.tsx`.

The shared project settings used by the book editor, generator, assistant,
document/writing/content tools and chat display **Book Instructions: On**
only when the fetched/saved preference is enabled. Unsaved toggles do not
change it.

Excluded author-accessible routes show **Book Instructions don’t apply here**.
The route list is centralized in `BOOK_INSTRUCTION_EXCLUDED_ROUTES`; embedded
tag utilities, reader voice controls and the home quote-reflection form carry
local notices rather than labeling their whole parent page as excluded.
No new instruction permission bridge was added to excluded tools.

**UI tests:**

- `saved On indicator never follows unsaved enabled/disabled drafts; exact help is visible`
- `every audited excluded route displays the exact scope notice; included routes do not`
- `embedded excluded utilities show a local note without labelling the whole page`
- `covered project tools retain the shared saved-status editor, and App mounts the excluded notice`

**Command:** `node --import tsx --test --test-force-exit tests/book-instructions-ui.test.mjs`

### 5. Routine test command and CI

**Files:** `package.json`, `package-lock.json`, `tests/run-routine.mjs`.

`npm test` runs all maintained root `tests/*.test.mjs` suites and
`client/src/**/*.test.ts` suites. The root UI launcher loads its jsdom tests.
Each suite runs in an isolated child process, serially, with a timeout and
fail-fast behavior. Live tests (`*.live.mjs`) cannot match discovery.

**No checked-in CI configuration was found:** no GitHub Actions, GitLab,
CircleCI, Jenkins, Travis or Azure pipeline configuration. The Replit
`sidebar-coverage` validation workflow exists, but it is not repository CI.
No new external CI service was configured; there was therefore no existing
CI job to wire.

**Database requirement:** `npm test` requires the development `DATABASE_URL`
and current development schema. The DB suite uses disposable users/books,
cleans only its fixtures, and refuses `NODE_ENV=production`. The current
database driver uses Neon-compatible WebSockets; a future CI runner needs an
isolated compatible database and schema provisioning, not merely a bare
Postgres container. Never provide a production database to these tests.
Missing `DATABASE_URL` fails explicitly; the DB test is not silently skipped.

**Deliberate exclusions:** obsolete `tests/subscription-api.test.ts`,
`tests/subscription-integration.test.ts`, and
`tests/subscription-system.test.ts` depend on unavailable Vitest/Supertest
tooling; some issue unfiltered deletes against whole subscription tables.
Legacy one-off JS/setup scripts are not routine tests. They were not executed
or adapted against the shared development database. No Stripe work or table
cleanup was authorized by this follow-up.

**Command:** `npm test`.

### 6. Honest editor help

**File:** `client/src/components/book-instruction-settings.tsx`.

Exact text:

> Instructions guide the AI's writing but aren't guaranteed — check output for strict rules like word counts.

It appears in every shared settings instance.

**Test:** `saved On indicator never follows unsaved enabled/disabled drafts; exact help is visible`.
**Command:** UI-test command above.

### 7. Metadata-only AI logging

**Files:** `server/book-instruction-context.ts`, `server/index.ts`,
`server/ai-service.ts`, `server/aiService.ts`,
`server/ai-personalities-engine.ts`, `server/routes.ts`.

Accepted Book-Instructions-aware HTTP requests and covered SDK calls log only
these instruction-audit fields:

```json
{
  "bookId": 42,
  "enabled": true,
  "characterCount": 200,
  "snapshotTimestamp": "2026-11-12T00:00:00.000Z"
}
```

No book title, instruction text, prompt or generated text is part of this
record. `characterCount` is the active text length, zero when disabled.
`snapshotTimestamp` is when the request snapshot was taken, not the last-save
version. Multi-call jobs can emit multiple content-free records.

The generic Express logger omits JSON response bodies for these routes and
instruction GET/PUT routes; it retains ordinary path/status/duration metadata.
Raw writing-assistance response logs and parser error excerpts were removed.
Covered provider errors are sanitized before reaching route-level logging
because SDK errors can echo submitted content. Encountered raw browser chat
and tag request logs were also removed.

**Test:** `AI audit logs expose only metadata, not instructions or echoed provider content`
captures logs and injects hostile instruction text into simulated provider
errors and parser responses. This is a regression test for the changed logging
paths, not a claim of a complete system-wide PII audit.

**Command:** policy-test command above.

### 8. Editing safety and escaped content

**Files:** `server/routes/book-instructions.ts`,
`client/src/hooks/use-book-instructions.ts`,
`client/src/hooks/use-book-instruction-navigation.ts`,
`client/src/components/book-instruction-settings.tsx`.

PUT now requires `expectedUpdatedAt` (last-read `updatedAt`, or null for the
first save). The server locks the row in a transaction and checks that version;
conflicting first inserts also cannot both win. Successful versions increase
by at least one millisecond. A stale save returns **409**:
**Book Instructions changed elsewhere — reload?**

The editor retains the draft, disables blind overwrite/retry and offers a
confirmation-gated reload. A failed reload preserves the draft. Background
refetches cannot silently change an edited draft's save precondition.
Navigation warnings cover project switches, in-app links, history navigation,
programmatic navigation and page unload.

Instructions are plain textarea content; no HTML parsing or
`dangerouslySetInnerHTML` is used.

**DB tests:** stale second-tab save rejection and simultaneous first-save race
in the database test.

**UI tests:**

- `hostile script/HTML instructions stay inert literal textarea text across fetch, edit and save`
- `409 preserves draft, blocks overwrite/retry, confirms reload, and uses newly fetched CAS token`
- `background refetch does not replace drafts or advance their original save precondition`
- `in-app links, programmatic push/replace, browser back and unload warn before draft loss`
- `project switch cancellation preserves draft; confirmation remounts clean editor for new project`
- `discard removes navigation warning and restores last saved text`

**Commands:** database and UI-test commands above.

### 9. Baseline provenance

**Files:** `shared/schema.ts`, `shared/book-instructions.ts`,
`server/routes/book-instructions.ts`, shared UI/settings hook, and opt-in
`tests/book-instructions.live.mjs` (updated save payload only; not executed).

`book_instructions.baseline_version` is nullable `varchar`.
Existing rows remain null; no historical adoption is guessed or backfilled.
Explicitly choosing the current baseline records `"1"` when saved. Manual
edits and disabling preserve that adopted version. No automatic baseline-text
updates occur. GET/PUT use `baselineVersion` in JSON.

Development received only the additive nullable-column change:

```sql
ALTER TABLE book_instructions ADD COLUMN IF NOT EXISTS baseline_version varchar;
```

**Tests:** DB save/response assertion for version `"1"`; UI tests
`baseline is explicit, versioned only on adoption, preserved through manual edits and disabled saves`
and `existing custom instructions never silently adopt baseline; baseline replacement needs consent`.

**Commands:** database and UI-test commands above.

### 10. Domain-launch release note

**Recommendation: approve the additive `book_instructions` table with the
domain-launch release after reviewing the Publish diff**, even if Book
Instructions application code is held for a later merge. Old domain-launch
code does not query this table, and its foreign key points *from* the new table
to books, not the other way around. Do not remove the development table just
to hide it from the shared-database diff.

This is a recommendation for the user's eventual approval, **not permission
to publish now**.

Read-only checks during this follow-up found no `book_instructions` columns in
production. Comparing all public column definitions showed exactly five
development-only definitions, all in this table, and no production-only
definitions. Expected semantic SQL for this feature:

```sql
CREATE TABLE public.book_instructions (
  book_id integer NOT NULL,
  enabled boolean DEFAULT false NOT NULL,
  instructions text DEFAULT ''::text NOT NULL,
  updated_at timestamp without time zone DEFAULT now() NOT NULL,
  baseline_version character varying,
  CONSTRAINT book_instructions_pkey PRIMARY KEY (book_id),
  CONSTRAINT book_instructions_book_id_fkey
    FOREIGN KEY (book_id) REFERENCES public.books(id) ON DELETE CASCADE
);
```

The primary-key index is implicit; there are no other indexes for this table.
The Publish UI may split constraints into separate ALTER statements or quote
identifiers differently. If the table is introduced by another approved
release first, expect only the nullable `baseline_version` addition if missing.

Do **not** approve unrelated drops, renames, type changes, data overwrites, or
schema changes merely because this note exists. Recheck the complete live diff
at release time; branches share development schema and later task merges may
change it. No production DDL, data changes, DNS changes or secret changes were
made here. Code rollback should leave this additive table and saved preferences
intact.

## Verification summary

The maintained routine suite passes using `npm test`: **11 suites, 101 reported
tests, zero failures**, including **13 UI
tests** that mount real components/hooks with mocked fetch in jsdom. These
are committed automated UI tests, not screenshots or a paid browser session.
No real AI request was made in this follow-up.

`npx tsc --noEmit` passed (server/shared; the existing root tsconfig does not
include the client tree). `npm run build` passed for the production client/server
bundle, with existing large-chunk and outdated Browserslist warnings.
The application restarted successfully and its public landing page rendered.
Signed-in UI interactions were covered by the committed jsdom tests, not a
new authenticated browser run.
The final chat reports results and the commit containing this follow-up.
