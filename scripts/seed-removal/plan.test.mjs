import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const sql=fs.readFileSync("docs/seed-removal/proposed-delete.sql","utf8");
const ids=JSON.parse(fs.readFileSync("docs/seed-removal/candidate-ids.json"));
const receipt=JSON.parse(fs.readFileSync("docs/seed-removal/backup-receipt.json"));

test("only 291 explicit audited rows in 13 tables are proposed",()=>{
  assert.equal(Object.keys(ids).length,13);
  assert.equal(Object.values(ids).flat().length,291);
  const statements=[...sql.matchAll(/^DELETE FROM public\.(\w+) WHERE id::text IN \(([^)]+)\);$/gm)];
  assert.equal(statements.length,13);
  for(const [,table,list] of statements) {
    const actual=[...list.matchAll(/'([^']+)'/g)].map(m=>m[1]);
    assert.deepEqual(actual,ids[table].map(String));
  }
});
test("protected quotes, clubs, real owner, chapters and linked seeds excluded",()=>{
  for(const table of ["photo_stories","book_clubs","chapters","notifications","sessions","book_club_event_attendees"])
    assert(!ids[table]);
  for(const id of ["9023199","seed_user_1014","seed_user_1015","seed_user_1016","seed_user_1017"])
    assert(!ids.users.includes(id));
});
test("gate fails closed before deletes and transaction defaults to rollback",()=>{
  assert(sql.indexOf("DO $approval$")<sql.indexOf("\nDELETE FROM"));
  assert(sql.includes("-- SET LOCAL bookbridge.seed_removal_approved"));
  assert(sql.trim().endsWith("ROLLBACK;"));
  assert(!/^COMMIT;/m.test(sql));
  assert(!/^(DROP|TRUNCATE|CREATE|ALTER)\b/m.test(sql));
});
test("children precede parents",()=>{
  const before=(a,b)=>assert(sql.indexOf(`DELETE FROM public.${a} `)<sql.indexOf(`DELETE FROM public.${b} `));
  before("family_members","family_accounts");
  before("book_distribution_submissions","books");
  before("books","users");
  before("distribution_partner_credentials","users");
});
test("all 171 tables have before and after fingerprints",()=>{
  assert.equal([...sql.matchAll(/RAISE EXCEPTION 'Data drift or unexpected change:/g)].length,342);
  assert(sql.includes("Foreign keys changed"));
  assert(sql.includes("Unexpected user triggers"));
  assert(sql.includes("IN SHARE ROW EXCLUSIVE MODE"));
});
test("private export receipts cover every candidate table and are verified",()=>{
  assert.equal(receipt.files.length,13);
  assert.equal(receipt.files.reduce((n,f)=>n+f.rows,0),291);
  for(const f of [receipt.manifest,...receipt.files]){
    assert(f.key.startsWith("user-uploads/production/backups/seed-removal/2026-11-14/"));
    assert.equal(f.download_verified,true);
    assert.match(f.sha256,/^[a-f0-9]{64}$/);
    assert(f.bytes>0);
  }
});
