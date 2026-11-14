# Seed removal: step 1 — proposed, not executed

Production inventory taken 2026-11-14. Base: main `f9cfb870`; branch:
`seed-removal`. No database writes, DDL, deletion, email, paid call, merge or
publish. The only production-storage writes were the explicitly requested private
export objects. Local working extracts are excluded from Git and deployment.

## Decision and scope

**291 proposed deletions, 13 tables; zero reassignments.** This is a conservative
subset of the requested cleanup. Preservation overrides deletion where the rules
conflict. It is NOT a claim that every test-looking account or seeded club will
disappear. See `counts.md` for all **171 public tables**, including zero-count
tables, and `candidate-ids.json` for every proposed deletion ID.

| Table | Delete | Keep | Reassign |
|---|---:|---:|---:|
| users | 162 | 24 | 0 |
| books | 3 | 5 | 0 |
| activity_logs | 96 | 3 | 0 |
| live_sessions | 3 | 0 | 0 |
| user_writing_stats | 5 | 0 | 0 |
| bullet_journal_entries | 3 | 2 | 0 |
| family_members | 2 | 0 | 0 |
| family_accounts | 1 | 0 | 0 |
| book_distribution_submissions | 1 | 0 | 0 |
| distribution_partner_credentials | 3 | 0 | 0 |
| reading_challenges | 4 | 0 | 0 |
| weekly_challenges | 5 | 0 | 0 |
| writing_challenges | 3 | 0 | 0 |

Other significant retained counts: chapters 9; clubs 6; club memberships 16;
club events 6; club discussions 3; event attendees 11; club activities 1;
notifications 35; authentication sessions 3; photo stories 2; quote reactions 10;
Family Book export records 2. Forum posts/replies, photo/quote comments,
user_follows and challenge-participation tables are empty.

### Account identification

- **163 confirmed seed accounts**: `seed_user_1000`–`seed_user_1149` (150),
  `seed_author_1`–`seed_author_5` (5), `seed_reader_1`–`seed_reader_8` (8).
  Source provenance: `server/seed-analytics-data.ts` generates the first set with
  `analytics_user_<n>@example.com`; `server/seed-comprehensive-data.ts` generates
  the 13 author/reader identities using `@seed.bookbridge.com`.
  None has platform-owner/admin privileges. Do not use email domain alone:
  only 13 of these 163 use the seed mailbox namespace.
- Retain `seed_user_1014`–`seed_user_1017` because of their links below.
  Delete the other **159** confirmed seed accounts and their eligible dependents.
- Delete three explicitly identified distribution fixtures:
  `dist-test-76z0aw`, `dist-test-ljsxxm`, `dist-test-5o7jrw`, respectively owning
  books 76, 77, 78, each titled **Distribution Test Book**, author **Dist Tester**.
  Those books have no chapters or real-user child records in the audited data.
  The one distribution submission (book 78) is failed, has no external ID/listing
  URL and is not a queued publish. No external provider operation is proposed.
- Your account `9023199` and every other unconfirmed account are preserved.

**Additional test-looking accounts retained pending identity confirmation:**
`user_1750091503443_xkriy791g`, `test-user-email-1750207452.261500`,
`user_1758676020534_ur161vs55`, `user_1758676637257_agfwmaywk`,
`user_1758679705334_bmu0chxun`, `user_1758682881485_kmr92cmfr`,
`user_1758683220583_ubp2l2g0f`, `47254b3c-70a5-48ab-b66e-c41fccbd1367`,
`trend-test-jao7cw`, `trend-test-tu4qpe`, `intruder-001`, `trend-test-001`.
Names/IDs suggest tests but are not sufficient provenance for destructive action.
All their data remains in the keep counts. No reassignment target is invented.

**Organization inventory (retained, not silently classified as genuine):**
organizations 4–6 are explicitly seed-branded: Seed Stellar Publishing, Seed
Indie Collective, Seed Literary Dreams. No current scalar organization references
to these three were found. They are not owned by the 162 account deletion
candidates and are held outside this account/content deletion proposal pending
confirmation of organization/billing cleanup scope. Organization 3
(`test-publishing`) has your membership and is protected. Organization 9
(`trend-test-pub`) and publisher_organizations 1 (“Trend Test Pub”, owner
`trend-test-001`) are retained with that unconfirmed test account. All five
organizations and the one publisher organization remain. This plan does not
claim to remove all platform fixture data.

## Real-user links and preservation decisions

The audit inspected 221 declared foreign keys, scalar association columns, and
full-row JSON/text occurrences of seed/distribution identifiers across all 67
nonempty public tables. This includes JSON-embedded quote attribution and session
data; only matched identifiers were returned, not tokens or quote contents.
Polymorphic content tags were also checked: none references books 76–78.
No user-defined database triggers were found.

