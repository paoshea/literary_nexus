type ChallengeDates = { endDate?: string | Date | null; end_date?: string | Date | null };

export function challengeEndTime(challenge: ChallengeDates): number {
  const end = challenge.endDate ?? challenge.end_date;
  return end ? new Date(end).getTime() : NaN;
}

export function isCurrentChallenge(challenge: ChallengeDates, now = Date.now()): boolean {
  const end = challengeEndTime(challenge);
  return Number.isFinite(end) && end > now;
}
