import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { drizzle } from "drizzle-orm/neon-serverless";
import { and, eq, desc, sql } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/pg-core";
import * as schema from "../shared/schema.ts";
import { moodEntryInput, readingProgressInput, remainingPublicationsLabel, writingMoodScore } from "../shared/feature-contracts.ts";
import { ensureFoundingWelcome } from "../server/founding-welcome.ts";
import { applyFramePolicy, authenticationHosts } from "../server/security/frame-policy.ts";
import { openSignIn, installPreviewSignIn } from "../client/src/lib/preview-login.ts";
import { inventory, compileHandler } from "./security-route-inventory.mjs";
import { realMethod } from "./notification-writer-paths.mjs";
import { canReadBook } from "../server/security/content-authorization.ts";
import { JSDOM } from "jsdom";
import ts from "typescript";

const routes = inventory();
const read = file => readFileSync(file, "utf8");
const quote = value => `"${value.replaceAll('"', '""')}"`;
const catalog = `SELECT tablename,indexname,indexdef FROM pg_indexes WHERE schemaname='public' ORDER BY tablename,indexname`;

test("feature routes and storage against real table shapes (session-local only)", async t => {
  assert.notEqual(process.env.NODE_ENV, "production");
  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  const before = (await client.query(catalog)).rows;
  try {
    // LIKE copies the actual columns, CHECKs, defaults and unique indexes, not the ORM declarations.
    // Every serial default is redirected before any inserts; no public sequence is advanced.
    for (const table of ["users", "books", "reading_progress", "writing_sessions", "writing_mood_entries", "notifications", "user_writing_stats", "writing_goals"]) {
      await client.query(`CREATE TEMP TABLE ${quote(table)} (LIKE public.${quote(table)} INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)`);
      const defaults = (await client.query(`SELECT column_name,column_default FROM information_schema.columns WHERE table_schema='public' AND table_name=$1`, [table])).rows;
      for (const column of defaults.filter(c => c.column_default?.startsWith("nextval("))) {
        const seq = `${table}_${column.column_name}_fixture_seq`;
        await client.query(`CREATE TEMP SEQUENCE ${quote(seq)}`);
        await client.query(`ALTER TABLE pg_temp.${quote(table)} ALTER COLUMN ${quote(column.column_name)} SET DEFAULT nextval('pg_temp.${seq}'::regclass)`);
      }
    }
    await client.query("SET search_path TO pg_temp");
    const db = drizzle({ client });
    const scope = { db, ...schema, sql, and, eq, desc, readingProgressInput, moodEntryInput };
    const storage = Object.fromEntries([
      ["updateReadingProgress", ["progressOrUserId", "bookId", "updates"]],
      ["getReadingProgress", ["userId", "bookId"]],
      ["getUserReadingProgress", ["userId"]],
      ["createMoodEntry", ["moodData"]],
      ["updateUser", ["userId", "userData"]],
      ["getBooksByAuthor", ["authorId"]],
    ].map(([name, params]) => [name, realMethod("server/storage.ts", name, scope, params)]));
    storage.getBook = async id => (await db.select().from(schema.books).where(eq(schema.books.id, id)))[0];
    storage.getBookChapters = async () => [];
    const route = async (path, body = {}, method = "GET", userId = "fixture") => {
      const def = routes.find(r => r.file === "server/routes.ts" && r.path === path && r.method === method);
      assert.ok(def, path);
      const output = { status: 200 };
      const res = { status(code) { output.status = code; return this; }, json(value) { output.body = value; return this; } };
      const req = { body, user: { id: userId }, params: {}, query: {} };
      await compileHandler(def.handlers.at(-1), { ...scope, storage, canReadBook, getAuthenticatedUser: req => req.user })(req, res);
      return output;
    };
    await client.query("INSERT INTO users (id,first_name) VALUES ('fixture','Fixture'),('other','Other')");
    await client.query(`INSERT INTO books (id,title,isbn,author,author_user_id,genre,status,visibility)
      VALUES (1,'Read','fixture-1','Fixture','fixture','Fiction','published','public'),
      (2,'Recommended','fixture-2','Fixture','fixture','Fiction','published','public'),
      (3,'Private','fixture-3','Other','other','Fiction','draft','private')`);

    await t.test("own books are visible to new users and authors; supplied identity cannot expose others", async () => {
      for (const isAuthor of [false, true]) {
        await client.query("UPDATE users SET is_author=$1 WHERE id='fixture'", [isAuthor]);
        const result = await route("/api/author/books", { userId: "other" });
        assert.equal(result.status, 200);
        assert.deepEqual(result.body.map(b => b.id).sort(), [1, 2]);
        assert.ok(result.body.every(b => b.authorUserId === "fixture"));
      }
      const other = await route("/api/author/books", {}, "GET", "other");
      assert.deepEqual(other.body.map(b => b.id), [3]);
    });
    await t.test("reading declaration matches live columns; save, update and resume round-trip", async () => {
      const live = (await client.query("SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='reading_progress'")).rows.map(r => r.column_name).sort();
      assert.deepEqual(getTableConfig(schema.readingProgress).columns.map(c => c.name).sort(), live);
      const saved = await route("/api/reading-progress", { bookId: 1, userId: "other", currentChapter: 2, totalChapters: 3, progressPercentage: "66.67", chapterId: 999 }, "POST");
      assert.equal(saved.status, 200, JSON.stringify(saved));
      assert.equal(saved.body.userId, "fixture");
      assert.equal(saved.body.progressPercentage, 67);
      assert.equal((await storage.getReadingProgress("fixture", 1)).currentChapter, 2);
      assert.equal(await storage.getReadingProgress("other", 1), undefined);
      await route("/api/reading-progress", { bookId: 1, currentChapter: 3, progressPercentage: 100 }, "POST");
      assert.equal((await storage.getUserReadingProgress("fixture")).length, 1);
      assert.equal((await storage.getReadingProgress("fixture", 1)).currentChapter, 3);
      assert.equal((await route("/api/reading-progress", { bookId: 3 }, "POST")).status, 404);
      assert.equal((await route("/api/reading-progress", { bookId: 1, progressPercentage: 101 }, "POST")).status, 400);
    });
    await t.test("recommendations run both genre and fallback author joins; exclude private books", async () => {
      const known = await route("/api/recommendations/what-to-read-next");
      assert.equal(known.status, 200, JSON.stringify(known));
      assert.equal(known.body.recommendations[0].authorName, "Fixture");
      assert.deepEqual(known.body.recommendations.map(b => b.id), [2]);
      const fresh = await route("/api/recommendations/what-to-read-next", {}, "GET", "other");
      assert.equal(fresh.status, 200);
      assert.equal(fresh.body.recommendations.length, 2);
    });
    await t.test("writing analytics converts 90 stored minutes to 1.5 hours", async () => {
      await client.query("INSERT INTO writing_sessions (user_id,actual_word_count,duration_minutes) VALUES ('fixture',500,90)");
      const result = await route("/api/writing/analytics");
      assert.equal(result.status, 200, JSON.stringify(result));
      assert.equal(result.body.weeklyData.reduce((sum, day) => sum + day.time, 0), 1.5);
    });
    await t.test("mood create and same-day update accept all UI values; reject invalid input without writes", async () => {
      for (let mood = 1; mood <= 5; mood++) {
        const result = await route("/api/writing/mood-entries", { date: "2026-11-13", mood, energy: 3, motivation: 4 }, "POST");
        assert.equal(result.status, 200, JSON.stringify(result));
        assert.equal(writingMoodScore(result.body.mood), mood);
      }
      assert.equal((await client.query("SELECT count(*) FROM writing_mood_entries")).rows[0].count, "1");
      assert.equal((await route("/api/writing/mood-entries", { date: "2026-11-13", mood: "happy", energy: 0, motivation: 8 }, "POST")).status, 400);
      assert.equal((await client.query("SELECT mood FROM writing_mood_entries")).rows[0].mood, "excited");
    });
    await t.test("welcome is idempotent despite newer notices, survives deletion and stale preferences", async () => {
      const notice = { userId: "fixture", type: "founding_member_welcome", title: "Welcome", message: "Welcome" };
      await ensureFoundingWelcome(db, notice);
      await client.query("INSERT INTO notifications (user_id,title,content,type) VALUES ('fixture','Other','Other','test')");
      await ensureFoundingWelcome(db, notice);
      assert.equal((await client.query("SELECT count(*) FROM notifications WHERE type='founding_member_welcome'")).rows[0].count, "1");
      await storage.updateUser("fixture", { preferences: { mobileSettings: {}, _foundingWelcomeSent: false } });
      await client.query("DELETE FROM notifications WHERE type='founding_member_welcome'");
      await ensureFoundingWelcome(db, notice);
      assert.equal((await client.query("SELECT count(*) FROM notifications WHERE type='founding_member_welcome'")).rows[0].count, "0");
      // Adopt a welcome anywhere in the existing history, not only the newest row.
      await client.query("UPDATE users SET preferences='{}' WHERE id='other'");
      await client.query("INSERT INTO notifications (user_id,title,content,type) VALUES ('other','Old','Old','founding_member_welcome'),('other','New','New','test')");
      await ensureFoundingWelcome(db, { ...notice, userId: "other" });
      assert.equal((await client.query("SELECT count(*) FROM notifications WHERE user_id='other' AND type='founding_member_welcome'")).rows[0].count, "1");
    });
  } finally {
    await client.query("ROLLBACK");
    assert.deepEqual((await client.query(catalog)).rows, before);
    client.release(); await pool.end();
  }
});

