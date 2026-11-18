import type { RequestHandler } from "express";
import { isDeepStrictEqual } from "node:util";

type RecordData = Record<string, any>;
export const FAMILY_BOOK_ID = 12;
export const isFamilyBook = (story: RecordData | undefined) => story?.id === FAMILY_BOOK_ID;
export const isFoundingUser = (user?: RecordData) => !!user && [
  user.isFoundingAuthor, user.isFoundingReader, user.isFoundingMember, user.lifetimeMembership,
].some(flag => flag === true);
export const isContentAdmin = (user?: RecordData) =>
  !!user && (user.isPlatformAdmin === true || user.platformRole === "platform_owner");
export const sessionUserId = (req: any): string | undefined => req.user?.id ?? req.user?.claims?.sub;

export type ContributionAction = "read" | "add" | "edit" | "moderate" | "manage";
/** Stored membership only: caller-supplied roles, public flags and admin flags grant nothing. */
export function canContribute(story: RecordData | undefined, user: RecordData | undefined,
  action: ContributionAction, entry?: RecordData): boolean {
  if (!story || !user) return false;
  if (isFamilyBook(story)) {
    if (!isFoundingUser(user)) return false;
    return story.userId === user.id || action === "read" || action === "add";
  }
  if (story.userId === user.id) return true;
  const role = story.storyData?.collaborators?.find((c: RecordData) => c.id === user.id)?.role;
  if (!["editor", "contributor", "viewer"].includes(role)) return false;
  if (action === "read") return true;
  if (action === "manage" || action === "moderate") return false;
  if (role === "viewer") return false;
  return action === "add" || role === "editor" ||
    !!entry && (entry.addedBy === user.id || entry.contributor?.id === user.id);
}

export interface ContentStore {
  getUser(id: string): Promise<any>;
  getBook(id: number): Promise<any>;
  getBookByISBN(isbn: string): Promise<any>;
  getChapter(id: number): Promise<any>;
  getPhotoStory(id: number): Promise<any>;
  getOrganizationMembers(id: number): Promise<any[]>;
}

export async function canReadBook(book: RecordData | undefined, user: RecordData | undefined, store: ContentStore) {
  if (!book) return false;
  if (user && (book.authorUserId === user.id || isContentAdmin(user))) return true;
  if (book.status !== "published") return false;
  if (book.visibility === "public") return true;
  return !!(user && book.visibility === "organization" && book.organizationId &&
    (await store.getOrganizationMembers(book.organizationId)).some(m => m.userId === user.id));
}

export async function canReviewBook(book: RecordData, user: RecordData | undefined, store: ContentStore) {
  if (!user) return false;
  if (isContentAdmin(user)) return true;
  return !!(book.organizationId && (await store.getOrganizationMembers(book.organizationId))
    .some(m => m.userId === user.id && ["owner", "admin"].includes(m.role)));
}

/** Reject authority/reparenting fields instead of silently accepting mass assignment. */
export function hasProtectedFields(body: RecordData, fields: string[]) {
  return fields.some(field => Object.prototype.hasOwnProperty.call(body, field));
}

/** Installed after session authentication, before any content handlers or side effects. */
export function contentAuthorization(store: ContentStore): RequestHandler {
  return async (req, res, next) => {
    try {
      const path = req.path.replace(/\/+$/, "");
      const read = ["GET", "HEAD"].includes(req.method);
      const userId = sessionUserId(req);
      let loaded = false, user: any;
      const currentUser = async () => {
        if (!loaded) { user = userId ? await store.getUser(userId) : undefined; loaded = true; }
        return user;
      };
      const deny = (status: number) => res.status(status).json({ message: status === 404 ? "Not found" : "Forbidden" });

      // Every photo-story/quote-book alias uses the stable ID, never a user-editable title.
      const storyMatch = path.match(/^\/api\/(?:photo-stories|quote-books)\/(\d+)(?:\/|$)/);
      const reactionMatch = path.match(/^\/api\/quote-reactions\/(?:user\/)?photo-story\/(\d+)(?:\/|$)/);
      const storyId = storyMatch ? Number(storyMatch[1]) : reactionMatch ? Number(reactionMatch[1]) :
        path === "/api/quick-quotes" ? Number(req.body?.targetBookId) :
        path === "/api/quote-reactions" ? Number(req.body?.photoStoryId) : undefined;
      const familyFeed = /^\/api\/repository\/family-(?:book-stats|quote-exports)(?:\/|$)/.test(path) ||
        ["/api/community-stats", "/api/featured-content", "/api/recent-contributions"].includes(path);
      if (storyId === FAMILY_BOOK_ID || familyFeed) {
        if (!isFoundingUser(await currentUser())) return deny(read ? 404 : 403);
        // Founding status grants reading/contributing, not ownership, sharing or deletion.
        if (storyId === FAMILY_BOOK_ID && !read) {
          const story = await store.getPhotoStory(storyId);
          if (!story) return deny(404);
          const contribution = path === "/api/quick-quotes" || /\/quotes-direct$/.test(path) ||
            path === "/api/quote-reactions" || /\/(?:reactions|comments|export)$/.test(path);
          const append = req.method === "PUT" && path === `/api/photo-stories/${FAMILY_BOOK_ID}`;
          if (!contribution && !append && story.userId !== userId) return deny(403);
          // Never allow the shared book to become public or change owners.
          if (/\/(?:share|move-to-community|collaborators)$/.test(path) ||
              (req.method === "DELETE" && path === `/api/photo-stories/${FAMILY_BOOK_ID}`)) return deny(403);
        }
      }

      const bookMatch = path.match(/^\/api\/books\/(\d+)(?:\/(.*))?$/);
      const isbnMatch = path.match(/^\/api\/books\/isbn\/([^/]+)$/);
      const chapterMatch = path.match(/^\/api\/chapters\/(\d+)(?:\/(.*))?$/);
      if (bookMatch || isbnMatch || chapterMatch) {
        const chapter = chapterMatch ? await store.getChapter(Number(chapterMatch[1])) : undefined;
        if (chapterMatch && !chapter) return deny(404);
        const book = isbnMatch ? await store.getBookByISBN(decodeURIComponent(isbnMatch[1])) :
          await store.getBook(chapterMatch ? chapter?.bookId : Number(bookMatch![1]));
        if (!book || (chapterMatch && !chapter)) return deny(404);
        const viewer = await currentUser();
        res.locals.contentOwner = !!viewer && (viewer.id === book.authorUserId || isContentAdmin(viewer));
        if (read && chapter && !chapter.isPublished && !res.locals.contentOwner) return deny(404);
        // Compilation includes unpublished chapters, so manuscript exports remain owner/admin only.
        if (read && /^(?:markdown|compile\/)/.test(bookMatch?.[2] ?? "") && !res.locals.contentOwner) return deny(404);
        if (bookMatch?.[2] === "review" || bookMatch?.[2] === "submission-history") {
          const reviewer = await canReviewBook(book, viewer, store);
          if (!reviewer && !(read && viewer?.id === book.authorUserId)) return deny(read ? 404 : 403);
        } else if (read && !await canReadBook(book, viewer, store)) return deny(404);
        if (chapterMatch && req.method === "PUT" &&
            hasProtectedFields(req.body ?? {}, ["id", "bookId", "book_id", "authorUserId", "userId"])) return deny(403);
      }
      next();
    } catch (error) { next(error); }
  };
}

