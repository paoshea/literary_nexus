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
const prefix = `user-uploads/production/backups/seed-removal/${snapshot.captured_at.slice(0,10)}/`;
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
assert.equal(plan.targets.users.length,162);
assert(!plan.targets.users.includes("9023199"));
assert(!plan.targets.book_clubs && !plan.targets.photo_stories && !plan.targets.chapters);
assert(plan.keptSeeds.every(id=>!plan.targets.users.includes(id)));
assert.equal(plan.counts.reduce((n,r)=>n+r.delete,0),291);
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
console.log(JSON.stringify({exportedRows:291,tableFiles:manifest.files.length,manifest:receipt,offlineAssertions:"passed"},null,2));
