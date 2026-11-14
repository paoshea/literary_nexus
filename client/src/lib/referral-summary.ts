/** Adapt only measured fields; the API's zero revenue/conversion values are placeholders. */
export function referralSummary(data: any) {
  const points = data?.stats?.totalPoints;
  const referrals = data?.stats?.totalReferrals;
  const next = data?.milestones?.nextMilestone;
  if (![points, referrals, next].every(Number.isFinite)) throw new Error("Referral summary is unavailable");
  const rawTier = String(data.founder?.tier || "bronze");
  return {
    currentTier: rawTier[0].toUpperCase() + rawTier.slice(1),
    totalPoints: points, totalReferrals: referrals,
    referralCode: data.referralCode || "",
    nextTierRequirement: next, pointsToNextTier: Math.max(0, next - points),
    recentReferrals: [], tierBenefits: { current: [], nextTier: [] },
    conversions: null, conversionRate: null, revenueGenerated: null,
  };
}