/**
 * Non-owners may append quotes only. Existing entries must be sent unchanged;
 * stale partial drafts fail rather than deleting or overwriting another contributor.
 */
export function familyAppendPatch(story: RecordData, body: RecordData, user: RecordData) {
  if (Object.keys(body).some(k => k !== "storyData") ||
      !body.storyData || Object.keys(body.storyData).some(k => k !== "quotes" &&
        !isDeepStrictEqual(body.storyData[k], story.storyData?.[k])) ||
      !Array.isArray(body.storyData.quotes)) throw new Error("Only quote additions are allowed");
  const previous = story.storyData?.quotes ?? [];
  const incoming = body.storyData.quotes;
  if (incoming.length < previous.length ||
      previous.some((q: any, i: number) => !isDeepStrictEqual(q, incoming[i]))) {
    throw new Error("Existing quotes must be kept unchanged; reload before adding");
  }
  const additions = incoming.slice(previous.length).map((quote: any) => ({
    id: crypto.randomUUID(), text: String(quote.text ?? quote.quoteText ?? quote.quote ?? ""),
    quoteText: String(quote.text ?? quote.quoteText ?? quote.quote ?? ""),
    author: String(quote.author ?? ""), source: String(quote.source ?? ""),
    theme: String(quote.theme ?? ""), reflection: String(quote.reflection ?? ""),
    addedAt: new Date().toISOString(), addedBy: user.id,
    contributor: { id: user.id, name: [user.firstName, user.lastName].filter(Boolean).join(" ") },
  }));
  return { storyData: { ...story.storyData, quotes: [...previous, ...additions] } };
}

/** Whole-story UI saves and per-quote APIs enforce the same edit/ownership policy. */
export function collaboratorStoryPatch(story: RecordData, body: RecordData, user: RecordData) {
  if (isFamilyBook(story)) return familyAppendPatch(story, body, user);
  if (!canContribute(story, user, "add") || Object.keys(body).some(k => k !== "storyData") ||
    !body.storyData || !Array.isArray(body.storyData.quotes) ||
    Object.keys(body.storyData).some(k => k !== "quotes" && !isDeepStrictEqual(body.storyData[k], story.storyData?.[k])))
    throw new Error("Only permitted quote changes are allowed");
  const previous = story.storyData?.quotes ?? [];
  const incoming = body.storyData.quotes;
  const seen = new Set<string>();
  const fields = new Set(["text", "quoteText", "author", "source", "theme", "reflection", "tags"]);
  const quotes = incoming.map((quote: RecordData) => {
    const id = String(quote.id);
    if (seen.has(id)) throw new Error("Duplicate quote ID");
    seen.add(id);
    const old = previous.find((q: RecordData) => String(q.id) === id);
    if (!old) {
      const patch = familyAppendPatch({ storyData: { quotes: [] } }, { storyData: { quotes: [quote] } }, user);
      return patch.storyData.quotes[0];
    }
    if (isDeepStrictEqual(old, quote)) return old;
    if (!canContribute(story, user, "edit", old) ||
      [...new Set([...Object.keys(old), ...Object.keys(quote)])]
        .some(k => !fields.has(k) && !isDeepStrictEqual(old[k], quote[k])))
      throw new Error("Quote ownership or protected fields cannot be changed");
    return { ...old, ...quote };
  });
  if (previous.some((q: RecordData) => !seen.has(String(q.id)) && !canContribute(story, user, "edit", q)))
    throw new Error("Other contributors' quotes must be kept");
  return { storyData: { ...story.storyData, quotes } };
}