test("quota label consumes API fields, never displays NaN", () => {
  assert.equal(remainingPublicationsLabel({ remainingPublications: 2 }), "2 books remaining");
  assert.equal(remainingPublicationsLabel({ remainingPublications: 0 }), "0 books remaining");
  assert.equal(remainingPublicationsLabel({ remainingPublications: NaN }), "Publishing allowance unavailable");
  const source = read("client/src/pages/create-book.tsx");
  assert.match(source, /remainingPublicationsLabel\(publishingLimits\)/);
  assert.match(source, /publishingLimits\.planName/);
  assert.doesNotMatch(source, /booksLimit|booksUsed/);
});

test("development framing allows only workspace parents; production still DENY", () => {
  for (const NODE_ENV of ["development", "production", "test"]) {
    const headers = new Map([["X-Frame-Options", "DENY"]]);
    const res = { setHeader: (key, value) => headers.set(key, value), removeHeader: key => headers.delete(key) };
    applyFramePolicy(res, { NODE_ENV });
    assert.equal(headers.get("X-Frame-Options"), NODE_ENV === "development" ? undefined : "DENY");
    assert.equal(headers.get("Content-Security-Policy"), NODE_ENV === "development" ?
      "frame-ancestors 'self' https://replit.com https://*.replit.com" : undefined);
  }
  for (const file of ["server/index.ts", "server/enhanced-session-security.ts"])
    assert.match(read(file), /applyFramePolicy\(res\)/);
});
test("dev auth never uses production domains, including unregistered-host fallback", () => {
  const env = { NODE_ENV: "development", REPLIT_DEV_DOMAIN: "fixture.replit.dev", REPLIT_DOMAINS: "production.example.com" };
  assert.deepEqual(authenticationHosts(env), ["fixture.replit.dev"]);
  assert.throws(() => authenticationHosts({ ...env, REPLIT_DEV_DOMAIN: undefined }));
  assert.deepEqual(authenticationHosts({ ...env, NODE_ENV: "production" }), ["production.example.com"]);
  const source = read("server/replitAuth.ts");
  assert.match(source, /const domains = authenticationHosts\(\)/);
  assert.match(source, /const primary = domains\[0\]\.trim\(\)/);
});
test("sign-in opens a new tab inside frames; top-level stays same tab", () => {
  const opened = [];
  const target = { self: {}, top: {}, location: { href: "https://fixture.replit.dev/" }, open: path => { opened.push(path); return {}; } };
  openSignIn("/auth/login", target);
  assert.deepEqual(opened, ["/auth/login"]);
  target.top = target.self;
  openSignIn("/api/login", target);
  assert.equal(target.location.href, "/api/login");
  const dom = new JSDOM('<a href="/auth/login"><span>Sign In</span></a>', { url: "https://fixture.replit.dev" });
  target.document = dom.window.document; target.top = {};
  target.location.href = "https://fixture.replit.dev/";
  const cleanup = installPreviewSignIn(target);
  dom.window.document.querySelector("span").dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }));
  assert.equal(opened.at(-1), "/auth/login");
  cleanup(); dom.window.close();
});

