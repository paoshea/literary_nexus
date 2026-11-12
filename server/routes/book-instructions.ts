import type { Express, RequestHandler } from "express";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { db } from "../db";
import { books, bookInstructions, chapters, aiConversations } from "../../shared/schema";
import { BOOK_INSTRUCTIONS_LIMIT } from "../../shared/book-instructions";
import { bookWritingContext } from "../book-instruction-context";

const input = z.object({
  enabled: z.boolean(),
  instructions: z.string().max(BOOK_INSTRUCTIONS_LIMIT),
}).strict().refine(v => !v.enabled || !!v.instructions.trim(), {
  message: "Add instructions before enabling them.",
});
const id = z.coerce.number().int().positive();

async function ownedBook(bookId: number, userId: string) {
  const [book] = await db.select({ id: books.id, title: books.title }).from(books)
    .where(and(eq(books.id, bookId), eq(books.authorUserId, userId)));
  return book;
}

export function registerBookInstructions(app: Express, authenticated: RequestHandler) {
  app.get("/api/book-instruction-projects", authenticated, async (req, res, next) => {
    try {
      res.json(await db.select({ id: books.id, title: books.title }).from(books)
        .where(eq(books.authorUserId, (req.user as any).id)));
    } catch (error) { next(error); }
  });

  app.get("/api/books/:bookId/instructions", authenticated, async (req, res, next) => {
    try {
      const parsed = id.safeParse(req.params.bookId);
      if (!parsed.success) return res.status(400).json({ message: "Invalid book ID" });
      if (!await ownedBook(parsed.data, (req.user as any).id))
        return res.status(404).json({ message: "Book not found" });
      const [saved] = await db.select().from(bookInstructions).where(eq(bookInstructions.bookId, parsed.data));
      res.json(saved ?? { bookId: parsed.data, enabled: false, instructions: "", updatedAt: null });
    } catch (error) { next(error); }
  });

  app.put("/api/books/:bookId/instructions", authenticated, async (req, res, next) => {
    try {
      const parsed = id.safeParse(req.params.bookId);
      const data = input.safeParse(req.body);
      if (!parsed.success || !data.success)
        return res.status(400).json({ message: "Provide valid instructions (maximum 12,000 characters); enabled instructions cannot be empty." });
      if (!await ownedBook(parsed.data, (req.user as any).id))
        return res.status(404).json({ message: "Book not found" });
      const values = { ...data.data, updatedAt: new Date() };
      const [saved] = await db.insert(bookInstructions).values({ bookId: parsed.data, ...values })
        .onConflictDoUpdate({ target: bookInstructions.bookId, set: values }).returning();
      res.json(saved);
    } catch (error) { next(error); }
  });

  // Resolve the author's saved selection on the server, never trust instruction
  // text supplied by a client. No project selected => unchanged general AI.
  app.use(async (req, res, next) => {
    if (req.method !== "POST" || !(
      req.path.startsWith("/api/ai/") || req.path === "/api/ai-chat" ||
      req.path === "/api/ai-personalities/chat" ||
      req.path === "/api/generation-jobs" ||
      /^\/api\/books\/\d+\/ai-metadata$/.test(req.path) ||
      /^\/api\/chapters\/\d+\/ai-suggestions$/.test(req.path)
    )) return next();
    try {
      let bookId = req.body?.bookId;
      const bookMatch = req.path.match(/^\/api\/books\/(\d+)\/ai-metadata$/);
      if (bookMatch) {
        if (bookId != null && Number(bookId) !== Number(bookMatch[1]))
          return res.status(400).json({ message: "Conflicting book IDs" });
        bookId = Number(bookMatch[1]);
      }
      const chapterMatch = req.path.match(/^\/api\/chapters\/(\d+)\/ai-suggestions$/);
      const conversationMatch = req.path.match(/^\/api\/ai\/conversations\/(\d+)\/messages$/);
      if (bookId == null && !chapterMatch && !conversationMatch) return next();
      if (!req.isAuthenticated() || !(req.user as any)?.id)
        return res.status(401).json({ message: "Authentication required" });
      const userId = (req.user as any).id;
      if (chapterMatch) {
        const [chapter] = await db.select({ bookId: chapters.bookId }).from(chapters)
          .where(eq(chapters.id, Number(chapterMatch[1])));
        if (!chapter) return res.status(404).json({ message: "Chapter not found" });
        if (bookId != null && Number(bookId) !== chapter.bookId)
          return res.status(400).json({ message: "Chapter belongs to a different book" });
        bookId = chapter.bookId;
      }
      if (conversationMatch) {
        const [conversation] = await db.select().from(aiConversations).where(
          and(eq(aiConversations.id, Number(conversationMatch[1])), eq(aiConversations.userId, userId)));
        if (!conversation) return res.status(404).json({ message: "Conversation not found" });
        if (conversation.bookId != null) {
          if (bookId != null && Number(bookId) !== conversation.bookId)
            return res.status(400).json({ message: "Conversation belongs to a different book" });
          bookId = conversation.bookId;
        }
      }
      if (bookId == null) return next();
      const parsed = id.safeParse(bookId);
      if (!parsed.success) return res.status(400).json({ message: "Invalid book ID" });
      const book = await ownedBook(parsed.data, userId);
      if (!book) return res.status(403).json({ message: "You can only use instructions for your own book projects." });
      const [saved] = await db.select().from(bookInstructions).where(eq(bookInstructions.bookId, book.id));
      // Snapshot once per request/job. Edits/disable apply to the next request,
      // not halfway through a manuscript. Detached async work inherits this
      // immutable snapshot; a restarted process cannot resume it.
      bookWritingContext.run(Object.freeze({
        bookId: book.id, title: book.title,
        instructions: saved?.enabled ? saved.instructions : "",
        updatedAt: saved?.updatedAt?.toISOString() ?? null,
      }), next);
    } catch (error) { next(error); }
  });
}
