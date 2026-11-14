// Explicit one-time export to private App Storage. No database connection.
// Requires the private read-only snapshot; never reads workspace secrets.
import fs from "node:fs";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { Client } from "@replit/object-storage";
const dir = "generated-artifacts/seed-removal";
const snapshot = JSON.parse(fs.readFileSync(`${dir}/snapshot.json`));
const plan = JSON.parse(fs.readFileSync(`${dir}/plan.json`));
const catalog = JSON.parse(fs.readFileSync(`${dir}/catalog.json`));
const remaining = JSON.parse(fs.readFileSync(`${dir}/remaining.json`));
const data = JSON.parse(fs.readFileSync(`${dir}/metadata.json`));
const prefix = `user-uploads/production/backups/seed-removal/${snapshot.captured_at.slice(0,10)}/${snapshot.captured_at.replace(/[^0-9]/g,"")}/`;
const client = new Client();
const sha = text => crypto.createHash("sha256").update(text).digest("hex");
const literal = value => "'" + String(value).replaceAll("'", "''") + "'";
const predicate = table => `id::text IN (${plan.targets[table].map(literal).join(",")})`;
const fingerprint = table => `(SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.${table} r)`;
const manifest = {captured_at: snapshot.captured_at, prefix, private: true, database: "production",
  purpose: "One-time SELECT export before separately approved deletion; not a database recovery service",
  counts: plan.counts, files: []};
// Validate FK ordering and preservation before producing anything.
const order = Object.keys(plan.targets);
for (const fk of catalog.fks) {
  if (!plan.targets[fk.parent]) continue;
  const match = fk.definition.match(/FOREIGN KEY \(([^)]+)\) REFERENCES \w+\(([^)]+)\)/);
  assert(match, `Unsupported FK: ${fk.conname}`);
  for (const row of data[fk.child] || []) {
    if (!plan.targets[fk.parent].includes(row[match[1]])) continue;
    assert(plan.targets[fk.child]?.includes(row.id), `Protected child: ${fk.child}/${row.id}`);
    assert(order.indexOf(fk.child) < order.indexOf(fk.parent), `Invalid delete order: ${fk.conname}`);
  }
}
assert.equal(plan.targets.users.length,171);
assert(!plan.targets.users.includes("9023199"));
assert(!plan.targets.book_clubs.includes(6) && !plan.targets.photo_stories && !plan.targets.chapters);
assert(plan.keptSeeds.every(id=>!plan.targets.users.includes(id)));
assert.equal(plan.counts.reduce((n,r)=>n+r.delete,0),346);
for (const table of snapshot.tables) {
  const expected = plan.counts.find(r=>r.table===table.table_name);
  assert.equal(table.n,expected.before,`Snapshot count drift: ${table.table_name}`);
  assert.equal(table.rows.length,expected.delete,`Export count mismatch: ${table.table_name}`);
}
async function saveVerified(name, text) {
  const key = prefix+name;
  // Never overwrite an earlier audit export.
  const exists = await client.exists(key);
  if (!exists.ok) throw Error(`Cannot check ${name}`);
  if (exists.value) {
    const old = await client.downloadAsText(key);
    if (!old.ok || sha(old.value)!==sha(text)) throw Error(`Different object already exists: ${name}`);
  } else {
    const uploaded = await client.uploadFromText(key,text);
    if (!uploaded.ok) throw Error(`Upload failed: ${name}`);
  }
  const downloaded = await client.downloadAsText(key);
  assert(downloaded.ok,`Download failed: ${name}`);
  assert.equal(sha(downloaded.value),sha(text),`Checksum mismatch: ${name}`);
  return {key,bytes:Buffer.byteLength(text),sha256:sha(text),download_verified:true};
}
for (const table of snapshot.tables.filter(t=>t.rows.length)) {
  const entry = await saveVerified(`${table.table_name}.json`,JSON.stringify(table.rows,null,2)+"\n");
  manifest.files.push({...entry,table:table.table_name,rows:table.rows.length});
}
const manifestText=JSON.stringify(manifest,null,2)+"\n";
const receipt=await saveVerified("manifest.json",manifestText);
fs.mkdirSync("docs/seed-removal",{recursive:true});
fs.writeFileSync("docs/seed-removal/backup-receipt.json",JSON.stringify({manifest:receipt,files:manifest.files},null,2)+"\n");
const tableRows=plan.counts.map(r=>`| ${r.table} | ${r.before} | ${r.delete} | ${r.keep} | 0 |`).join("\n");
fs.writeFileSync("docs/seed-removal/counts.md",
  `# Exact production inventory\n\nSnapshot: ${snapshot.captured_at}. KEEP includes all unaffected records; REASSIGN is zero.\n\n`+
  "| Table | Before | Delete | Keep | Reassign |\n|---|---:|---:|---:|---:|\n"+tableRows+"\n");
