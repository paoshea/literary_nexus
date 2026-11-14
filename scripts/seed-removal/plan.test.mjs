import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const sql=fs.readFileSync("docs/seed-removal/proposed-delete.sql","utf8");
const ids=JSON.parse(fs.readFileSync("docs/seed-removal/candidate-ids.json"));
const receipt=JSON.parse(fs.readFileSync("docs/seed-removal/backup-receipt.json"));

test("only 354 explicit audited rows in 21 tables are proposed",()=>{
  assert.equal(Object.keys(ids).length,21);
  assert.equal(Object.values(ids).flat().length,354);
  const statements=[...sql.matchAll(/^\s*DELETE FROM public\."(\w+)" WHERE id::text IN \(([^)]+)\);$/gm)];
  assert.equal(statements.length,21);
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
  assert.equal(ids.users.filter(id=>/^user_17/.test(id)).length,6);
  assert(ids.users.includes("47254b3c-70a5-48ab-b66e-c41fccbd1367"));
  assert.deepEqual(ids.cv_documents,[1]);
});
test("one atomic DO encloses every delete and all guards",()=>{
  assert.equal([...sql.matchAll(/^DO /gm)].length,1);
  assert(sql.indexOf("RAISE EXCEPTION 'Drift/preservation failure:")<sql.indexOf(" DELETE FROM"));
  assert(sql.trim().endsWith("END;\n$seed_removal$;"));
  assert(!/^(BEGIN|COMMIT|ROLLBACK);/m.test(sql));
  assert(!sql.includes("IN ()"));
  assert(!/^(DROP|TRUNCATE|CREATE|ALTER)\b/m.test(sql));
});
test("children precede parents",()=>{
  const before=(a,b)=>assert(sql.indexOf(`DELETE FROM public."${a}" `)<sql.indexOf(`DELETE FROM public."${b}" `));
  before("family_members","family_accounts");
  before("book_distribution_submissions","books");
  before("books","users");
  before("distribution_partner_credentials","users");
});
test("only scoped rows have before and after fingerprints",()=>{
  const guards=JSON.parse(fs.readFileSync("docs/seed-removal/guard-scope.json"));
  assert.equal([...sql.matchAll(/RAISE EXCEPTION 'Drift\/preservation failure:/g)].length,guards.length*2);
  for(const g of guards.filter(g=>["sessions","notifications","user_analytics","activity_logs"].includes(g.table)))
    assert.notEqual(g.where,"true");
  assert(sql.includes("Relevant foreign keys changed"));
  assert(sql.includes("Unexpected target-table triggers"));
  assert(sql.includes("IN SHARE ROW EXCLUSIVE MODE"));
  assert(!sql.includes("Count drift:"));
  assert(!sql.includes("information_schema.tables"));
});
test("private export receipts cover every candidate table and are verified",()=>{
  assert.equal(receipt.files.length,21);
  assert.equal(receipt.files.reduce((n,f)=>n+f.rows,0),354);
  for(const f of [receipt.manifest,...receipt.files]){
    assert(f.key.startsWith("user-uploads/production/backups/seed-removal/2026-11-14/"));
    assert.equal(f.download_verified,true);
    assert.match(f.sha256,/^[a-f0-9]{64}$/);
    assert(f.bytes>0);
  }
});
