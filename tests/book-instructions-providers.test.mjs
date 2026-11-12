import { test } from "node:test";
import assert from "node:assert/strict";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { aiService as generation } from "../server/ai-service.ts";
import { aiService as writing } from "../server/aiService.ts";
import { bookWritingContext } from "../server/book-instruction-context.ts";

const context = { bookId: 1, title: "Test project", instructions: "KEEP_THE_NARRATOR" };
const messages = [{ role: "system", content: "Return JSON" }, { role: "user", content: "Write" }];
const openai = new OpenAI({ apiKey: "not-a-real-key" });
const anthropic = new Anthropic({ apiKey: "not-a-real-key" });

test("OpenAI and Anthropic receive saved instructions in both AI services", async () => {
  let captured;
  openai.chat.completions.create = async body => {
    captured = body;
    return { choices: [{ message: { content: "{}" } }], usage: { total_tokens: 1, prompt_tokens: 1, completion_tokens: 0 } };
  };
  anthropic.messages.create = async body => {
    captured = body;
    return { content: [{ type: "text", text: "{}" }], usage: { input_tokens: 1, output_tokens: 0 } };
  };
  const oldOpenAI = writing.openaiClient, oldAnthropic = writing.anthropicClient;
  try {
    writing.openaiClient = openai; writing.anthropicClient = anthropic;
    await bookWritingContext.run(context, async () => {
      await writing.callOpenAI(messages, "test");
      assert.match(captured.messages[0].content, /KEEP_THE_NARRATOR/);
      await writing.callAnthropic(messages, "test");
      assert.match(captured.system, /KEEP_THE_NARRATOR/);
      await generation.makeAICall(openai, "openai", "test", messages);
      assert.match(captured.messages[0].content, /KEEP_THE_NARRATOR/);
      await generation.makeAICall(anthropic, "anthropic", "test", messages);
      assert.match(captured.system, /KEEP_THE_NARRATOR/);
    });
  } finally {
    writing.openaiClient = oldOpenAI; writing.anthropicClient = oldAnthropic;
  }
});

test("original brief and saved instructions reach title, outline and each chapter", async () => {
  const calls = [];
  const original = generation.getUserAIClient;
  openai.chat.completions.create = async body => {
    calls.push(body);
    const content = calls.length === 1 ? '{"title":"Test"}' :
      calls.length === 2 ? '{"outline":[{"chapter":1,"title":"One","summary":"A river journey"}]}' : "A river journey.";
    return { choices: [{ message: { content } }], usage: { total_tokens: 1, prompt_tokens: 1, completion_tokens: 0 } };
  };
  generation.getUserAIClient = async () => ({ client: openai, provider: "openai", model: "test" });
  try {
    await bookWritingContext.run(context, () => generation.generateBook({}, {
      prompt: "ORIGINAL_BRIEF", genre: "fiction", targetAudience: "adult", writingStyle: "literary",
      perspective: "third_person", tense: "past", tone: "serious", chapterCount: 1,
      wordsPerChapter: 100, includeOutline: true,
    }));
    assert.equal(calls.length, 3);
    for (const call of calls) {
      assert.match(call.messages[0].content, /KEEP_THE_NARRATOR/);
      assert.match(call.messages[1].content, /ORIGINAL_BRIEF/);
    }
    assert.match(calls[2].messages[1].content, /A river journey/);
  } finally { generation.getUserAIClient = original; }
});
