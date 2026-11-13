import test from "node:test";
import assert from "node:assert/strict";
import OpenAI from "openai";
import { aiService as writing } from "../server/aiService.ts";
import { aiService as generation } from "../server/ai-service.ts";
import { bookWritingContext } from "../server/book-instruction-context.ts";

test("real SDK serialization preserves system instructions through both writing services", async () => {
  const requests = [];
  const client = new OpenAI({
    apiKey: "mock-key-never-sent", maxRetries: 0,
    fetch: async (url, init) => {
      assert.match(String(url), /\/chat\/completions$/);
      const body = JSON.parse(init.body);
      requests.push(body);
      return new Response(JSON.stringify({
        id: "mock", object: "chat.completion", created: 0, model: "mock",
        choices: [{ index: 0, message: { role: "assistant", content: "Mock text" }, finish_reason: "stop" }],
        usage: { prompt_tokens: 1, completion_tokens: 2, total_tokens: 3 },
      }), { status: 200, headers: { "content-type": "application/json" } });
    },
  });
  const old = writing.openaiClient;
  writing.openaiClient = client;
  try {
    const messages = [{ role: "system", content: "Base format" }, { role: "user", content: "Draft" }];
    await bookWritingContext.run({ bookId: 12, title: "Fixture", instructions: "SAVED_RULE" }, async () => {
      await writing.callOpenAI(messages, "mock");
      await generation.makeAICall(client, "openai", "mock", messages);
    });
    for (const request of requests) {
      assert.equal(request.messages[0].role, "system");
      assert.match(request.messages[0].content, /Base format/);
      assert.match(request.messages[0].content, /SAVED_RULE/);
      assert.equal(request.messages[1].content, "Draft");
    }
    await bookWritingContext.run({ bookId: 12, title: "Fixture", instructions: "" },
      () => writing.callOpenAI(messages, "mock"));
    assert.doesNotMatch(JSON.stringify(requests.at(-1)), /SAVED_RULE|Author-selected instructions/);
    assert.equal(requests.length, 3);
    assert.equal(messages[0].content, "Base format");
  } finally { writing.openaiClient = old; }
});

test("SDK reports mocked authentication errors without retries or real network", async () => {
  let calls = 0;
  const client = new OpenAI({ apiKey: "mock", maxRetries: 0, fetch: async () => {
    calls++;
    return new Response(JSON.stringify({ error: { message: "Mock unauthorized", type: "authentication_error" } }),
      { status: 401, headers: { "content-type": "application/json" } });
  } });
  await assert.rejects(client.chat.completions.create({ model: "mock", messages: [{ role: "user", content: "test" }] }),
    error => error.status === 401);
  assert.equal(calls, 1);
});
