import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { challengeEndTime, isCurrentChallenge } from "../lib/current-challenges";

const now = Date.parse("2026-04-18T12:00:00Z");

test("only strictly future challenge end dates are current", () => {
  assert.equal(isCurrentChallenge({ endDate: "2026-04-18T12:00:00.001Z" }, now), true);
  assert.equal(isCurrentChallenge({ endDate: new Date(now) }, now), false);
  assert.equal(isCurrentChallenge({ end_date: new Date(now - 1) }, now), false);
  assert.equal(isCurrentChallenge({ end_date: "2026-04-19T12:00:00Z" }, now), true);
});

test("missing, invalid and null end dates never become current", () => {
  for (const challenge of [{}, { endDate: null }, { endDate: "" }, { endDate: "invalid" }]) {
    assert.equal(isCurrentChallenge(challenge, now), false);
  }
  assert.equal(challengeEndTime({ end_date: new Date(now + 1) }), now + 1);
});

test("home filters before counting and limiting cards; renders friendly empty and retry states", () => {
  const source = readFileSync(new URL("../pages/home.tsx", import.meta.url), "utf8");
  assert.match(source, /communityChallenges\.filter\(challenge => isCurrentChallenge\(challenge, challengeNow\)\)/);
  assert.match(source, /\{currentChallenges\.length\} active/);
  assert.match(source, /currentChallenges\.slice\(0, 4\)/);
  assert.doesNotMatch(source, /communityChallenges\.slice/);
  assert.match(source, /currentChallenges\.length === 0/);
  assert.match(source, /No current challenges just now/);
  assert.match(source, /void refetchChallenges\(\)/);
});
