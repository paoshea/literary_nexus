/** Normalize persisted/API numbers before they reach reader UI or mutations. */
export function nonNegativeFinite(value: unknown): number {
  const number = typeof value === "number" || typeof value === "string" ? Number(value) : 0;
  return Number.isFinite(number) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, number)) : 0;
}

export function getReaderState(chapters: Array<{ wordCount?: unknown }> = [], requestedChapter: unknown = 0) {
  const chapterCount = chapters.length;
  const currentChapter = chapterCount
    ? Math.min(chapterCount - 1, Math.floor(nonNegativeFinite(requestedChapter)))
    : 0;
  return {
    chapterCount,
    currentChapter,
    hasChapters: chapterCount > 0,
    progressPercentage: chapterCount ? Math.round(((currentChapter + 1) / chapterCount) * 100) : 0,
    wordsRead: chapters.slice(0, currentChapter + 1).reduce(
      (total, chapter) => total + nonNegativeFinite(chapter.wordCount), 0),
  };
}
