import test from "node:test";
import assert from "node:assert/strict";
import { referralSummary } from "../lib/referral-summary";
test("referral summary consumes nested real API counts without inventing earnings", () => {
  const data = referralSummary({ founder: { tier: "bronze" }, stats: { totalPoints: 15, totalReferrals: 2, revenueGenerated: "0.00" }, milestones: { nextMilestone: 1000 } });
  assert.equal(data.totalPoints.toLocaleString(), "15");
  assert.equal(data.totalReferrals, 2);
  assert.equal(data.pointsToNextTier, 985);
  assert.equal(data.revenueGenerated, null);
  assert.equal(data.conversionRate, null);
  assert.throws(() => referralSummary({}), /unavailable/);
});
