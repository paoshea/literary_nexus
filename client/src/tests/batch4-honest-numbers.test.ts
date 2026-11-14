import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { wrappedWordCount } from "../lib/wrapped-estimates";

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("word totals prefer real counts, including zero, and flag chapter-based estimates", () => {
  assert.deepEqual(wrappedWordCount([]), { total: 0, estimated: false });
  assert.deepEqual(wrappedWordCount([{ wordCount: 0, chapterCount: 4 }, { wordCount: 817 }]), { total: 817, estimated: false });
  assert.deepEqual(wrappedWordCount([{ wordCount: 817 }, { chapterCount: 2 }]), { total: 3817, estimated: true });
  assert.deepEqual(wrappedWordCount([{ wordCount: NaN, chapterCount: -2 }]), { total: 0, estimated: false });
});

test("Reading Wrapped explicitly labels estimated hours and fallback words", () => {
  const source = read("pages/reading-wrapped.tsx");
  assert.match(source, /label="Estimated Reading Hours"/);
  assert.match(source, /writingWords\.estimated \? " \(estimated\)"/);
  assert.match(source, /Missing word counts estimated at 1,500 words per chapter/);
});

test("author achievements no longer displays a fabricated author level", () => {
  const source = read("pages/author-gamification.tsx");
  assert.doesNotMatch(source, /Level 3|Author Level/);
});

test("founding community card has no fabricated member count or fallback", () => {
  const source = read("components/book-clubs-quick-access.tsx");
  assert.doesNotMatch(source, /\b750\b/);
  assert.match(source, /members: null/);
  assert.match(source, /club\.members === null \? "Founding member community"/);
});

test("What's New marks learning as coming soon while keeping repaired Co-Reading available", () => {
  const source = read("pages/whats-new.tsx");
  assert.match(source, /title: "Learning Center",[\s\S]*?shippedOn: "Coming soon"/);
  const coReading = source.match(/title: "Co-Reading Mode",[\s\S]*?shippedOn: "([^"]+)"/);
  assert.equal(coReading?.[1], "April 2026");
  assert.match(source, /Reading hours and fallback word counts are estimates/);
  assert.match(source, /href: "\/cv-builder"/);
});
