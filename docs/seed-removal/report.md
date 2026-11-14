# Revised seed-removal proposal — NOT EXECUTED

Snapshot: 2026-11-14T12:59:08.620766+00:00. 346 proposed deletions in 20 tables, zero reassignments.
See counts.md for all 171 tables and candidate-ids.json for every explicit target.

## Approved scope exceptions
Delete clubs 1–5 and their synthetic children, including owner-linked fixture rows.
Keep James Bond (6) and its children. Delete all 163 seed accounts, the three distribution
accounts, and the five newly confirmed accounts. Delete organizations 4–6 and 9,
publisher_organizations 1. Keep book 22 and all seven held accounts. Family Book remains
213 quotes; Wisdom Collection remains two. Owner 9023199 and books 13,25,26,27 remain.

## Exact changed-table counts
| Table | Delete | Keep | Reassign |
|---|---:|---:|---:|
| activity_logs | 96 | 3 | 0 |
| book_club_discussions | 3 | 0 | 0 |
| book_club_event_attendees | 11 | 0 | 0 |
| book_club_events | 6 | 0 | 0 |
| book_club_memberships | 16 | 0 | 0 |
| book_clubs | 5 | 1 | 0 |
| book_distribution_submissions | 1 | 0 | 0 |
| books | 3 | 5 | 0 |
| bullet_journal_entries | 3 | 2 | 0 |
| distribution_partner_credentials | 3 | 0 | 0 |
| family_accounts | 1 | 0 | 0 |
| family_members | 2 | 0 | 0 |
| live_sessions | 3 | 0 | 0 |
| organizations | 4 | 1 | 0 |
| publisher_organizations | 1 | 0 | 0 |
| reading_challenges | 4 | 0 | 0 |
| user_writing_stats | 5 | 0 | 0 |
| users | 171 | 15 | 0 |
| weekly_challenges | 5 | 0 | 0 |
| writing_challenges | 3 | 0 | 0 |

## Seven held accounts
All seven have zero owned books, chapters, photo-story collections, forum posts and club memberships.
No embedded photo-story reference to these user IDs was found. This does not attribute literary
quote-source names to account identities. All quotes remain untouched regardless.
Dates below are stored timestamp values (without timezone); do not infer a timezone.
| ID | Created | Email domain only | Last recorded associated activity |
|---|---|---|---|
| user_1750091503443_xkriy791g | 2025-06-16T16:31:43.711415 | example.com | No activity timestamp found |
| user_1758676020534_ur161vs55 | 2025-09-24T01:07:00.820214 | example.com | No activity timestamp found |
| user_1758676637257_agfwmaywk | 2025-09-24T01:17:17.544962 | example.com | No activity timestamp found |
| user_1758679705334_bmu0chxun | 2025-09-24T02:08:25.657784 | example.com | No activity timestamp found |
| user_1758682881485_kmr92cmfr | 2025-09-24T03:01:21.774657 | example.com | No activity timestamp found |
| user_1758683220583_ubp2l2g0f | 2025-09-24T03:07:00.859743 | example.com | No activity timestamp found |
| 47254b3c-70a5-48ab-b66e-c41fccbd1367 | 2025-10-27T20:57:52.765024 | bookbridge.com | 2025-12-18T21:45:11.804572 (cv_documents.created_at) |

Last activity means the latest timestamp found on associated persisted records, not a verified
last login. Creation/update of the user row and session expiry are not treated as activity.
Logs were not used to infer login history. held-accounts.json contains the per-account counts.

## Fresh private backup
user-uploads/production/backups/seed-removal/2026-11-14/202611141259086207660000/

20 full-row JSON files plus manifest.json, 346 rows. Every file and manifest re-downloaded and
SHA-256 verified. Manifest checksum: b44e1565b0c51aa29bb4b3cc7526c2dc26105b1910c4bafbe05937712574e879. Earlier exports remain untouched.
Full rows are private and excluded from Git/deployment. No public download links.
Before/after fingerprints and exports were captured in a single SELECT snapshot.

## Console instructions — read carefully
1. Recommended quiet window: 02:00–03:00 Costa Rica time (08:00–09:00 UTC), provided nobody
   is actively editing/signing in. This is a recommendation, not a measured lowest-traffic period.
   Do not publish or run other maintenance concurrently. Obtain a fresh audit/export near that
   window: whole-table fingerprints deliberately reject even unrelated changes, including sessions.
2. Open the PRODUCTION database console and confirm the correct project/environment.
3. Paste preview.sql alone. SELECT ALL text, then Run. It is read-only. Check actual_before,
   actual_candidates and planned counts against counts.md. Stop on any mismatch.
4. Only when ready to delete, paste proposed-delete.sql into a cleared editor. SELECT ALL
   text from DO through its final semicolon and Run ONCE. There are no SQL transaction commands.
   The one DO statement contains the lock, checks, every delete, and preservation assertions.
   Its procedural BEGIN/END is PL/pgSQL structure, NOT a transaction BEGIN/COMMIT.
   The console supplies the transaction; any exception aborts the entire statement/batch.
   Success commits the removal under the console's transaction behavior; there is no later
   rollback step. Never run extracted DELETE statements separately.
5. On count/fingerprint drift, lock timeout, syntax error or other failure, STOP. Do not remove
   guards or change expected hashes. Refresh the audit/export and regenerate the plan.
6. Paste verification.sql alone; SELECT ALL, Run. Counts must equal expected_remaining;
   Family Book 12 must show 213 quotes, Wisdom Collection 14 two, James Bond 6 must exist,
   owner 9023199 must exist and books 13,22,25,26,27 must remain.
7. Do not rerun the deletion after success. A repeat is expected to fail the original fingerprints.

Short write-blocking locks protect the check/delete boundary; readers can continue. No new
schema objects or triggers are installed. No database writes/deletions were performed by the agent.
SQL has not been executed against a database: validation is offline plus read-only catalog checks,
not a claim of a console-tested deletion. Use production recovery tooling if recovery is needed;
this private row export is not a substitute for point-in-time recovery.

## Expected UI
Book Clubs leaves only James Bond; seed club posts/events/activity disappear. Discover and
recommendations lose books 76–78; books 13 and 22 remain published candidates and personal drafts
remain intact. Home retains its empty challenge state and real-user content. Source inspection
found empty-array handling; no after-deletion browser simulation has been run.
