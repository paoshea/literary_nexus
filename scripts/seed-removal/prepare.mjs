// Offline only: reads bounded production metadata; never connects to a database.
import fs from "node:fs";
const dir = "generated-artifacts/seed-removal";
const data = JSON.parse(fs.readFileSync(`${dir}/metadata.json`));
const catalog = JSON.parse(fs.readFileSync(`${dir}/catalog.json`));
const keptSeeds = [];
const targets = {
  cv_documents: [1],
  book_club_event_attendees: data.book_club_event_attendees.filter(r=>data.book_club_events.some(e=>e.id===r.event_id&&e.club_id<=5)).map(r=>r.id),
  book_club_activities: data.book_club_activities.filter(r=>r.club_id<=5).map(r=>r.id),
  book_club_discussions: data.book_club_discussions.filter(r=>r.club_id<=5).map(r=>r.id),
  book_club_events: data.book_club_events.filter(r=>r.club_id<=5).map(r=>r.id),
  book_club_memberships: data.book_club_memberships.filter(r=>r.club_id<=5).map(r=>r.id),
  book_clubs: [1,2,3,4,5],
  activity_logs: data.activity_logs.filter(r => r.user_id.startsWith("seed_")).map(r => r.id),
  live_sessions: [5, 6, 7],
  family_members: [1, 2],
  family_accounts: [1],
  user_writing_stats: [7, 8, 9, 10, 11],
  bullet_journal_entries: [7, 8, 9],
  book_distribution_submissions: [1],
  distribution_partner_credentials: [1, 2, 3],
  books: [76, 77, 78],
  reading_challenges: [1, 2, 3, 4],
  weekly_challenges: [1, 2, 3, 4, 5],
  writing_challenges: [1, 2, 3],
  publisher_organizations: [1],
  users: data.users.filter(r =>
    (r.id.startsWith("seed_") && !keptSeeds.includes(r.id)) ||
    ["dist-test-76z0aw", "dist-test-ljsxxm", "dist-test-5o7jrw","trend-test-jao7cw","trend-test-tu4qpe","trend-test-001","intruder-001","test-user-email-1750207452.261500",
     "user_1750091503443_xkriy791g","user_1758676020534_ur161vs55","user_1758676637257_agfwmaywk","user_1758679705334_bmu0chxun","user_1758682881485_kmr92cmfr","user_1758683220583_ubp2l2g0f","47254b3c-70a5-48ab-b66e-c41fccbd1367"].includes(r.id)
  ).map(r => r.id).sort(),
  organizations: [4,5,6,9],
};
for (const [table, ids] of Object.entries(targets)) {
  if (!ids.length) { delete targets[table]; continue; }
  if (data[table].filter(r => ids.includes(r.id)).length !== ids.length) throw Error(table);
}
const counts = catalog.counts.map(({table_name, n}) => ({
  table: table_name, before: n, delete: targets[table_name]?.length || 0,
  keep: n - (targets[table_name]?.length || 0), reassign: 0,
}));
fs.writeFileSync(`${dir}/plan.json`, JSON.stringify({targets, counts, keptSeeds}, null, 2));
console.log(counts.filter(r => r.delete));
console.log("Total proposed deletes:", counts.reduce((n,r)=>n+r.delete,0));
