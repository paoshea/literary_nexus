import type { Express, RequestHandler } from "express";
import { ManuscriptError, type ManuscriptImport } from "./manuscript-import";

export function registerManuscriptRoutes(app: Express, auth: RequestHandler, service: ManuscriptImport) {
  const handle = (action: "preview" | "import" | "draftHtml"): RequestHandler => async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    try {
      const userId = (req.user as any)?.id;
      if (!userId) return void res.status(401).json({ message: "Sign in to access this book." });
      const result = await service[action](Number(req.params.bookId), userId, req.body);
      if (action === "draftHtml") {
        const draft = result as Awaited<ReturnType<ManuscriptImport["draftHtml"]>>;
        res.setHeader("X-Book-Draft-Count", draft.draftCount);
        res.type("html").send(draft.html);
      } else res.json(result);
    } catch (error) {
      if (error instanceof ManuscriptError) res.status(error.status).json({ message: error.message, code: error.code });
      else {
        console.error("Manuscript operation failed", { action, code: (error as any)?.code });
        res.status(500).json({ message: "The manuscript could not be processed. Your source file has not been changed. Please try again." });
      }
    }
  };
  app.post("/api/books/:bookId/manuscript/preview", auth, handle("preview"));
  app.post("/api/books/:bookId/manuscript/import", auth, handle("import"));
  app.get("/api/books/:bookId/preview/html", auth, handle("draftHtml"));
}
