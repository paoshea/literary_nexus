import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as orm from "drizzle-orm";
import * as dates from "../shared/calendar-date.ts";
test("writing goals create, list and edit against the real legacy table shape", async () => {
  assert.notEqual(process.env.NODE_ENV, "production");
  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("CREATE TEMP TABLE writing_goals (LIKE public.writing_goals INCLUDING DEFAULTS INCLUDING CONSTRAINTS) ON COMMIT DROP");
    await client.query("CREATE TEMP SEQUENCE writing_goal_test_seq");
    await client.query("ALTER TABLE pg_temp.writing_goals ALTER COLUMN id SET DEFAULT nextval('pg_temp.writing_goal_test_seq')");
    await client.query("SET LOCAL search_path TO pg_temp");
    const db = drizzle({ client });
    const mod = { exports: {} };
    new Function("require", "module", "exports", ts.transpile(fs.readFileSync("server/writing-goal-store.ts", "utf8"), { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }))(
      name => name === "drizzle-orm" ? orm : name.includes("calendar-date") ? dates : { db }, mod, mod.exports);
    const store = mod.exports;
    const created = await store.insertGoal({ userId: "fixture", goalType: "daily_words", targetValue: 5000, metadata: { title: "Actual title", description: "Actual description" } });
    assert.equal(created.goalType, "daily_words");
    assert.equal(created.metadata.title, "Actual title");
    assert.ok(created.deadline);
    assert.equal((await store.listGoals("fixture")).length, 1);
    assert.equal((await store.listGoals("other")).length, 0);
    const updated = await store.editGoal(created.id, { currentProgress: 120, isActive: false });
    assert.equal(updated.currentProgress, 120);
    assert.equal(updated.isActive, false);
    const dated = await store.insertGoal({ userId: "fixture", goalType: "daily_words", targetValue: 10, deadline: "2026-11-20" });
    assert.equal(dated.deadline, "2026-11-20");
    assert.equal((await store.listGoals("fixture")).find(g => g.id === dated.id).deadline, "2026-11-20");
    const changed = await store.editGoal(dated.id, { deadline: "2026-11-21" });
    assert.equal(changed.deadline, "2026-11-21");
    await assert.rejects(store.editGoal(-1, {}), /not found/);
  } finally {
    await client.query("ROLLBACK");
    client.release();
    await pool.end();
  }
});