// IDs only; never put account values, password hashes, tokens or credentials in Git.
fs.writeFileSync("docs/seed-removal/candidate-ids.json",JSON.stringify(plan.targets,null,2)+"\n");
const assertions = (after=false) => snapshot.tables.map(t=>{
  const expected=after ? (remaining.find(r=>r.table_name===t.table_name)?.remaining_fingerprint||t.fingerprint) : t.fingerprint;
  return `  IF ${fingerprint(t.table_name)} <> ${literal(expected)} THEN RAISE EXCEPTION 'Data drift or unexpected change: ${t.table_name}'; END IF;`;
}).join("\n");
const fkSignature = catalog.fks.map(f=>`${f.conname}:${f.definition}`).sort().join("\n");
const fkMd5=crypto.createHash("md5").update(fkSignature).digest("hex");
const dryCounts=plan.counts.map(r=>`SELECT '${r.table}' AS table_name,count(*) AS actual_before,${plan.targets[r.table] ? `count(*) FILTER (WHERE ${predicate(r.table)})` : "0"} AS actual_candidates,${r.delete} AS planned_delete,${r.keep} AS planned_keep,0 AS planned_reassign FROM public.${r.table}`).join("\nUNION ALL\n");
const sql=`-- PROPOSAL ONLY. Never executed by the agent.
-- Snapshot ${snapshot.captured_at}; ${prefix}manifest.json
-- Default is fail-closed AND ROLLBACK. Obtain separate approval first.
-- To execute after approval: uncomment SET LOCAL below and replace final ROLLBACK
-- with COMMIT only after reviewing the verification results in the same session.
-- Any drift requires a refreshed audit/export, not bypassing assertions.
-- First block is read-only and can be run by itself.
${dryCounts};

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
-- SET LOCAL bookbridge.seed_removal_approved = '291-row-reviewed-plan';
DO $approval$
BEGIN
 IF current_setting('bookbridge.seed_removal_approved',true) IS DISTINCT FROM '291-row-reviewed-plan'
 THEN RAISE EXCEPTION 'Deletion is NOT approved. This script is a dry-run proposal.'; END IF;
END $approval$;
-- Short maintenance window: block concurrent writes while checking and deleting.
LOCK TABLE ${snapshot.tables.map(t=>'public.'+t.table_name).join(",")} IN SHARE ROW EXCLUSIVE MODE;
DO $preflight$
BEGIN
 IF (SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE') <> 171
 THEN RAISE EXCEPTION 'Table inventory changed'; END IF;
 IF (SELECT md5(string_agg(conname||':'||pg_get_constraintdef(oid),E'\\n' ORDER BY conname COLLATE "C")) FROM pg_constraint WHERE connamespace='public'::regnamespace AND contype='f') <> '${fkMd5}'
 THEN RAISE EXCEPTION 'Foreign keys changed'; END IF;
 IF EXISTS (SELECT 1 FROM pg_trigger WHERE NOT tgisinternal AND tgrelid IN (SELECT oid FROM pg_class WHERE relnamespace='public'::regnamespace))
 THEN RAISE EXCEPTION 'Unexpected user triggers'; END IF;
${assertions()}
END $preflight$;

${order.map(t=>`-- ${plan.targets[t].length} rows; explicit audited IDs only\nDELETE FROM public.${t} WHERE ${predicate(t)};`).join("\n\n")}

DO $verify$
BEGIN
${assertions(true)}
END $verify$;
-- Human-readable verification block; assertions above also preserve every kept row.
${plan.counts.map(r=>`SELECT '${r.table}' AS table_name,count(*) AS actual_remaining,${r.keep} AS expected_remaining FROM public.${r.table}`).join("\nUNION ALL\n")};
SELECT id,jsonb_array_length(story_data->'quotes') AS preserved_quotes FROM public.photo_stories WHERE id IN (12,14);
SELECT id,name FROM public.book_clubs WHERE id=6;
ROLLBACK;
`;
fs.writeFileSync("docs/seed-removal/proposed-delete.sql",sql);
// One indivisible SQL statement: cursor-only execution cannot skip its checks.
const preflightBody=sql.split("DO $preflight$\nBEGIN\n")[1].split("\nEND $preflight$;")[0];
const verification=plan.counts.map(r=>`SELECT '${r.table}' AS table_name,count(*) AS actual_remaining,${r.keep} AS expected_remaining FROM public.${r.table}`).join("\nUNION ALL\n")+";\n"+
 "SELECT id,jsonb_array_length(story_data->'quotes') AS preserved_quotes FROM public.photo_stories WHERE id IN (12,14);\nSELECT id,name FROM public.book_clubs WHERE id=6;\nSELECT id FROM public.users WHERE id='9023199';\nSELECT id,title FROM public.books WHERE id IN (13,22,25,26,27) ORDER BY id;\n";
