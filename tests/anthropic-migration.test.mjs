import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { ANTHROPIC_MODEL, ANTHROPIC_MODEL_FAST, callClaude, prepareClaudeRequest, retiredClaudeClient } from "../server/anthropic-provider.ts";
import { bookWritingContext, withBookInstructions, safeProviderCall } from "../server/book-instruction-context.ts";
import { aiTagSuggestionService as tags } from "../server/ai-tag-suggestion-service.ts";
import { aiService as writing } from "../server/aiService.ts";
import { aiService as generation } from "../server/ai-service.ts";

function mock(text = "A complete answer.", stop_reason = "end_turn") {
  const client = new Anthropic({ apiKey: "test-only" });
  const calls = [];
  client.messages.create = async (body, options) => {
    calls.push({ body, options });
    return { model: body.model, content: [{ type: "thinking", thinking: "DO NOT DISPLAY" }, { type: "text", text }],
      usage: { input_tokens: 23, output_tokens: 41 }, stop_reason };
  };
  return { client, calls };
}
const input = { max_tokens: 1500, system: "System policy", messages: [{ role: "user", content: "Write." }] };

test("shared helper sanitizes parameters, prefill and forced tools without changing source request", async () => {
  const request = { ...input, model: "untrusted-old-model", temperature: 0.3, top_p: 0.2, top_k: 10,
    thinking: { type: "enabled", budget_tokens: 999 }, tool_choice: { type: "tool", name: "classify" },
    messages: [...input.messages, { role: "assistant", content: '{"opening":' }] };
  const body = prepareClaudeRequest(request, "short");
  assert.equal(body.model, ANTHROPIC_MODEL_FAST);
  for (const key of ["temperature", "top_p", "top_k"]) assert.equal(body[key], undefined);
  assert.deepEqual(body.thinking, { type: "between_tools" });
  assert.deepEqual(body.tool_choice, { type: "auto" });
  assert.match(body.system, /classify/);
  assert.equal(body.messages.at(-1).role, "user");
  assert.match(body.messages.at(-1).content, /opening/);
  assert.equal(request.messages.at(-1).role, "assistant");
  assert.equal(prepareClaudeRequest({ ...input, thinking: { type: "disabled" } }).thinking, undefined);
  const { client, calls } = mock();
  const result = await callClaude(client, request, "short");
  assert.equal(result.text, "A complete answer.");
  assert.equal(calls[0].options.maxRetries, 0);
});

test("refusals, empty answers and truncated answers produce safe messages, not generated text", async () => {
  for (const [reason, pattern] of [["refusal", /revise your request/], ["max_tokens", /response limit/], ["model_context_window_exceeded", /response limit/]]) {
    await assert.rejects(safeProviderCall(callClaude(mock("ignored", reason).client, input)), pattern);
  }
  await assert.rejects(callClaude(mock("").client, input), /no text/);
});

test("writing gets thinking headroom, chat uses between_tools, and instructions stay in system", async () => {
  const { client, calls } = mock("Once upon a time.");
  const previous = writing.anthropicClient;
  writing.anthropicClient = client;
  try {
    await bookWritingContext.run({ bookId: 10, title: "Mock", instructions: "Use past tense." }, async () => {
      await writing.callAnthropic([{ role: "system", content: "Write prose." }, { role: "user", content: "Tell a tale." }], "ignored", "chat");
      await generation.makeAICall(client, "anthropic", "ignored", [{ role: "user", content: "Write a long chapter." }], 20000);
    });
    assert.equal(calls[0].body.model, ANTHROPIC_MODEL);
    assert.deepEqual(calls[0].body.thinking, { type: "between_tools" });
    assert.equal(calls[1].body.max_tokens, 20000);
    assert.equal(calls[1].body.thinking, undefined);
    for (const { body } of calls) {
      assert.match(body.system, /Use past tense/);
      assert.doesNotMatch(JSON.stringify(body.messages), /Use past tense/);
    }
  } finally { writing.anthropicClient = previous; }
});

test("real tag feature parses JSON after thinking, and reports refusals", async () => {
  const original = [tags.getAnthropicClient, tags.getExistingTags, tags.getUserTagHistory];
  tags.getExistingTags = async () => [];
  tags.getUserTagHistory = async () => [];
  const { client, calls } = mock(JSON.stringify({ suggestions: [{ tag: "memoir", category: "genre", confidence: 0.9, reasoning: "Life story" }] }));
  tags.getAnthropicClient = async () => client;
  try {
    const request = { userId: "test", text: "A story about family.", analysisPhase: "initial", contentType: "book", currentTags: [] };
    const result = await tags.generateTagSuggestions(request);
    assert.equal(result.suggestions[0].tag, "memoir");
    assert.equal(calls[0].body.model, ANTHROPIC_MODEL_FAST);
    assert.deepEqual(calls[0].body.thinking, { type: "between_tools" });
    tags.getAnthropicClient = async () => mock("", "refusal").client;
    await assert.rejects(tags.generateTagSuggestions(request), /revise your request/);
  } finally { [tags.getAnthropicClient, tags.getExistingTags, tags.getUserTagHistory] = original; }
});

test("usage logs contain model and tokens, never prompt or thinking text", async () => {
  const logs = [], previous = console.info;
  console.info = (...args) => logs.push(args);
  try { await callClaude(mock("PRIVATE_RESPONSE").client, { ...input, system: "PRIVATE_SYSTEM" }); }
  finally { console.info = previous; }
  assert.match(JSON.stringify(logs), /input_tokens/);
  assert.doesNotMatch(JSON.stringify(logs), /PRIVATE|DO NOT DISPLAY/);
});

test("retired voice and predictive transports never call a provider", async () => {
  await assert.rejects(retiredClaudeClient.messages.create(input), /disabled/);
  for (const file of ["voice-ai-engine", "voice-learning-center", "voice-reading-assistant", "enhanced-predictive-analytics-service"]) {
    const source = readFileSync(`server/${file}.ts`, "utf8");
    assert.match(source, /retiredClaudeClient/);
    assert.doesNotMatch(source, /new Anthropic/);
  }
  assert.match(readFileSync("server/routes.ts", "utf8"), /app.use\('\/api\/predictive-analytics'/);
});

test("model IDs are centralized and no active site bypasses shared helper", () => {
  const retired = new Set(["voice-ai-engine.ts", "voice-learning-center.ts", "voice-reading-assistant.ts", "enhanced-predictive-analytics-service.ts"]);
  for (const file of readdirSync("server").filter(f => f.endsWith(".ts"))) {
    if (file === "anthropic-provider.ts") continue;
    const text = readFileSync(`server/${file}`, "utf8");
    assert.doesNotMatch(text, /['"]claude-[a-z0-9-]+['"]/);
    if (!retired.has(file)) assert.doesNotMatch(text, /\.messages\.create\(/);
  }
});
