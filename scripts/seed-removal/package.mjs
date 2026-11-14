// One-time private export and offline SQL generation. Never connects to a database.
import fs from "node:fs";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { Client } from "@replit/object-storage";
import {buildScope,literal,ident} from "./scope.mjs";
const dir="generated-artifacts/seed-removal", out="docs/seed-removal";
const read=n=>JSON.parse(fs.readFileSync(`${dir}/${n}.json`));
const snapshot=read("snapshot"), plan=read("plan"), catalog=read("catalog"), data=read("metadata");
const scope=buildScope(plan,catalog,data), order=Object.keys(plan.targets);
const total=Object.values(plan.targets).reduce((n,ids)=>n+ids.length,0);
assert.equal(total,354);
assert.equal(plan.targets.users.length,178);
assert.deepEqual(plan.targets.cv_documents,[1]);
assert(!plan.targets.users.includes("9023199"));
assert(!plan.targets.books.includes(22)&&!plan.targets.book_clubs.includes(6));
for(const fk of scope.relevantFks){
  if(!plan.targets[fk.parent])continue;
  const [,column]=fk.definition.match(/FOREIGN KEY \((\w+)\)/);
  for(const row of data[fk.child]||[]){
    if(!plan.targets[fk.parent].includes(row[column]))continue;
    assert(plan.targets[fk.child]?.includes(row.id),`Unplanned dependent: ${fk.child}/${row.id}`);
    assert(order.indexOf(fk.child)<order.indexOf(fk.parent),`Order: ${fk.conname}`);
  }
}
for(const table of snapshot.tables){
  assert.equal(table.rows.length,plan.targets[table.table_name]?.length||0);
  const count=plan.counts.find(c=>c.table===table.table_name);
  count.before=table.n;count.keep=table.n-count.delete;
}
for(const g of scope.guards){
  const result=snapshot.guards.find(r=>r.key===g.key);
  assert(result,`Missing guard ${g.key}`);
  if(g.kind==="inbound")assert.equal(result.after_n,0,`Unplanned dependent at ${g.key}`);
}
for(const [key,n]of Object.entries({"protected:owner":1,"protected:books":5,"protected:chapters":9,"protected:quotes":2,"protected:JamesBond":1}))
  assert.equal(snapshot.guards.find(g=>g.key===key).n,n,`Protected row absent: ${key}`);
const prefix=`user-uploads/production/backups/seed-removal/${snapshot.captured_at.slice(0,10)}/${snapshot.captured_at.replace(/[^0-9]/g,"")}/`;
const client=new Client();
const sha=text=>crypto.createHash("sha256").update(text).digest("hex");
async function saveVerified(name,text){
  const key=prefix+name, exists=await client.exists(key);
  assert(exists.ok,`Existence check failed: ${name}`);
  if(exists.value){
    const old=await client.downloadAsText(key);
    assert(old.ok&&sha(old.value)===sha(text),`Refusing overwrite: ${name}`);
  }else{assert((await client.uploadFromText(key,text)).ok,`Upload failed: ${name}`);}
  const downloaded=await client.downloadAsText(key);
  assert(downloaded.ok&&sha(downloaded.value)===sha(text),`Download verification failed: ${name}`);
  return {key,bytes:Buffer.byteLength(text),sha256:sha(text),download_verified:true};
}
const files=[];
for(const t of snapshot.tables.filter(t=>t.rows.length))
  files.push({...await saveVerified(`${t.table_name}.json`,JSON.stringify(t.rows,null,2)+"\n"),table:t.table_name,rows:t.rows.length});
const manifest={captured_at:snapshot.captured_at,prefix,private:true,counts:plan.counts,files,
  guards:snapshot.guards,purpose:"One-time private SELECT export before user-executed cleanup"};
const receipt=await saveVerified("manifest.json",JSON.stringify(manifest,null,2)+"\n");
fs.writeFileSync(`${out}/backup-receipt.json`,JSON.stringify({manifest:receipt,files},null,2)+"\n");
fs.writeFileSync(`${out}/candidate-ids.json`,JSON.stringify(plan.targets,null,2)+"\n");
fs.writeFileSync(`${out}/guard-scope.json`,JSON.stringify(scope.guards,null,2)+"\n");
const hash=(t,w)=>`(SELECT md5(coalesce(string_agg(md5(to_jsonb(r)::text),'' ORDER BY md5(to_jsonb(r)::text)),'')) FROM public.${ident(t)} r WHERE ${w})`;
const count=(t,w)=>`(SELECT count(*) FROM public.${ident(t)} WHERE ${w})`;
const assertions=after=>scope.guards.map(g=>{
  const r=snapshot.guards.find(r=>r.key===g.key), w=after?g.afterWhere:g.where;
  const n=after?r.after_n:r.n, h=after?r.after_fingerprint:r.fingerprint;
  return ` IF ${count(g.table,w)} <> ${n} OR ${hash(g.table,w)} <> '${h}' THEN RAISE EXCEPTION 'Drift/preservation failure: ${g.key}'; END IF;`;
}).join("\n");
const config=`(SELECT ${literal(JSON.stringify(plan.targets))}::jsonb AS cleanup_plan) config`;
const preview=(after=false)=>`SELECT check_name,actual_count,expected_count,count_matches,fingerprint_matches FROM ${config} CROSS JOIN LATERAL (\n`+
  scope.guards.map(g=>{
    const r=snapshot.guards.find(r=>r.key===g.key),w=after?g.afterWhere:g.where;
    const n=after?r.after_n:r.n,h=after?r.after_fingerprint:r.fingerprint;
    return `SELECT ${literal(g.key)} AS check_name,${count(g.table,w)} AS actual_count,${n} AS expected_count,${count(g.table,w)}=${n} AS count_matches,${hash(g.table,w)}='${h}' AS fingerprint_matches`;
  }).join("\nUNION ALL\n")+"\n) checks ORDER BY check_name;\n";
