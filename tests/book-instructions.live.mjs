// OPT-IN ONLY: creates one short real book generation (three provider calls).
// RUN_BOOK_INSTRUCTIONS_LIVE=1 node --import tsx tests/book-instructions.live.mjs
// Uses existing app credentials through HTTP; never reads or prints API secrets.
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";

if (process.env.RUN_BOOK_INSTRUCTIONS_LIVE !== "1") {
  console.log("Skipped: set RUN_BOOK_INSTRUCTIONS_LIVE=1 to authorize a paid live check.");
  process.exit(0);
}
assert.notEqual(process.env.NODE_ENV, "production");
const base = process.env.BOOK_INSTRUCTIONS_BASE_URL || `https://${process.env.REPLIT_DEV_DOMAIN}`;
const host = new URL(base).hostname;
assert.ok(host.endsWith(".replit.dev") || ["127.0.0.1", "localhost"].includes(host), "Development URL only");
const email = `book-instructions-live-${randomUUID()}@example.invalid`;
const password = randomBytes(24).toString("base64url");
let cookie = "", userId, bookId, evidence;
const sentence = "The copper lighthouse sleeps.";
async function request(path, method = "GET", body) {
  const response = await fetch(base + path, {
    method, redirect: "manual", signal: AbortSignal.timeout(180000),
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const cookies = response.headers.getSetCookie();
  if (cookies.length) cookie = cookies.map(value => value.split(";")[0]).join("; ");
  if (!response.ok) throw new Error(`${method} ${path}: HTTP ${response.status}`);
  return response.json();
}
try {
  userId = (await request("/api/auth/register", "POST", { email, password, firstName: "Instruction", lastName: "Test" })).userId;
  await request("/api/auth/login", "POST", { email, password });
  bookId = (await request("/api/books", "POST", { title: "Instruction audit fixture", description: "Disposable audit book", genre: "fiction" })).id;
  assert.ok(bookId && userId);
  await request(`/api/books/${bookId}/instructions`, "PUT", {
    enabled: true,
    expectedUpdatedAt: null,
    baselineVersion: null,
    instructions: `Begin the prose of every chapter with this exact sentence: "${sentence}" Do not put a heading before that sentence. Keep the chapter under 100 words.`,
  });
  assert.equal((await request(`/api/books/${bookId}/instructions`)).enabled, true);
  const result = await request("/api/ai/generate-book", "POST", {
    bookId, prompt: "A lighthouse keeper discovers a lost letter and returns it. Write one tiny complete scene.",
    genre: "fiction", targetAudience: "adult", writingStyle: "literary",
    perspective: "third_person_limited", tense: "past", tone: "light",
    chapterCount: 1, wordsPerChapter: 120, includeOutline: true,
  });
  const chapter = result.chapters?.[0]?.content?.trim() ?? "";
  evidence = {
    date: new Date().toISOString(), scope: "development HTTP end-to-end, real provider",
    flow: "register/login -> create book -> PUT instructions -> GET persisted settings -> POST generate-book",
    providerModelReportedByApp: result.metadata?.aiModel,
    expectedFirstSentence: sentence, passed: chapter.startsWith(sentence),
    chapterCount: result.chapters?.length, chapterText: chapter,
    measuredWordCount: chapter.split(/\s+/).length,
    secondaryUnder100Words: chapter.split(/\s+/).length < 100,
    generationStatsReportedByApp: result.generationStats,
    costNote: "App-reported estimate, not a provider invoice; no retries performed.",
  };
  assert.equal(evidence.chapterCount, 1);
  assert.equal(evidence.passed, true, "Saved instruction missing from real chapter output");
} finally {
  if (userId) {
    const { db } = await import("../server/db.ts");
    const { users, books, sessions } = await import("../shared/schema.ts");
    const { eq, and, sql } = await import("drizzle-orm");
    if (bookId) await db.delete(books).where(and(eq(books.id, bookId), eq(books.authorUserId, userId)));
    await db.delete(sessions).where(sql`${sessions.sess}::text LIKE ${`%${userId}%`}`);
    await db.delete(users).where(and(eq(users.id, userId), eq(users.email, email)));
  }
  if (evidence) {
    evidence.fixturesRemoved = true;
    await writeFile("docs/book-instructions-live-result.json", JSON.stringify(evidence, null, 2) + "\n");
    console.log(JSON.stringify(evidence, null, 2));
  }
}
// Existing database monitoring intervals otherwise keep the one-off script alive.
process.exit(0);
