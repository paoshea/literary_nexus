import { test } from "node:test";
import assert from "node:assert/strict";
import Anthropic from "@anthropic-ai/sdk";
import { ANTHROPIC_MODEL } from "../server/anthropic-provider.ts";
import { aiService as generation } from "../server/ai-service.ts";
import { aiService as writing } from "../server/aiService.ts";
import {
  bookWritingContext, applyBookInstructions, instructionPrecedenceForPath,
  logBookInstructionMetadata, safeProviderCall,
} from "../server/book-instruction-context.ts";

test("mocked route prompts split generation and interactive precedence", () => {
  for (const path of [
    "/api/ai/generate-book", "/api/generation-jobs", "/api/ai/context-ai",
    "/api/ai-chat", "/api/ai-personalities/chat", "/api/chapters/1/ai-suggestions",
  ]) {
    bookWritingContext.run({
      bookId: 1, title: "Test", instructions: "Write in past tense",
      precedence: instructionPrecedenceForPath(path),
    }, () => {
      const payload = applyBookInstructions([{ role: "system", content: "Write" }]);
      const generationRoute = path === "/api/ai/generate-book" || path === "/api/generation-jobs";
      assert.match(payload[0].content, generationRoute
        ? /saved instructions win over conflicting requests/ : /explicit current request wins/);
      assert.doesNotMatch(payload[0].content, generationRoute
        ? /explicit current request wins/ : /saved instructions win over conflicting requests/);
    });
  }
});

test("Anthropic disabled instructions: full before/after payload differs only by system placement", async () => {
  const client = new Anthropic({ apiKey: "not-real" });
  let captured;
  client.messages.create = async body => {
    captured = body;
    return { content: [{ type: "text", text: "A gull circled." }], usage: { input_tokens: 1, output_tokens: 1 } };
  };
  const previous = generation.getUserAIClient;
  generation.getUserAIClient = async () => ({ client, provider: "anthropic", model: "claude-test-model" });
  const guidance = "You are a professional writing assistant specializing in content expansion and improvement. Expand the given text with rich details, sensory descriptions, and deeper context while maintaining the original tone and style.";
  const userText = "User request: A gull circled.\n\nExpansion type: detailed\nTarget length: brief";
  const before = {
    model: ANTHROPIC_MODEL, max_tokens: 8192,
    messages: [{ role: "user", content: `${guidance}\n\n${userText}` }],
  };
  const after = {
    model: ANTHROPIC_MODEL, max_tokens: 8192, system: guidance,
    messages: [{ role: "user", content: userText }],
  };
  try {
    await bookWritingContext.run({ bookId: 1, title: "Test", instructions: "" }, () =>
      generation.generateContent({}, {
        draftText: "A gull circled.", expansionType: "detailed", targetLength: "brief", styleOptions: {},
      }));
    assert.deepEqual(captured, after);
    // Reconstruct the previous payload losslessly: same words and parameters.
    const { system, ...rest } = captured;
    assert.deepEqual({
      ...rest, messages: [{ role: "user", content: `${system}\n\n${rest.messages[0].content}` }],
    }, before);
    assert.doesNotMatch(JSON.stringify(captured), /Author-selected instructions/);
  } finally { generation.getUserAIClient = previous; }
});

test("AI audit logs expose only metadata, not instructions or echoed provider content", async () => {
  const secret = "PRIVATE_INSTRUCTIONS_SCRIPT_<script>alert(1)</script>";
  const recorded = [];
  const original = Object.fromEntries(["log", "info", "warn", "error"].map(k => [k, console[k]]));
  for (const key of Object.keys(original)) console[key] = (...args) => recorded.push(args);
  try {
    await bookWritingContext.run({
      bookId: 42, title: secret, instructions: secret,
      snapshotTimestamp: "2026-11-12T00:00:00.000Z",
    }, async () => {
      logBookInstructionMetadata(bookWritingContext.getStore());
      // Providers/parsers may echo inputs: neither errors nor invalid responses
      // may leak them through our diagnostics.
      await assert.rejects(safeProviderCall(Promise.reject(new Error(secret))), /AI provider request failed/);
      writing.parseWritingAssistance(secret, { assistanceType: "grammar" });
      generation.safeJsonParse(secret, {});
    });
    assert.doesNotMatch(JSON.stringify(recorded), /PRIVATE_INSTRUCTIONS_SCRIPT|<script>/);
    const record = JSON.parse(recorded[0][0]);
    assert.deepEqual(Object.keys(record).sort(), ["bookId", "characterCount", "enabled", "snapshotTimestamp"]);
    assert.deepEqual(record, {
      bookId: 42, enabled: true, characterCount: secret.length, snapshotTimestamp: "2026-11-12T00:00:00.000Z",
    });
  } finally {
    for (const [key, fn] of Object.entries(original)) console[key] = fn;
  }
});