const human=`SELECT id,jsonb_array_length(story_data->'quotes') AS quotes FROM public.photo_stories WHERE id IN (12,14);
SELECT id,name FROM public.book_clubs WHERE id=6;
SELECT id FROM public.users WHERE id='9023199';
SELECT id,title FROM public.books WHERE id IN (13,22,25,26,27) ORDER BY id;
SELECT id,book_id FROM public.chapters ORDER BY id;
`;
fs.writeFileSync(`${out}/preview.sql`,"-- READ ONLY. All count_matches/fingerprint_matches must be true.\n"+preview()+human);
fs.writeFileSync(`${out}/verification.sql`,"-- READ ONLY, run after successful deletion. All checks must be true.\n"+preview(true)+human);
const fkMd5=crypto.createHash("md5").update(scope.relevantFks.map(f=>`${f.conname}:${f.definition}`).sort().join("\n")).digest("hex");
const targetTableNames=order.map(literal).join(",");
const quoteAssert=` IF (SELECT jsonb_array_length(story_data->'quotes') FROM public.photo_stories WHERE id=12) IS DISTINCT FROM 213
 OR (SELECT jsonb_array_length(story_data->'quotes') FROM public.photo_stories WHERE id=14) IS DISTINCT FROM 2
 THEN RAISE EXCEPTION 'Protected quote count changed'; END IF;`;
const sql=`-- USER-EXECUTED DESTRUCTIVE PROPOSAL. Agent did not execute it.
-- SELECT ALL in the production console. Its transaction wraps this ONE statement.
-- Snapshot ${snapshot.captured_at}; backup ${prefix}manifest.json
DO $seed_removal$
DECLARE cleanup_plan constant jsonb := ${literal(JSON.stringify(plan.targets))}::jsonb;
BEGIN
 PERFORM set_config('lock_timeout','5s',true);
 LOCK TABLE ${scope.lockTables.map(t=>"public."+ident(t)).join(",")} IN SHARE ROW EXCLUSIVE MODE;
 IF (SELECT md5(string_agg(conname||':'||pg_get_constraintdef(oid),E'\\n' ORDER BY conname COLLATE "C")) FROM pg_constraint WHERE connamespace='public'::regnamespace AND contype='f' AND (conrelid::regclass::text IN (${targetTableNames}) OR confrelid::regclass::text IN (${targetTableNames}))) IS DISTINCT FROM '${fkMd5}'
 THEN RAISE EXCEPTION 'Relevant foreign keys changed'; END IF;
 IF EXISTS(SELECT 1 FROM pg_trigger WHERE NOT tgisinternal AND tgrelid::regclass::text IN (${targetTableNames})) THEN RAISE EXCEPTION 'Unexpected target-table triggers'; END IF;
${assertions(false)}
${quoteAssert}
${order.map(t=>` DELETE FROM public.${ident(t)} WHERE id::text IN (${plan.targets[t].map(literal).join(",")});`).join("\n")}
${assertions(true)}
${quoteAssert}
END;
$seed_removal$;
`;
fs.writeFileSync(`${out}/proposed-delete.sql`,sql);
fs.writeFileSync(`${out}/counts.md`,`# Production inventory at ${snapshot.captured_at}\n\nWhole-table counts are informational, NOT drift gates. Reassignments: zero.\n\n| Table | Before | Delete | Keep | Reassign |\n|---|---:|---:|---:|---:|\n`+plan.counts.map(r=>`| ${r.table} | ${r.before} | ${r.delete} | ${r.keep} | 0 |`).join("\n")+"\n");
const report=`# Final seed-removal dry run — ready for user execution

Snapshot: ${snapshot.captured_at}. **354 deletions in 21 tables, zero reassignments.**
All seven formerly held accounts are now deletion targets. The UUID account's CV document
is cv_documents 1. CV document 4, all nine compile events and both generation logs belong
to the real owner and remain. There are no CV child records owned by the UUID account.
All 163 seeds and 15 confirmed test accounts (178 users) are targeted; eight users remain.
James Bond 6 and all its children, book 22, owner 9023199 and books 13/25/26/27, all nine
chapters, Family Book 12 (213 quotes), and Wisdom Collection 14 (two quotes) are protected.

## Updated affected-table counts
| Table | Delete | Keep |
|---|---:|---:|
${plan.counts.filter(r=>r.delete).map(r=>`| ${r.table} | ${r.delete} | ${r.keep} |`).join("\n")}

## Fresh private export
${prefix}

21 full-row JSON files plus manifest.json, all re-downloaded and SHA-256 verified.
Manifest checksum: ${receipt.sha256}. Previous exports untouched. Raw rows/credentials
are not in Git or publicly linked. Counts and fingerprints were captured alongside
the export in one read-only SELECT snapshot. Full counts: counts.md.

## Narrow drift checks
No global table-count or whole-database fingerprint gate remains. There are
${scope.guards.length} row-scoped checks: exact deletion IDs, linked rows across incoming/outgoing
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
`;
fs.writeFileSync(`${out}/report.md`,report);
console.log(JSON.stringify({rows:total,tables:files.length,guards:scope.guards.length,receipt},null,2));
