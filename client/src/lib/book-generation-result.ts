import { z } from "zod";

const chapterSchema = z.object({
  number: z.number().optional(),
  title: z.string(),
  content: z.string(),
  wordCount: z.number().nonnegative().optional(),
});

const resultSchema = z.object({
  title: z.string(),
  wordCount: z.number().nonnegative().optional(),
  totalWordCount: z.number().nonnegative().optional(),
  estimatedReadingTime: z.number().nonnegative().optional(),
  metadata: z.object({ estimatedReadingTime: z.number().nonnegative().optional() }).optional(),
  chapters: z.array(chapterSchema).min(1),
  outline: z.object({
    summary: z.string().optional(),
    chapters: z.array(z.object({
      number: z.number(),
      title: z.string(),
      summary: z.string(),
      keyEvents: z.array(z.string()).optional(),
    })).optional(),
    characters: z.array(z.object({ name: z.string(), role: z.string(), description: z.string() })).optional(),
    themes: z.array(z.string()).optional(),
  }).optional(),
  generationStats: z.object({
    timeElapsed: z.number().optional(),
    tokensUsed: z.number().optional(),
    cost: z.number().optional(),
  }).optional(),
});

/** Adapt the supported API's wordCount/metadata shape to the generator's view model.
 * Older responses with totalWordCount and an outline remain compatible.
 * Never manufacture an outline or character profiles that the server did not return.
 */
export function normalizeBookGenerationResult(value: unknown) {
  const parsed = resultSchema.safeParse(value);
  if (!parsed.success) throw new Error("The generator returned an incomplete result. Please try again.");
  const result = parsed.data;
  const chapters = result.chapters.map((chapter, index) => ({
    ...chapter,
    number: chapter.number ?? index + 1,
    wordCount: chapter.wordCount ?? chapter.content.trim().split(/\s+/).filter(Boolean).length,
  }));
  const totalWordCount = result.totalWordCount ?? result.wordCount ?? chapters.reduce((sum, chapter) => sum + chapter.wordCount, 0);
  return {
    title: result.title,
    chapters,
    totalWordCount,
    estimatedReadingTime: result.estimatedReadingTime ?? result.metadata?.estimatedReadingTime ?? Math.ceil(totalWordCount / 200),
    outline: {
      summary: result.outline?.summary ?? "",
      chapters: result.outline?.chapters?.map(chapter => ({ ...chapter, keyEvents: chapter.keyEvents ?? [] })) ?? [],
      characters: result.outline?.characters ?? [],
      themes: result.outline?.themes ?? [],
    },
    generationStats: {
      timeElapsed: result.generationStats?.timeElapsed ?? 0,
      tokensUsed: result.generationStats?.tokensUsed ?? 0,
      cost: result.generationStats?.cost ?? null,
    },
  };
}
