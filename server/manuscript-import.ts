import { createHash } from "node:crypto";
import MarkdownIt from "markdown-it";
import { parseManuscript, type ManuscriptSource } from "../shared/manuscript";

export class ManuscriptError extends Error {
  constructor(public status: number, message: string, public code?: string) { super(message); }
}
type Connection = {
  query(text: string, values?: any[]): Promise<{ rows: any[] }>;
  release(): void;
};
export interface ManuscriptFiles {
  saveText(userId: string, filename: string, text: string): Promise<void>;
  remove(userId: string, filename: string): Promise<void>;
}
const revisionOf = (rows: any[]) => createHash("sha256").update(JSON.stringify(rows)).digest("hex");
const chapterQuery = `SELECT id, chapter_number, title, content, word_count, is_published, updated_at, file_path
 FROM chapters WHERE book_id = $1 ORDER BY chapter_number, id`;
function parse(source: ManuscriptSource) {
  try { return parseManuscript(source); }
  catch (error) { throw new ManuscriptError(400, (error as Error).message); }
}
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const markdown = new MarkdownIt({ html: false });

export class ManuscriptImport {
  constructor(private connect: () => Promise<Connection>, private files: ManuscriptFiles) {}

  private async owner(client: Connection, bookId: number, userId: string, lock = false) {
    if (!userId) throw new ManuscriptError(401, "Sign in to access this book.");
    if (!Number.isSafeInteger(bookId) || bookId <= 0) throw new ManuscriptError(404, "Book not found.");
    const { rows } = await client.query(`SELECT id, title, author_user_id FROM books WHERE id=$1 ${lock ? "FOR UPDATE" : ""}`, [bookId]);
    if (!rows[0] || rows[0].author_user_id !== userId) throw new ManuscriptError(404, "Book not found.");
    return rows[0];
  }

  async preview(bookId: number, userId: string, source: ManuscriptSource) {
    const client = await this.connect();
    try {
      await this.owner(client, bookId, userId);
      const parsed = parse(source);
      const { rows } = await client.query(chapterQuery, [bookId]);
      return { ...parsed, revision: revisionOf(rows), nextChapterNumber: Math.max(0, ...rows.map(r => r.chapter_number)) + 1 };
    } finally { client.release(); }
  }

  async import(bookId: number, userId: string, input: ManuscriptSource & { revision: string; titles: string[] }) {
    const client = await this.connect();
    let filename: string | undefined;
    let stored = false;
    let commitAttempted = false;
    try {
      await client.query("BEGIN");
      await this.owner(client, bookId, userId, true);
      const parsed = parse(input);
      if (typeof input.revision !== "string" || !/^[a-f0-9]{64}$/.test(input.revision) ||
          !Array.isArray(input.titles) || input.titles.length !== parsed.chapters.length ||
          input.titles.some(t => typeof t !== "string" || !t.trim() || t.trim().length > 200)) {
        throw new ManuscriptError(400, "Preview the manuscript and provide a title (1–200 characters) for every chapter.");
      }
      const titles = input.titles.map(t => t.trim());
      const digest = createHash("sha256").update(JSON.stringify([bookId, input.fileName, input.text, input.splitMode, input.revision, titles])).digest("hex").slice(0, 32);
      filename = `${digest.slice(0, 8)}-${digest.slice(8, 12)}-${digest.slice(12, 16)}-${digest.slice(16, 20)}-${digest.slice(20)}.${parsed.sourceFormat === "txt" ? "txt" : "md"}`;
      const sourceUrl = `/api/uploads/${filename}`;
      const { rows } = await client.query(chapterQuery + " FOR UPDATE", [bookId]);
      const existing = rows.filter(r => r.file_path === sourceUrl);
      if (existing.length === parsed.chapters.length) {
        await client.query("COMMIT");
        return { chapters: existing.map(r => ({ id: r.id, title: r.title, chapterNumber: r.chapter_number, wordCount: r.word_count, isPublished: r.is_published })), sourceUrl, replayed: true };
      }
      if (revisionOf(rows) !== input.revision || existing.length) {
        throw new ManuscriptError(409, "The book changed after your preview. Preview again before importing.", "STALE_PREVIEW");
      }
      const start = Math.max(0, ...rows.map(r => r.chapter_number)) + 1;
      if (start + parsed.chapters.length - 1 > 9999) throw new ManuscriptError(400, "This import exceeds the maximum chapter number (9999).");
      await this.files.saveText(userId, filename, input.text);
      stored = true;
      const added = [];
      for (let i = 0; i < parsed.chapters.length; i++) {
        const chapter = parsed.chapters[i];
        const result = await client.query(`INSERT INTO chapters
          (book_id,title,content,chapter_number,word_count,is_published,source_format,original_file_name,file_path,file_size)
          VALUES ($1,$2,$3,$4,$5,false,$6,$7,$8,$9)
          RETURNING id,title,chapter_number AS "chapterNumber",word_count AS "wordCount",is_published AS "isPublished"`,
          [bookId, titles[i], chapter.content, start + i, chapter.wordCount, parsed.sourceFormat, input.fileName, sourceUrl, Buffer.byteLength(input.text)]);
        added.push(result.rows[0]);
      }
      commitAttempted = true;
      await client.query("COMMIT");
      return { chapters: added, sourceUrl, replayed: false };
    } catch (error) {
      let rolledBack = false;
      try { await client.query("ROLLBACK"); rolledBack = true; } catch { /* Connection unavailable: retain source. */ }
      // Never remove the source after an uncertain COMMIT outcome.
      if (stored && filename && rolledBack && !commitAttempted) {
        await this.files.remove(userId, filename).catch(() => console.warn("Manuscript rollback source cleanup failed"));
      }
      if ((error as any).code === "23505") throw new ManuscriptError(409, "The book changed. Preview again before importing.", "STALE_PREVIEW");
      throw error;
    } finally { client.release(); }
  }

  async draftHtml(bookId: number, userId: string) {
    const client = await this.connect();
    try {
      const book = await this.owner(client, bookId, userId);
      const { rows } = await client.query("SELECT title,content,is_published,source_format FROM chapters WHERE book_id=$1 ORDER BY chapter_number,id", [bookId]);
      if (!rows.length) throw new ManuscriptError(422, "No chapters yet. Import a manuscript or add a chapter in the editor.", "NO_CHAPTERS");
      const draftCount = rows.filter(c => !c.is_published).length;
      const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
        <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
        <title>${escapeHtml(book.title)} — Private preview</title>
        <style>body{max-width:760px;margin:2rem auto;padding:0 1.25rem;font:18px/1.7 Georgia,serif;color:#20252c;background:#fff}section{margin:3rem 0}pre{white-space:pre-wrap;overflow-wrap:anywhere}img{max-width:100%}a{overflow-wrap:anywhere}.notice{font:14px/1.5 system-ui;color:#45556a}</style>
        </head><body><p class="notice">Private owner preview · ${draftCount} unpublished draft chapter(s). Nothing has been published.</p>
        <h1>${escapeHtml(book.title)}</h1>${rows.map(c => `<section><h2>${escapeHtml(c.title)}</h2>${c.source_format === "txt" ? `<pre>${escapeHtml(c.content)}</pre>` : markdown.render(c.content)}</section>`).join("")}</body></html>`;
      return { html, draftCount };
    } finally { client.release(); }
  }
}