| Link/content | Exact result | Proposal |
|---|---|---|
| Family Book | photo_stories 12, owner 9023199, **213 quotes** | Keep entire row and every quote unchanged |
| Other quote collection | photo_stories 14, Wisdom Collection, owner 9023199, **2 quotes** | Keep entire row |
| Embedded seed attribution in either story | 0 seed/distribution ID matches | No quote reassignment needed |
| Quote reactions | 10, all by 9023199 | Keep |
| Family quote exports | IDs 6,7, both owned by 9023199 | Keep, including their stored content |
| Seed clubs 1–5 | All created by 9023199, each has your admin membership | Keep pending explicit exception to preservation rule |
| James Bond club 6 | Created by 9023199 | Unconditionally keep |
| Club event attendance | IDs 2,3,4,6,7,8,9,10,11 link seed users 1014–1017 to owner-created events 4,5,6 | Keep attendance AND those four seed accounts; do not misattribute attendance to you |
| Owner attendance | IDs 1,5 | Keep |
| Club memberships | Five owner memberships plus 11 fixture memberships `user_001`–`user_011`; those 11 user IDs do not exist | Keep because linked to your clubs; separate exception needed |
| Club discussions | 3, all authored by 9023199 | Keep despite seeded-looking titles |
| Club events/activities | 6 events, 1 activity, owned by/linked to you | Keep |
| Seed family | family_accounts 1, seed_reader_1; members seed_reader_2/3 | Delete members then family; no real-user links found |
| Seed activities | 96 refer to book 1, which does not exist | Delete; no current real book association |
| Seed live sessions | IDs 5–7, seed authors 1–3, no book association or stored participant records | Delete |
| Comments/reactions on real books by removal candidates | None found | Nothing to reassign |
| Followers, messages, challenge participants | Empty relevant tables | Nothing to delete/reassign |
| Notifications/sessions | No removal-candidate identity references | Keep all |
| Password reset tokens by candidate email | 0 matches | Keep all ten existing tokens; no token values fetched |
| Existing owner analytics/activity | E.g. 112 user_analytics, 36 user_achievements, 186 writing_sessions | Keep even if synthetic-looking; real-user ownership takes precedence |

Unowned published book 22, **Mindful Leadership**, is retained. Its presentation
looks like example content but it is not proved disposable by the seed-account
predicate. No title/badge edits are included. Your books 13,25,26,27 and all nine
chapters remain unchanged.

All 12 challenges have expired dates: reading IDs 1–4 ended March 2026, weekly
IDs 1–5 ended June 2025, writing IDs 1–3 ended June 2025. Participation tables are
empty. Writing challenges' aggregate counters (23 and 12) are not participant
rows and do not establish actual users. No new challenge is inserted. A possible
later replacement is “Seven days of reading”, November 16–22, 2026, after owner
approval and configuration of a real participation flow.

## Export and verification

Private prefix:
`user-uploads/production/backups/seed-removal/2026-11-14/`

Contains one full-row JSON file per affected table (13, **291 rows**) plus
`manifest.json`. Full rows include original credential-bearing fields where
present; these files must remain private. No exports are committed or linked
publicly. The manifest contains per-table delete/keep/reassign counts, file row
counts, byte sizes and SHA-256 checksums. Every JSON file and the manifest were
downloaded again and checked byte-for-byte by checksum. `backup-receipt.json`
records the verification without row values.

Manifest SHA-256:
`687e044f95f4d698d8d44a6330d62b7b0326d8c6fecc616b65bb06244c55883e`

The full export and preflight table fingerprints came from one read-only
production SELECT snapshot. The SQL asserts fingerprints of all 171 tables,
including kept data, before deletion. If production changes afterward, it
refuses to run; refresh the inventory and export rather than weakening checks.
This one-time row export is not a substitute for production point-in-time
recovery. No App Storage objects or uploaded files are slated for deletion.

## Proposed SQL, NOT run

`proposed-delete.sql` contains:
1. A standalone read-only per-table count block.
2. A transaction with an approval gate that **raises by default**.
3. Short lock/statement timeouts and write-blocking table locks for a maintenance
   window, catalog/foreign-key/trigger checks and full-row drift assertions.
4. Explicit-ID deletes, child before parent. No broad prefix DELETE, TRUNCATE,
   CASCADE, DDL, stored procedure installation or identity reassignment.
5. Per-table postcondition fingerprints preserving every unselected row, final
   count SELECTs, Family Book quote counts, and the James Bond club check.
6. **ROLLBACK by default**. Separate approval is required before enabling its
   gate and using COMMIT. The agent did not execute any part that writes/locks.

Offline validation checked all target rows, all represented foreign-key edges,
child-before-parent ordering, the 291 total, and explicit protected IDs. The SQL
has **not** been executed or transaction-tested against production/development.
Six committed offline regression tests passed (`node --test
scripts/seed-removal/plan.test.mjs`); they check exact targets, protected records,
the approval gate/rollback default, child ordering, complete drift checks and
verified export receipts. The foreign-key signature was additionally compared
with a live read-only query and matched.
It is intentionally stale-sensitive: sessions or ordinary user activity can
invalidate its preflight, which is safer than deleting against an old audit.

## Expected visible result

- **Home:** fake seed-author activity/live sessions disappear; current-challenge
  list is empty (“No current challenges just now” empty state). Spotlight/writing/reading
  navigation, your quotes and real-user activity remain. Club-related sample
  material remains because those records are owner-linked.
- **Discover:** total books 8 → 5; public published candidates 5 → 2 (books 13
  and 22), with the same access rules. Search and filters may show “No books
  found”; no replacement sample books are manufactured.
- **Recommendations:** smaller genuine candidate pool; the three distribution
  books are no longer candidates. Home renders recommendations only when the
  array is nonempty. No paid provider call was made for this audit.
- **Book Clubs:** still all six clubs; James Bond remains. Membership totals
  still include 11 orphan fixture memberships until a separately approved
  exception allows removing those owner-linked rows.
- **Empty states:** source inspection found empty-array handling in Home,
  Discover and BookClubsPage. Removing these rows does not remove schema/static
  templates. No runtime after-deletion simulation was performed, so this is
  source-based confidence, not a promise that every page is bug-free with empty
  data. Existing misleading aggregates/orphan records are not silently repaired.

## Approval questions before a broader plan

1. Should clubs 1–5 and their synthetic children be exceptions to the rule
   protecting content owned by/linked to your account?
2. Should the nine synthetic event-attendance rows be removed so the four
   retained seed accounts can also be removed?
3. Which of the 12 additional test-looking accounts can be confirmed disposable?

Until answered, this committed proposal preserves them. No deletion is approved
by accepting the dry-run report.
