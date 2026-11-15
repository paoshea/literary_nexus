// Manual-only acceptance check. Not discovered by npm test.
// Each invocation requires fresh approval; never run automatically or on startup.
import Anthropic from "@anthropic-ai/sdk";
import { writeFileSync } from "node:fs";
import { callClaude, claudeCost, ANTHROPIC_MODEL, ANTHROPIC_MODEL_FAST } from "../server/anthropic-provider.ts";
import { aiService as writing } from "../server/aiService.ts";
import { aiService as generation } from "../server/ai-service.ts";
import { aiTagSuggestionService as tags } from "../server/ai-tag-suggestion-service.ts";
import { bookWritingContext } from "../server/book-instruction-context.ts";

if (process.env.RUN_APPROVED_CLAUDE_CHECKS !== "yes" || process.env.NODE_ENV === "production") {
  throw new Error("Manual development approval required");
}
for (const model of [ANTHROPIC_MODEL, ANTHROPIC_MODEL_FAST]) {
  if (!Number.isFinite(claudeCost(model, 1, 1))) throw new Error("Unknown model price; refusing paid checks");
}
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 0, timeout: 90000 });
const originalCreate = client.messages.create.bind(client.messages);
const records = [];
let calls = 0, reserved = 0, current = "";
client.messages.create = async (body, options) => {
  // UTF-8 byte length is a conservative token bound for these synthetic text-only requests.
  const bound = claudeCost(body.model, Buffer.byteLength(JSON.stringify(body)), body.max_tokens);
  if (++calls > 5 || !Number.isFinite(bound) || reserved + bound > 0.50) throw new Error("Live-check budget exceeded");
  reserved += bound; // Never release reservation after errors with unknown usage.
  try {
    const response = await originalCreate(body, { ...options, maxRetries: 0 });
    records.push({ feature: current, model: response.model, input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens, estimated_usd: claudeCost(body.model, response.usage.input_tokens, response.usage.output_tokens),
      stop_reason: response.stop_reason });
    return response;
  } catch (error) {
    records.push({ feature: current, status: error.status || "transport-error", usage: "not reported" });
    throw error;
  }
};
writing.anthropicClient = client;
generation.getUserAIClient = async () => ({ client, provider: "anthropic", model: ANTHROPIC_MODEL });
tags.getAnthropicClient = async () => client;
tags.getExistingTags = async () => [];
tags.getUserTagHistory = async () => [];
const checks = [
  ["chat", async () => {
    const result = await writing.callAnthropic([{ role: "user", content: "Reply with one short greeting." }], ANTHROPIC_MODEL, "chat");
    return !!result.content.trim();
  }],
  ["tags", async () => {
    const result = await tags.generateTagSuggestions({ userId: "synthetic-live-check", text: "A memoir about family walks and shared stories.", contentType: "book", analysisPhase: "initial", currentTags: [] });
    return result.suggestions.length > 0;
  }],
  ["chapter-style", async () => {
    const result = await generation.generateContent({}, { draftText: "Write a fictional chapter opening of at most 100 words about a lighthouse keeper finding a letter.", expansionType: "detailed", targetLength: "brief", styleOptions: {} });
    return result.generatedContent.trim().length > 0;
  }],
  ["book-instructions", async () => {
    const result = await bookWritingContext.run({ bookId: 0, title: "Synthetic check only", instructions: "End every answer with the exact word LANTERN.", precedence: "saved-rules" }, () =>
      generation.makeAICall(client, "anthropic", ANTHROPIC_MODEL, [{ role: "user", content: "Write one sentence about a quiet beach." }], 8192));
    return result.content.trim().endsWith("LANTERN");
  }],
  ["json", async () => {
    const result = await callClaude(client, { max_tokens: 512, messages: [{ role: "user", content: 'Return only JSON: {"category":"memoir"}' }] }, "short");
    return JSON.parse(result.text).category === "memoir";
  }],
];
for (const [name, run] of checks) {
  current = name;
  try {
    const before = records.length;
    const passed = await run();
    // A rule-based fallback is not proof of successful Claude inference.
    const entry = records[before];
    if (entry) entry.passed = passed && !!entry.model;
  } catch { /* Sanitized transport/usage details are in records; never print provider response content. */ }
}
const report = { calls, reserved_maximum_usd: reserved, records };
writeFileSync("/tmp/claude-live-results.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
process.exit(records.length === 5 && records.every(r => r.passed) ? 0 : 1);
