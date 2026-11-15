import { z } from "zod";

export const writingMoods = ["blocked", "frustrated", "neutral", "motivated", "excited"] as const;
export function normalizeWritingMood(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value)) return writingMoods[value - 1];
  // Older clients used a three-point sentiment scale.
  if (value === "positive") return "motivated";
  if (value === "negative") return "frustrated";
  return value;
}
export function writingMoodScore(value: unknown): number {
  const normalized = normalizeWritingMood(value);
  return writingMoods.findIndex(mood => mood === normalized) + 1;
}
export const moodEntryInput = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value =>
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value),
  mood: z.preprocess(normalizeWritingMood, z.enum(writingMoods)),
  energy: z.number().int().min(1).max(5),
  motivation: z.number().int().min(1).max(5),
  notes: z.string().max(10000).nullable().optional(),
});

export interface PublishingLimitsView {
  unlimited?: boolean;
  canPublish: boolean;
  remainingPublications: number;
  planName: string;
  message?: string;
}
export function remainingPublicationsLabel(limits: PublishingLimitsView): string {
  if (limits.unlimited) return "Unlimited publishing";
  return Number.isFinite(limits.remainingPublications)
    ? `${Math.max(0, Math.floor(limits.remainingPublications))} books remaining`
    : "Publishing allowance unavailable";
}

export function isPlatformOwner(user: { platformRole?: string | null } | null | undefined): boolean {
  return user?.platformRole === "platform_owner";
}

export const readingProgressInput = z.object({
  bookId: z.number().int().positive(),
  currentChapter: z.number().int().positive().optional(),
  totalChapters: z.number().int().positive().optional(),
  progressPercentage: z.coerce.number().min(0).max(100).transform(Math.round).optional(),
  conceptsApplied: z.number().int().nonnegative().optional(),
});
