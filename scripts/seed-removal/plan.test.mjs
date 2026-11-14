import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const sql=fs.readFileSync("docs/seed-removal/proposed-delete.sql","utf8");
const ids=JSON.parse(fs.readFileSync("docs/seed-removal/candidate-ids.json"));
const receipt=JSON.parse(fs.readFileSync("docs/seed-removal/backup-receipt.json"));

test("only 346 explicit audited rows in 20 tables are proposed",()=>{
  assert.equal(Object.keys(ids).length,20);
  assert.equal(Object.values(ids).flat().length,346);
  const statements=[...sql.matchAll(/^\s*DELETE FROM public\.(\w+) WHERE id::text IN \(([^)]+)\);$/gm)];
  assert.equal(statements.length,20);
  for(const [,table,list] of statements) {
    const actual=[...list.matchAll(/'([^']+)'/g)].map(m=>m[1]);
    assert.deepEqual(actual,ids[table].map(String));
  }
});
test("protected quotes, James Bond, real owner and chapters excluded",()=>{
  for(const table of ["photo_stories","chapters","notifications","sessions","book_club_activities"])
    assert(!ids[table]);
  assert(!ids.users.includes("9023199"));
  assert(!ids.book_clubs.includes(6));
  assert(!ids.books.includes(22));
  assert(!ids.users.some(id=>/^user_17/.test(id)));
});
test("one atomic DO encloses every delete and all guards",()=>{
  assert.equal([...sql.matchAll(/^DO /gm)].length,1);
  assert(sql.indexOf("RAISE EXCEPTION 'Count drift:")<sql.indexOf(" DELETE FROM"));
  assert(sql.trim().endsWith("END;\n$seed_removal$;"));
  assert(!/^(BEGIN|COMMIT|ROLLBACK);/m.test(sql));
  assert(!sql.includes("IN ()"));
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
  assert.equal(receipt.files.length,20);
  assert.equal(receipt.files.reduce((n,f)=>n+f.rows,0),346);
  for(const f of [receipt.manifest,...receipt.files]){
    assert(f.key.startsWith("user-uploads/production/backups/seed-removal/2026-11-14/"));
    assert.equal(f.download_verified,true);
    assert.match(f.sha256,/^[a-f0-9]{64}$/);
    assert(f.bytes>0);
  }
});
