# CV template repair — 2026-11-18

## Read-only scope audit

All six stored templates in development and production matched the original
broken seed definitions byte-for-byte (SHA-256 fingerprints are in the repair
script). No user CV content was included in the audit output.

| ID | Template | Development documents | Production documents |
| --- | --- | ---: | ---: |
| 1 | Author Professional | 1 | 0 |
| 2 | Academic Literary | 1 | 1 |
| 3 | Publisher Executive | 0 | 0 |
| 4 | Creative Writer | 0 | 0 |
| 5 | Literary Editor | 0 | 0 |
| 6 | Self-Publisher Pro | 0 | 0 |

## Changes and review

The seed literals now use `String.raw`: commands have one literal backslash;
actual line breaks have two. There is no render-time backslash replacement.
The old seed had doubled both commands and line breaks.

Real compilation also exposed missing `titlesec` and `enumitem` packages in the
configured TeX Live environment. Author Professional now uses standard article
section/list formatting (no custom heading rules), with zero paragraph indent.
Academic Literary did not use either package's commands and no longer imports
them. No environment/package configuration changes were made.

`scripts/repair-cv-templates.ts` is a manual data repair, not a migration or a
startup hook. Review safeguards:

- Only known template keys AND exact original SHA-256 matches can be changed.
- Correct rows are no-ops; unknown/customized rows are reported and skipped.
- Writes update only `cv_templates.latex_template`, never user documents.
- Development apply takes row locks, writes a full templates-table JSON export
  before updates, and compares ID/key/original text again in each UPDATE.
- One transaction: an update mismatch aborts all changes.
- An existing backup file is never overwritten; backup failure prevents updates.
- Production execution is refused. Production snapshots can be reviewed offline.

Dry run:

```sh
NODE_ENV=development node --import tsx scripts/repair-cv-templates.ts
```

Development-only apply (choose a new backup filename each time):

```sh
NODE_ENV=development node --import tsx scripts/repair-cv-templates.ts \
  --apply-development --backup .local/cv-template-repair/new-backup.json
```

Offline production dry run:

```sh
node --import tsx scripts/repair-cv-templates.ts \
  --snapshot .local/cv-template-repair/production-templates-before.json
```

## Execution

Full before-change exports of both template tables were saved under
`.local/cv-template-repair/`. Production export:
`production-templates-before.json`; full row-by-row before/after proposal:
`production-dry-run.json`. They contain template definitions/metadata, not CVs.
The development apply additionally saved a locked snapshot before writing.

Development: all six corrected. Repeat dry run: six `already-correct`, zero
repairs. Production: **not changed**; all six are still proposed repairs.
Production data repair requires separate approval. Publishing code does not
repair these stored rows; the normal seed deliberately skips existing templates.

## Verification

- `tests/cv-template-download.test.mjs`: 8 checks passed, including six real
  PDF compilations through the actual POST `/api/cv/documents/:id/generate`
  handler and real `CVService`, with a session-local temporary database fixture.
- Each template also checks anonymous 401 and other-user 404; these use an
  isolated test identity middleware, not a production authentication bypass.
- Exact historical matching, idempotence, customized-row protection and genuine
  LaTeX line breaks are covered.
- Test tables omit public sequence defaults, use a temporary log sequence,
  roll back and close their connection; generated PDFs are deleted.
- Existing development CV 4 generated a valid 15,020-byte PDF using its real
  stored template/content. Verification ran inside a rolled-back transaction,
  with a temporary log table/sequence. Its row/content were compared before and
  after; no permanent CV metadata changes remain, and output was deleted.
  Its old `failed` status therefore remains until the user generates again.
- All 57 routine suites passed; server/shared type-check passed; build passed.
- Client type-check retains 12 existing errors: club-events-manager (2),
  author-analytics (9), reading-wrapped (1). None of those files changed.
- Publish schema comparison: empty, zero statements. `.replit` matches main.

## Known separate limitation

Five templates other than Author Professional are existing minimal skeletons
with a `{{content}}` placeholder that the legacy population method does not
fill. This repair proves valid PDF output, not complete CV content layout.
That pre-existing content-population issue is not silently presented as fixed.
