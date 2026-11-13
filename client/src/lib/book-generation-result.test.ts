import assert from "node:assert/strict";
import test from "node:test";
import { normalizeBookGenerationResult } from "./book-generation-result";

test("supported generate-book response renders without outline or totalWordCount", () => {
  const result = normalizeBookGenerationResult({
    id: "generated-book",
    title: "The Last Crossing",
    wordCount: 731,
    chapters: [{ id: 42, title: "The ferry", content: "A ferry crossed.", wordCount: 731, status: "completed" }],
    metadata: { estimatedReadingTime: 4 },
    generationStats: { cost: 0.0183, timeElapsed: 3121, tokensUsed: 1024 },
  });
  assert.equal(result.totalWordCount.toLocaleString(), "731");
  assert.equal(result.estimatedReadingTime, 4);
  assert.equal(result.chapters[0].number, 1);
  assert.equal(result.generationStats.cost?.toFixed(4), "0.0183");
  assert.deepEqual(result.outline.chapters, []);
  assert.deepEqual(result.outline.characters, []);
});

test("legacy generator results remain compatible", () => {
  const result = normalizeBookGenerationResult({
    title: "Harbour",
    totalWordCount: 37,
    estimatedReadingTime: 2,
    chapters: [{ number: 1, title: "Arrival", content: "The boat arrived.", wordCount: 37 }],
    outline: { summary: "A homecoming.", chapters: [{ number: 1, title: "Arrival", summary: "Home." }] },
  });
  assert.equal(result.totalWordCount, 37);
  assert.equal(result.outline.summary, "A homecoming.");
  assert.deepEqual(result.outline.chapters[0].keyEvents, []);
  assert.equal(result.generationStats.cost, null);
});

test("missing counts derive from text and malformed responses fail before success UI", () => {
  const result = normalizeBookGenerationResult({
    title: "Low Tide",
    chapters: [{ title: "Dawn", content: "  We waited.\nThen left.  " }],
  });
  assert.equal(result.totalWordCount, 4);
  assert.equal(result.chapters[0].wordCount, 4);
  assert.throws(() => normalizeBookGenerationResult({ title: "Incomplete" }), /incomplete result/);
});
