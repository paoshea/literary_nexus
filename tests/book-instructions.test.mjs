import { test } from "node:test";
import assert from "node:assert/strict";
import { bookWritingContext, applyBookInstructions, withBookInstructions } from "../server/book-instruction-context.ts";
import { DEFAULT_BOOK_INSTRUCTIONS } from "../shared/book-instructions.ts";

test("baseline is optional; no context means unchanged prompts", () => {
  const messages = [{ role: "user", content: "Write a scene" }];
  assert.equal(applyBookInstructions(messages), messages);
  assert.equal(withBookInstructions("original"), "original");
  assert.match(DEFAULT_BOOK_INSTRUCTIONS, /British English/);
});

test("selected rules extend system prompt without mutating messages", () => {
  const messages = [{ role: "system", content: "Return JSON" }, { role: "user", content: "Draft" }];
  bookWritingContext.run({ bookId: 1, title: "A", instructions: "No dragons" }, () => {
    const output = applyBookInstructions(messages);
    assert.match(output[0].content, /Return JSON/);
    assert.match(output[0].content, /No dragons/);
    assert.equal(messages[0].content, "Return JSON");
    assert.match(applyBookInstructions([{ role: "user", content: "Hi" }])[0].content, /No dragons/);
  });
});

test("disabled instructions do not affect prompts", () => {
  bookWritingContext.run({ bookId: 1, title: "A", instructions: "" }, () => {
    assert.equal(withBookInstructions("original"), "original");
  });
});

test("concurrent books and asynchronous calls stay isolated", async () => {
  const output = await Promise.all(["A", "B"].map((rule, i) =>
    bookWritingContext.run({ bookId: i + 1, title: rule, instructions: `RULE_${rule}` }, async () => {
      await new Promise(resolve => setTimeout(resolve, i ? 5 : 15));
      return withBookInstructions("Write");
    })));
  assert.match(output[0], /RULE_A/);
  assert.doesNotMatch(output[0], /RULE_B/);
  assert.match(output[1], /RULE_B/);
  assert.doesNotMatch(output[1], /RULE_A/);
  assert.equal(withBookInstructions("Write"), "Write");
});
