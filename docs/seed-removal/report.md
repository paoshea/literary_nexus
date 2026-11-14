# Final seed-removal dry run — ready for user execution

Snapshot: 2026-11-14T13:11:39.545373+00:00. **354 deletions in 21 tables, zero reassignments.**
All seven formerly held accounts are now deletion targets. The UUID account's CV document
is cv_documents 1. CV document 4, all nine compile events and both generation logs belong
to the real owner and remain. There are no CV child records owned by the UUID account.
All 163 seeds and 15 confirmed test accounts (178 users) are targeted; eight users remain.
James Bond 6 and all its children, book 22, owner 9023199 and books 13/25/26/27, all nine
chapters, Family Book 12 (213 quotes), and Wisdom Collection 14 (two quotes) are protected.

## Updated affected-table counts
| Table | Delete | Keep |
|---|---:|---:|
| activity_logs | 96 | 3 |
| book_club_discussions | 3 | 0 |
| book_club_event_attendees | 11 | 0 |
| book_club_events | 6 | 0 |
| book_club_memberships | 16 | 0 |
| book_clubs | 5 | 1 |
| book_distribution_submissions | 1 | 0 |
| books | 3 | 5 |
| bullet_journal_entries | 3 | 2 |
| cv_documents | 1 | 1 |
| distribution_partner_credentials | 3 | 0 |
| family_accounts | 1 | 0 |
| family_members | 2 | 0 |
| live_sessions | 3 | 0 |
| organizations | 4 | 1 |
| publisher_organizations | 1 | 0 |
| reading_challenges | 4 | 0 |
| user_writing_stats | 5 | 0 |
| users | 178 | 8 |
| weekly_challenges | 5 | 0 |
| writing_challenges | 3 | 0 |

## Fresh private export
user-uploads/production/backups/seed-removal/2026-11-14/202611141311395453730000/

21 full-row JSON files plus manifest.json, all re-downloaded and SHA-256 verified.
Manifest checksum: 241644a970a15018048c5b9b2e3b2fede6b8b58187aef5984b5004e1c07ec0a8. Previous exports untouched. Raw rows/credentials
are not in Git or publicly linked. Counts and fingerprints were captured alongside
the export in one read-only SELECT snapshot. Full counts: counts.md.

## Narrow drift checks
No global table-count or whole-database fingerprint gate remains. There are
330 row-scoped checks: exact deletion IDs, linked rows across incoming/outgoing
FKs, known identity/business references without FKs, and the explicit protected records.
The guard scope is in guard-scope.json. Relevant FK definitions and target-table triggers
are checked. New or modified dependent records require a fresh audit, not a cascade.

Unrelated sessions, notifications, analytics and log rows are excluded from fingerprints.
For example, notification checks select ONLY rows associated with target user IDs,
not owner notifications or the rest of the table. No new-target session or reset token
existed at capture; if one appears before execution, the preflight aborts rather than
silently leaving it behind. Normal unrelated sign-ins do not cause fingerprint drift.
Changes to your explicitly protected user row itself still abort, as requested.

Short table-level locks on targets/adjacent reference tables/protected tables keep checks
and deletes race-free; a concurrent long-running write may cause a 5-second lock timeout.
Such a timeout changes nothing. This is separate from unrelated data fingerprint drift.
Post-deletion hashes also verify preserved parents and protected records before commit.

## Run now/within the next hour
No 02:00 window is required. Avoid using the app or publishing during the operation.
1. Open the correct production database console.
2. Paste preview.sql, SELECT ALL, Run. Every count_matches and fingerprint_matches must
   be true. Inspect the protected rows and quote counts. If false, stop and refresh.
3. Replace the editor with proposed-delete.sql, SELECT ALL and Run ONCE.
   This is one DO statement; the console supplies its transaction. Internal procedural
   BEGIN/END is not transaction control. There is no COMMIT/ROLLBACK statement or
   separate unchecked delete to accidentally run with the cursor.
   Success commits; any exception aborts all deletes. Never extract individual DELETEs.
4. Replace the editor with verification.sql, SELECT ALL, Run. All checks must be true;
   Family Book must remain 213, Wisdom Collection two, James Bond and your account/books/
   chapters must remain. Do not rerun the delete after success.
5. On any drift/error/lock timeout, stop. Do not bypass guards or change expected hashes.

No production database writes, deletions, schema changes, emails or paid calls were made.
The delete statement has NOT been executed or transaction-tested in a database.
Validation is offline regression checks plus read-only production preview.
The export is a private row export, not a replacement for production recovery tooling.