const batch=`-- DESTRUCTIVE PROPOSAL: NOT EXECUTED. Select this entire file in the console.
-- Console provides the transaction. BEGIN/END inside DO are procedural, not transaction commands.
-- Export: ${prefix}manifest.json
DO $seed_removal$
BEGIN
 PERFORM set_config('lock_timeout','5s',true);
 -- Lock before checking to prevent changes between the check and deletion.
 LOCK TABLE ${snapshot.tables.map(t=>'public.'+t.table_name).join(",")} IN SHARE ROW EXCLUSIVE MODE;
${preflightBody}
${plan.counts.map(r=>` IF (SELECT count(*) FROM public.${r.table}) <> ${r.before} THEN RAISE EXCEPTION 'Count drift: ${r.table}'; END IF;`).join("\n")}
${order.map(t=>` DELETE FROM public.${t} WHERE ${predicate(t)};`).join("\n")}
${assertions(true)}
END;
$seed_removal$;
`;
fs.writeFileSync("docs/seed-removal/preview.sql",dryCounts+";\n");
fs.writeFileSync("docs/seed-removal/proposed-delete.sql",batch);
fs.writeFileSync("docs/seed-removal/verification.sql",verification);
const held=JSON.parse(fs.readFileSync(`${dir}/held-accounts.json`));
const heldRows=held.map(u=>{
 const linked=Object.entries(data).filter(([t])=>t!=="users").flatMap(([t,rows])=>rows.filter(r=>Object.values(r).includes(u.id)).flatMap(r=>Object.entries(r).filter(([k,v])=>/(created_at|updated_at|last_.*at|completed_at|session_date)$/.test(k)&&typeof v==="string").map(([k,v])=>({table:t,column:k,date:v}))));
 linked.sort((a,b)=>b.date.localeCompare(a.date));
 return {...u,last_recorded_activity:linked[0]||null};
});
fs.writeFileSync("docs/seed-removal/held-accounts.json",JSON.stringify(heldRows,null,2)+"\n");
const report=`# Revised seed-removal proposal — NOT EXECUTED

Snapshot: ${snapshot.captured_at}. 346 proposed deletions in 20 tables, zero reassignments.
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
${plan.counts.filter(r=>r.delete).map(r=>`| ${r.table} | ${r.delete} | ${r.keep} | 0 |`).join("\n")}

## Seven held accounts
All seven have zero owned books, chapters, photo-story collections, forum posts and club memberships.
No embedded photo-story reference to these user IDs was found. This does not attribute literary
quote-source names to account identities. All quotes remain untouched regardless.
Dates below are stored timestamp values (without timezone); do not infer a timezone.
| ID | Created | Email domain only | Last recorded associated activity |
|---|---|---|---|
${heldRows.map(u=>`| ${u.id} | ${u.created_at} | ${u.email_domain} | ${u.last_recorded_activity?`${u.last_recorded_activity.date} (${u.last_recorded_activity.table}.${u.last_recorded_activity.column})`:"No activity timestamp found"} |`).join("\n")}

Last activity means the latest timestamp found on associated persisted records, not a verified
last login. Creation/update of the user row and session expiry are not treated as activity.
Logs were not used to infer login history. held-accounts.json contains the per-account counts.

## Fresh private backup
${prefix}

20 full-row JSON files plus manifest.json, 346 rows. Every file and manifest re-downloaded and
SHA-256 verified. Manifest checksum: ${receipt.sha256}. Earlier exports remain untouched.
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
`;
fs.writeFileSync("docs/seed-removal/report.md",report);
console.log(JSON.stringify({exportedRows:346,tableFiles:manifest.files.length,manifest:receipt,offlineAssertions:"passed"},null,2));
