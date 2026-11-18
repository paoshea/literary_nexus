import type { RequestHandler } from "express";
import { canContribute, canReadBook, hasProtectedFields, sessionUserId, type ContributionAction } from "./content-authorization";

type Row = Record<string, any>;
export interface CollaborationStore {
  getUser(id: string): Promise<any>;
  getPhotoStory(id: number): Promise<any>;
  getPhotoBookForAuthorization(id: number): Promise<any>;
  getPhotoForAuthorization(id: number): Promise<any>;
  getPhotoBookCollaborators(id: number): Promise<any[]>;
  getBook(id: number): Promise<any>;
  getOrganizationMembers(id: number): Promise<any[]>;
}
export function canAccessPhoto(book: Row, members: Row[], userId: string,
  action: ContributionAction, photo?: Row): boolean {
  if (book.ownerId === userId) return true;
  const member = members.find(m => m.userId === userId);
  if (!member || !["editor", "contributor", "viewer"].includes(member.role)) return false;
  if (action === "read") return true;
  if (action === "manage" || action === "moderate" || member.role === "viewer") return false;
  const permission = action === "add" ? "canAddPhotos" : "canEditPhotos";
  if (member.permissions?.[permission] === false) return false;
  return action === "add" || member.role === "editor" || photo?.contributorId === userId;
}