function initializer(file, name) {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let value;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === name) value = node.initializer;
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert.ok(value, name);
  return { value, source };
}
function evaluate(text, scope) {
  const compiled = ts.transpile(`const result = ${text}`, { target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React });
  return new Function(...Object.keys(scope), `${compiled}; return result;`)(...Object.values(scope));
}
test("sidebar theme toggle calls the real provider API in both directions", () => {
  const file = "client/src/components/desktop-sidebar.tsx";
  const { value, source } = initializer(file, "toggleTheme");
  assert.match(read(file), /currentTheme: theme, updateSettings.*useEnhancedTheme/);
  for (const isDarkMode of [true, false]) {
    let update;
    evaluate(value.getText(source), { isDarkMode, updateSettings: data => { update = data; } })();
    assert.deepEqual(update, { baseTheme: isDarkMode ? "light" : "blue-hour", timeAdaptive: "manual" });
  }
});
test("credit consumers use the dailyStats contract and analytics declares the returned score", () => {
  for (const file of ["client/src/components/dynamic-upgrade-prompt.tsx", "client/src/pages/free-tier-analytics.tsx"]) {
    assert.match(read(file), /dailyStats: credits.*useAICredits/);
    assert.doesNotMatch(read(file), /const \{ credits[ ,}]/);
  }
  assert.match(read("client/src/hooks/useAICredits.ts"), /return \{\s*dailyStats,/);
  assert.match(read("client/src/pages/free-tier-analytics.tsx"), /useQuery<\{ engagementScore: number \}>/);
});
test("author streak freeze applies only to supported writing streaks", () => {
  const file = "client/src/pages/author-gamification.tsx";
  for (const type of ["writing", "mood", "productivity"]) {
    for (const [name, expected] of [["canFreeze", type === "writing"], ["isFrozen", type === "writing"]]) {
      const { value, source } = initializer(file, name);
      assert.equal(evaluate(value.getText(source), { streak: { type }, streakData: { writingFrozen: true } }), expected);
    }
  }
});
test("annotation like parses the response body rather than treating Response as JSON", async () => {
  const { value, source } = initializer("client/src/pages/book-reader.tsx", "likeAnnotationMutation");
  const object = value.arguments[0];
  const mutation = object.properties.find(p => p.name?.getText(source) === "mutationFn").initializer;
  let called;
  const result = await evaluate(mutation.getText(source), {
    apiRequest: async (...args) => { called = args; return new Response(JSON.stringify({ liked: true, likeCount: 3 })); },
  })(19);
  assert.deepEqual(called, ["POST", "/api/annotations/19/like", {}]);
  assert.deepEqual(result, { liked: true, likeCount: 3 });
});
test("reader autosave uses the registered route and includes the book ID", async () => {
  const { value, source } = initializer("client/src/pages/book-reader.tsx", "updateProgressMutation");
  const mutation = value.arguments[0].properties.find(p => p.name?.getText(source) === "mutationFn").initializer;
  let called;
  await evaluate(mutation.getText(source), { bookId: "7", apiRequest: async (...args) => { called = args; } })({ currentChapter: 2 });
  assert.deepEqual(called, ["POST", "/api/reading-progress", { currentChapter: 2, bookId: 7 }]);
  assert.match(read("client/src/pages/book-reader.tsx"), /apiRequest\("GET", `\/api\/reading-progress\/\$\{bookId\}`\)/);
});
test("photo sharing safely selects chapters before and after the story loads", () => {
  const { value, source } = initializer("client/src/pages/photo-story-sharing.tsx", "getSelectedChapters");
  assert.deepEqual(evaluate(value.getText(source), { story: null, selectedChapters: [] })(), []);
  const chapter = { id: "selected" };
  assert.deepEqual(evaluate(value.getText(source), { story: { chapters: [chapter, { id: "other" }] }, selectedChapters: ["selected"] })(), [chapter]);
});
test("reader sidebar marks only the current chapter, not the focused button", () => {
  const source = read("client/src/pages/book-reader.tsx");
  assert.match(source, /aria-current=\{index === currentChapter \? "location" : undefined\}/);
  assert.match(source, /index === currentChapter && <span[^>]*>Current chapter/);
});
test("My Books page enables both owned-content queries for any signed-in user", () => {
  const source = read("client/src/pages/author-books.tsx");
  assert.doesNotMatch(source, /user\?\.isAuthor|Author Access Required/);
  assert.equal((source.match(/enabled: Boolean\(user\)/g) || []).length, 2);
  assert.match(source, /if \(!user\)/);
});
