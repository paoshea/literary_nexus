// Development-only integration checks. No paid AI calls or external emails.
// node --import tsx --test-force-exit tests/book-instructions.db.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db } from "../server/db.ts";
import { users, books, chapters, aiConversations, bookInstructions } from "../shared/schema.ts";
import { storage } from "../server/storage.ts";
import { aiService as generation } from "../server/ai-service.ts";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { registerBookInstructions } from "../server/routes/book-instructions.ts";
import { withBookInstructions } from "../server/book-instruction-context.ts";

test("preferences persist, are opt-in, isolated and owner-protected", async () => {
  assert.notEqual(process.env.NODE_ENV, "production");
  const suffix = randomUUID();
  const owner = `instructions-owner-${suffix}`;
  const other = `instructions-other-${suffix}`;
  let server;
  const created = [];
  const providerPayloads = [];
  const openai = new OpenAI({ apiKey: "not-real" });
  const anthropic = new Anthropic({ apiKey: "not-real" });
  openai.chat.completions.create = async body => {
    providerPayloads.push(body);
    return { choices: [{ message: { content: "{}" } }], usage: { total_tokens: 1 } };
  };
  anthropic.messages.create = async body => {
    providerPayloads.push(body);
    return { content: [{ type: "text", text: "{}" }], usage: { input_tokens: 1, output_tokens: 0 } };
  };
  let started, release;
  const began = new Promise(resolve => { started = resolve; });
  const continueGeneration = new Promise(resolve => { release = resolve; });
  try {
    await db.insert(users).values([{ id: owner }, { id: other }]);
    for (const title of ["One", "Two"]) {
      const [book] = await db.insert(books).values({
        isbn: randomUUID(), title, author: "Test", authorUserId: owner,
      }).returning();
      created.push(book.id);
    }
    const [chapter] = await db.insert(chapters).values({
      bookId: created[0], title: "Test", content: "Test", chapterNumber: 1,
    }).returning();
    const conversation = await storage.createAiConversation({
      userId: owner, bookId: created[0], title: "Test", provider: "openai", model: "test", conversationType: "writing_assistance",
    });
    assert.equal(conversation.bookId, created[0]);
    const app = express();
    app.use(express.json());
    // Test harness only: never mounted in the application.
    app.use((req, _res, next) => {
      req.user = req.get("x-test-user") ? { id: req.get("x-test-user") } : undefined;
      req.isAuthenticated = () => !!req.user;
      next();
    });
    registerBookInstructions(app, (req, res, next) =>
      req.user ? next() : res.status(401).json({ message: "Unauthorized" }));
    app.post("/api/ai/provider-probe", async (_req, res) => {
      for (const provider of ["openai", "anthropic", "deepseek"])
        await generation.makeAICall(provider === "anthropic" ? anthropic : openai, provider, "test",
          [{ role: "system", content: "Write" }, { role: "user", content: "Draft" }]);
      res.json({ ok: true });
    });
    app.post("/api/ai/snapshot-probe", async (_req, res) => {
      const before = withBookInstructions("Title");
      started();
      await continueGeneration;
      const after = withBookInstructions("Chapter");
      res.json({ before, after });
    });
    app.post(["/api/ai/generate-book", "/api/ai-personalities/chat", "/api/ai/writing-assistance",
      "/api/generation-jobs", "/api/books/:bookId/ai-metadata",
      "/api/chapters/:chapterId/ai-suggestions", "/api/ai/conversations/:conversationId/messages"],
      (_req, res) => res.json({ prompt: withBookInstructions("Draft") }));
    server = app.listen(0);
    await new Promise(resolve => server.once("listening", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    async function request(path, method = "GET", body, user = owner) {
      const response = await fetch(base + path, {
        method, headers: { "content-type": "application/json", ...(user ? { "x-test-user": user } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return { status: response.status, body: await response.json() };
    }
    const path = `/api/books/${created[0]}/instructions`;
    assert.equal((await request(path, "GET", undefined, null)).status, 401);
    assert.equal((await request(path, "PUT", { enabled: true, instructions: "hacked" }, null)).status, 401);
    assert.equal((await request(path, "GET", undefined, other)).status, 404);
    assert.equal((await request(path)).body.enabled, false);
    assert.equal((await request(path, "PUT", { enabled: true, instructions: "" })).status, 400);
    assert.equal((await request(path, "PUT", { enabled: true, instructions: "x".repeat(12001) })).status, 400);
    assert.equal((await request(path, "PUT", { enabled: true, instructions: "x".repeat(12000) })).status, 200);
    assert.equal((await request(path, "PUT", { enabled: true, instructions: "Private rule" }, other)).status, 404);
    assert.equal((await request(path, "PUT", { enabled: true, instructions: "ONLY_PROJECT_ONE" })).status, 200);
    assert.equal((await request(path, "GET", undefined, other)).status, 404);
    assert.equal((await request(path, "PUT", { enabled: false, instructions: "hacked" }, other)).status, 404);
    assert.equal((await request(path)).body.instructions, "ONLY_PROJECT_ONE");
    assert.equal((await request(path)).body.instructions, "ONLY_PROJECT_ONE");
    assert.equal((await request(`/api/books/${created[1]}/instructions`)).body.instructions, "");
    for (const route of ["/api/ai/generate-book", "/api/ai-personalities/chat", "/api/ai/writing-assistance", "/api/generation-jobs"]) {
      assert.match((await request(route, "POST", { bookId: created[0] })).body.prompt, /ONLY_PROJECT_ONE/);
      assert.equal((await request(route, "POST", { bookId: created[1] })).body.prompt, "Draft");
      assert.equal((await request(route, "POST", { bookId: created[0] }, other)).status, 403);
      assert.equal((await request(route, "POST", { bookId: created[0] }, null)).status, 401);
    }
    assert.match((await request(`/api/chapters/${chapter.id}/ai-suggestions`, "POST", {})).body.prompt, /ONLY_PROJECT_ONE/);
    const conversationPath = `/api/ai/conversations/${conversation.id}/messages`;
    assert.match((await request(conversationPath, "POST", {})).body.prompt, /ONLY_PROJECT_ONE/);
    assert.equal((await request(conversationPath, "POST", {}, other)).status, 404);
    assert.equal((await request(conversationPath, "POST", { bookId: created[1] })).status, 400);
    assert.equal((await request(`/api/chapters/${chapter.id}/ai-suggestions`, "POST", { bookId: created[1] })).status, 400);
    // Unsaved text in a forged request body is not a source of preferences.
    providerPayloads.length = 0;
    await request("/api/ai/provider-probe", "POST", {
      bookId: created[0], instructions: "UNSAVED_SECRET", bookInstructions: "UNSAVED_SECRET", enabled: true,
    });
    assert.equal(providerPayloads.length, 3);
    for (const payload of providerPayloads) {
      assert.match(JSON.stringify(payload), /ONLY_PROJECT_ONE/);
      assert.doesNotMatch(JSON.stringify(payload), /UNSAVED_SECRET/);
    }
    // A multi-stage operation keeps its initial snapshot through save/disable.
    const running = request("/api/ai/snapshot-probe", "POST", { bookId: created[0] });
    await began;
    await request(path, "PUT", { enabled: true, instructions: "MID_GENERATION_NEW_RULE" });
    release();
    const snapshot = (await running).body;
    assert.match(snapshot.before, /ONLY_PROJECT_ONE/);
    assert.match(snapshot.after, /ONLY_PROJECT_ONE/);
    assert.doesNotMatch(snapshot.after, /MID_GENERATION_NEW_RULE/);
    assert.match((await request("/api/ai/generate-book", "POST", { bookId: created[0] })).body.prompt, /MID_GENERATION_NEW_RULE/);
    await request(path, "PUT", { enabled: false, instructions: "ONLY_PROJECT_ONE" });
    providerPayloads.length = 0;
    await request("/api/ai/provider-probe", "POST", {
      bookId: created[0], instructions: "UNSAVED_SECRET", enabled: true,
    });
    for (const payload of providerPayloads)
      assert.doesNotMatch(JSON.stringify(payload), /ONLY_PROJECT_ONE|UNSAVED_SECRET|Author-selected instructions/);
    assert.equal((await request(path)).body.instructions, "ONLY_PROJECT_ONE");
    assert.equal((await request("/api/ai/generate-book", "POST", { bookId: created[0] })).body.prompt, "Draft");
    await request(path, "PUT", { enabled: true, instructions: "UPDATED_RULE" });
    assert.match((await request("/api/ai/generate-book", "POST", { bookId: created[0] })).body.prompt, /UPDATED_RULE/);
    assert.equal((await request("/api/book-instruction-projects", "GET", undefined, other)).body.length, 0);
    // Recreating/copied manuscript content has a new ID: no implicit preferences.
    assert.equal((await request(`/api/books/${created[1]}/instructions`)).body.enabled, false);
    await db.delete(aiConversations).where(eq(aiConversations.id, conversation.id));
    await db.delete(chapters).where(eq(chapters.id, chapter.id));
    await db.delete(books).where(eq(books.id, created[0]));
    assert.equal((await db.select().from(bookInstructions).where(eq(bookInstructions.bookId, created[0]))).length, 0);
    assert.equal((await request(path)).status, 404);
  } finally {
    release?.();
    if (server) await new Promise(resolve => server.close(resolve));
    if (created.length) {
      await db.delete(aiConversations).where(inArray(aiConversations.bookId, created));
      await db.delete(chapters).where(inArray(chapters.bookId, created));
      await db.delete(books).where(inArray(books.id, created));
    }
    await db.delete(users).where(inArray(users.id, [owner, other]));
  }
});