/** Runs before every handler, including duplicate registrations and aliases. */
export function collaborationAuthorization(store: CollaborationStore): RequestHandler {
  return async (req, res, next) => {
    try {
      const path = req.path.replace(/\/+$/, "");
      const read = ["GET", "HEAD"].includes(req.method);
      const body = req.body ?? {};
      const photoBook = path.match(/^\/api\/photo-books\/(?!upload(?:\/|$)|storage(?:\/|$)|photos(?:\/|$))([^/]+)(?:\/(.*))?$/);
      const photoPath = path.match(/^\/api\/(?:photos|photo-books\/photos)\/([^/]+)(?:\/(.*))?$/);
      const upload = path === "/api/photo-books/upload";
      const quote = path.match(/^\/api\/(?:photo-stories|quote-books)\/(?!cleanup-empty(?:\/|$))([^/]+)(?:\/(.*))?$/);
      const reaction = path.match(/^\/api\/quote-reactions\/(?:user\/)?photo-story\/([^/]+)(?:\/.*)?$/);
      const publishedReaction = path.match(/^\/api\/quote-reactions\/(?:user\/)?published-story\/([^/]+)(?:\/.*)?$/);
      const publishedId = publishedReaction?.[1] ?? (path === "/api/quote-reactions" ? body.publishedStoryId : undefined);
      const bodyStory = path === "/api/quick-quotes" ? body.targetBookId :
        path === "/api/quote-reactions" ? body.photoStoryId : undefined;
      if (!photoBook && !photoPath && !upload && !quote && !reaction && bodyStory === undefined && publishedId === undefined) return next();
      const uid = sessionUserId(req);
      if (!uid) return res.status(401).json({ message: "Authentication required" });
      for (const match of [photoBook, photoPath, quote, reaction, publishedReaction]) {
        if (match && !/^[1-9]\d*$/.test(match[1])) return res.status(404).json({ message: "Not found" });
      }
      const deny = () => res.status(read ? 404 : 403).json({ message: read ? "Not found" : "Forbidden" });
      if (publishedId !== undefined) {
        if (bodyStory !== undefined && bodyStory !== null) return res.status(400).json({ message: "Choose one reaction target" });
        const id = Number(publishedId);
        if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ message: "Invalid book ID" });
        const book = await store.getBook(id);
        if (!await canReadBook(book, await store.getUser(uid), store as any)) return deny();
        return next();
      }
      if (photoBook || photoPath || upload) {
        const photo = photoPath ? await store.getPhotoForAuthorization(Number(photoPath[1])) : undefined;
        const bookId = photoBook ? Number(photoBook[1]) : photoPath ? photo?.photoBookId : Number(body.photoBookId);
        if (!Number.isSafeInteger(bookId) || bookId <= 0) return res.status(404).json({ message: "Not found" });
        const book = await store.getPhotoBookForAuthorization(bookId);
        if (!book || (photoPath && !photo)) return res.status(404).json({ message: "Not found" });
        const members = await store.getPhotoBookCollaborators(bookId);
        const suffix = photoBook?.[2] ?? photoPath?.[2] ?? "";
        let action: ContributionAction = read ? "read" : "edit";
        if (upload || (req.method === "POST" && ["photos", "comments"].includes(suffix))) action = "add";
        if (suffix === "approval") action = "moderate";
        if (suffix === "invite" || suffix.startsWith("collaborators") || ["share", "export"].includes(suffix) ||
          (req.method === "DELETE" && photoBook && !suffix)) action = "manage";
        // Listing collaborators remains a read, not membership management.
        if (read) action = suffix === "pending-approvals" ? "moderate" : "read";
        if (suffix === "photos/bulk-tag") action = "add"; // Each target is checked below for edit rights.
        if (!canAccessPhoto(book, members, uid, action, photo)) return deny();
        if (!read && hasProtectedFields(body, ["id", "ownerId", "userId", "contributorId", "authorId",
          "photo_book_id", "photoId", "approvedBy", "approvedAt", "permissions", "createdAt"])) return deny();
        if (body.photoBookId !== undefined && Number(body.photoBookId) !== bookId) return deny();
        if (suffix.startsWith("collaborators") || suffix === "invite") {
          if (!read && !["editor", "contributor", "viewer"].includes(body.role)) return res.status(400).json({ message: "Invalid collaborator role" });
        }
        if (suffix === "approval" && !["approved", "rejected", "approve", "reject"].includes(body.action)) {
          return res.status(400).json({ message: "Invalid approval action" });
        }
        if (suffix === "photos/bulk-tag") {
          if (!Array.isArray(body.photoIds)) return res.status(400).json({ message: "Invalid photo IDs" });
          for (const id of body.photoIds) {
            if (!Number.isSafeInteger(id)) return res.status(400).json({ message: "Invalid photo IDs" });
            const target = await store.getPhotoForAuthorization(id);
            if (!target || target.photoBookId !== bookId || !canAccessPhoto(book, members, uid, "edit", target)) return deny();
          }
        }
        if (!read && (upload || suffix === "photos") && book.ownerId !== uid) {
          // Never trust a contributor-supplied approval flag.
          body.approvalStatus = book.collaborationSettings?.requireApproval === false ? "approved" : "pending";
        }
        return next();
      }
      const id = Number(quote?.[1] ?? reaction?.[1] ?? bodyStory);
      if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ message: "Invalid book ID" });
      const story = await store.getPhotoStory(id);
      const user = await store.getUser(uid);
      if (!story) return res.status(404).json({ message: "Not found" });
      const suffix = quote?.[2] ?? "";
      let action: ContributionAction = read ? "read" : "manage";
      if (path === "/api/quick-quotes" || path === "/api/quote-reactions" ||
        /^(comments|quotes-direct)$/.test(suffix) || /\/reactions$/.test(suffix)) action = read ? "read" : "add";
      const entryMatch = suffix.match(/^quotes\/([^/]+)(?:\/(approve))?$/);
      const entry = entryMatch ? story.storyData?.quotes?.find((q: Row) => String(q.id) === entryMatch[1]) : undefined;
      if (entryMatch) action = entryMatch[2] ? "moderate" : "edit";
      // Non-owner whole-story updates are append-only in the actual handler.
      if (req.method === "PUT" && path === `/api/photo-stories/${id}`) action = "add";
      if (read) action = "read";
      if (!canContribute(story, user, action, entry)) return deny();
      if (entryMatch && !entry) return res.status(404).json({ message: "Quote not found" });
      if (!read && suffix === "collaborators" && !["editor", "contributor", "viewer"].includes(body.role)) {
        return res.status(400).json({ message: "Invalid collaborator role" });
      }
      if (!read && entryMatch && !entryMatch[2] &&
        Object.keys(body).some(k => !["text", "quoteText", "author", "source", "theme", "reflection", "tags"].includes(k))) return deny();
      if (!read && suffix === "comments" && hasProtectedFields(body,
        ["id", "authorId", "userId", "photoStoryId", "isAuthorReply", "likeCount", "createdAt"])) return deny();
      if (!read && suffix === "comments") body.isAuthorReply = story.userId === uid;
      res.locals.contributionStory = story;
      next();
    } catch (error) { next(error); }
  };
}
