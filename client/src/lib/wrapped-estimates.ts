type WrappedBook = { wordCount?: number | null; chapterCount?: number | null };

export function wrappedWordCount(books: WrappedBook[]): { total: number; estimated: boolean } {
  return books.reduce<{ total: number; estimated: boolean }>((result, book) => {
    if (typeof book.wordCount === "number" && Number.isFinite(book.wordCount) && book.wordCount >= 0) {
      return { ...result, total: result.total + book.wordCount };
    }
    const chapters = typeof book.chapterCount === "number" && Number.isFinite(book.chapterCount) && book.chapterCount > 0 ? book.chapterCount : 0;
    return { total: result.total + chapters * 1500, estimated: result.estimated || chapters > 0 };
  }, { total: 0, estimated: false });
}
