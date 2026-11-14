import test from "node:test";
import assert from "node:assert/strict";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { drizzle } from "drizzle-orm/neon-serverless";
import { calendarDate, formatCalendarDate, calendarDaysUntil } from "../shared/calendar-date.ts";
import { joinCoReadingMembership } from "../server/co-reading-membership.ts";
import { fetchCoReadingSession, fetchCoReadingList } from "../client/src/lib/co-reading-query.ts";
import { QueryClient } from "@tanstack/react-query";
import { readFileSync } from "node:fs";

test("co-reading reload does not send a leave beacon; explicit Leave remains", () => {
  const page = readFileSync("client/src/pages/co-reading-session.tsx", "utf8");
  assert.doesNotMatch(page, /sendBeacon|beforeunload/);
  assert.match(page, /apiRequest\('POST', `\/api\/co-reading\/sessions\/\$\{id\}\/leave`\)/);
});

test("calendar deadlines do not shift a day in America/Costa_Rica", () => {
  const original = process.env.TZ;
  process.env.TZ = "America/Costa_Rica";
  try {
    assert.equal(calendarDate("2026-11-20T00:00:00.000Z"), "2026-11-20");
    assert.equal(formatCalendarDate("2026-11-20", "en-US"), "11/20/2026");
    assert.equal(formatCalendarDate("2026-11-20T00:00:00.000Z", "en-US"), "11/20/2026");
    assert.equal(calendarDaysUntil("2026-11-20", new Date("2026-11-20T05:59:00Z")), 1);
    assert.equal(calendarDaysUntil("2026-11-20", new Date("2026-11-20T06:01:00Z")), 0);
    assert.throws(() => calendarDate("2026-02-30"), /Invalid/);
  } finally {
    if (original === undefined) delete process.env.TZ; else process.env.TZ = original;
  }
});

test("deleted or ended co-reading session replaces cached data; missing lists stay arrays", async () => {
  const oldFetch = global.fetch;
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 0 } } });
  try {
    const key = ["/api/co-reading/sessions", 999];
    global.fetch = async () => new Response(JSON.stringify({ id: 999, book_id: 12, is_active: true }));
    assert.equal((await client.fetchQuery({ queryKey: key, queryFn: () => fetchCoReadingSession(999) })).id, 999);
    global.fetch = async () => new Response('{"error":"Session not found"}', { status: 404 });
    assert.equal(await client.fetchQuery({ queryKey: key, queryFn: () => fetchCoReadingSession(999) }), null);
    assert.equal(client.getQueryData(key), null);
    assert.deepEqual(await fetchCoReadingList("/missing"), []);
    global.fetch = async () => new Response('{"id":999,"is_active":false}');
    assert.equal(await fetchCoReadingSession(999), null);
    global.fetch = async () => new Response("error", { status: 500 });
    await assert.rejects(fetchCoReadingSession(999), /Could not load/);
  } finally { global.fetch = oldFetch; client.clear(); }
});

test("setup + page and concurrent co-reading joins announce only one membership", async () => {
  assert.notEqual(process.env.NODE_ENV, "production");
  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const table of ["co_reading_participants", "co_reading_messages"]) {
      await client.query(`CREATE TEMP TABLE ${table} (LIKE public.${table} INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES) ON COMMIT DROP`);
      await client.query(`CREATE TEMP SEQUENCE ${table}_fixture_seq`);
      await client.query(`ALTER TABLE pg_temp.${table} ALTER COLUMN id SET DEFAULT nextval('pg_temp.${table}_fixture_seq')`);
    }
    await client.query("SET LOCAL search_path TO pg_temp");
    const db = drizzle({ client });
    await joinCoReadingMembership(db, 123, "fixture");
    await joinCoReadingMembership(db, 123, "fixture");
    await Promise.all([joinCoReadingMembership(db, 123, "fixture"), joinCoReadingMembership(db, 123, "fixture")]);
    assert.equal((await client.query("SELECT count(*)::int n FROM co_reading_messages")).rows[0].n, 1);
    assert.equal((await client.query("SELECT count(*)::int n FROM co_reading_participants")).rows[0].n, 1);
    await client.query("DELETE FROM co_reading_participants WHERE user_id='fixture'");
    await joinCoReadingMembership(db, 123, "fixture");
    assert.equal((await client.query("SELECT count(*)::int n FROM co_reading_messages")).rows[0].n, 2);
  } finally { await client.query("ROLLBACK"); client.release(); await pool.end(); }
});
