import { useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useRoute } from "wouter";
import { ArrowLeft, Download, ExternalLink, Lock, BookOpen } from "lucide-react";
import { BookListingBadges } from "@/components/book-listing-badges";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PrivatePreviewNarration } from "@/components/private-preview-narration";
import { preparePrivatePreviewHtml } from "@/lib/reader-content";

class PreviewError extends Error {
  constructor(message: string, public status: number, public code?: string) { super(message); }
}

export default function BookViewer() {
  const [, params] = useRoute("/book/:bookId/view");
  const [, legacyParams] = useRoute("/book-viewer/:bookId");
  const bookId = params?.bookId ?? legacyParams?.bookId;
  const { toast } = useToast();
  const [downloading, setDownloading] = useState<string | null>(null);
  const downloadLock = useRef(false);
  const { data: preview, isLoading, error, refetch } = useQuery({
    queryKey: [`/api/books/${bookId}/preview/html`],
    queryFn: async ({ signal }) => {
      const response = await fetch(`/api/books/${bookId}/preview/html`, {
        credentials: "include", cache: "no-store", signal,
      });
      if (!response.ok) {
        const body = await response.text();
        let message = body || response.statusText;
        let code: string | undefined;
        try { const data = JSON.parse(body); message = data.message || message; code = data.code; } catch { /* Preserve server error. */ }
        throw new PreviewError(message, response.status, code);
      }
      return { html: await response.text(), draftCount: Number(response.headers.get("X-Book-Draft-Count") || 0) };
    },
    enabled: !!bookId,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
  const { data: book } = useQuery<{ title: string }>({
    queryKey: [`/api/books/${bookId}`], enabled: !!bookId,
  });
  const displayedPreviewHtml = useMemo(() => preview ? preparePrivatePreviewHtml(preview.html) : "", [preview?.html]);
  const downloadFormat = async (format: "html" | "pdf" | "astro-pdf") => {
    if (!bookId || downloadLock.current || (format === "html" && !preview)) return;
    downloadLock.current = true; setDownloading(format);
    try {
      const blob = format === "html"
        ? new Blob([preview!.html], { type: "text/html;charset=utf-8" })
        : await (await apiRequest("POST", `/api/books/${bookId}/compile/${format}`)).blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = format === "html"
        ? `${book?.title || "book"}-private-draft.html`
        : `${book?.title || "book"}-published${format === "astro-pdf" ? "-astro" : ""}.pdf`;
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(format === "html"
        ? { title: "Private draft HTML downloaded", description: "Includes unpublished drafts. Keep this file private." }
        : { title: "Published chapters downloaded", description: "This PDF does not include unpublished drafts." });
    } catch (cause) {
      toast({ title: "Download failed", description: cause instanceof Error ? cause.message : "Please try again.", variant: "destructive" });
    } finally { setDownloading(null); downloadLock.current = false; }
  };
  const empty = error instanceof PreviewError && error.status === 422 && error.code === "NO_CHAPTERS";
  return (
    <div className="min-h-[100dvh] bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="max-w-5xl mx-auto px-4 py-5 space-y-4">
          <Button asChild variant="ghost" size="sm">
            <Link href={`/book-editor/${bookId}`}><ArrowLeft className="h-4 w-4 mr-2" />Back to Editor</Link>
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold break-words">{book?.title || "Private book preview"}</h1>
            <p className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
              <Lock className="h-4 w-4 shrink-0" />Private owner preview · Includes unpublished drafts
            </p>
            {preview && <p className="text-sm text-muted-foreground mt-1">{preview.draftCount} unpublished draft chapters · Only you can access this preview.</p>}
            {bookId && Number.isFinite(Number(bookId)) && (
              <BookListingBadges bookId={Number(bookId)} publicMode className="mt-2" />
            )}
          </div>
          <div className="border-t pt-4">
            <p className="text-sm text-muted-foreground mb-3">HTML includes the full private draft. PDF exports contain published chapters only.</p>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                <Button variant="outline" size="sm" disabled={!!downloading || !preview || !!error || isLoading} onClick={() => void downloadFormat("html")}>
                  <Download className="h-4 w-4 mr-2" />{downloading === "html" ? "Preparing HTML..." : "Private draft HTML"}
                </Button>
                {preview && !error && (
                  <Button asChild variant="outline" className="min-h-11 h-auto whitespace-normal text-left">
                    <a href={`/api/books/${bookId}/preview/html`} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2 shrink-0" />Open full private draft in a new tab
                    </a>
                  </Button>
                )}
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-2">
              <Button variant="outline" size="sm" disabled={!!downloading || !!error || isLoading} onClick={() => void downloadFormat("pdf")}>
                <Download className="h-4 w-4 mr-2" />{downloading === "pdf" ? "Preparing PDF..." : "Published chapters PDF"}
              </Button>
              <Button asChild variant="ghost" size="sm">
                <a href={`/api/books/${bookId}/compile/pdf`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />Open published PDF
                </a>
              </Button>
              <Button variant="outline" size="sm" disabled={!!downloading || !!error || isLoading} onClick={() => void downloadFormat("astro-pdf")}>
                <Download className="h-4 w-4 mr-2" />{downloading === "astro-pdf" ? "Preparing PDF..." : "Published chapters Astro PDF"}
              </Button>
              <Button asChild variant="ghost" size="sm">
                <a href={`/api/books/${bookId}/compile/astro-pdf`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />Open published Astro PDF
                </a>
              </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <main className="max-w-5xl mx-auto px-4 py-6">
        {preview && !error && bookId && <PrivatePreviewNarration key={bookId} html={displayedPreviewHtml} bookId={bookId} />}
        {isLoading ? (
          <div role="status" aria-label="Loading private manuscript" className="rounded-lg border bg-card p-8 space-y-5 animate-pulse">
            <div className="h-8 w-2/3 rounded bg-muted" /><div className="h-4 rounded bg-muted" /><div className="h-4 rounded bg-muted" /><div className="h-64 rounded bg-muted" />
          </div>
        ) : empty ? (
          <div className="rounded-lg border bg-card p-8 sm:p-12 text-center space-y-4">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground" />
            <h2 className="text-xl font-semibold">Your manuscript starts here</h2>
            <p className="text-muted-foreground">{error.message}</p>
            <Button asChild><Link href={`/book-editor/${bookId}`}>Go to editor to import a manuscript</Link></Button>
          </div>
        ) : error ? (
          <div role="alert" className="rounded-lg border border-destructive/40 bg-card p-6 space-y-4">
            <h2 className="text-lg font-semibold">Unable to load private preview</h2>
            <p className="text-destructive whitespace-pre-wrap">{error.message}</p>
            <Button variant="outline" onClick={() => void refetch()}>Try again</Button>
          </div>
        ) : preview ? (
          <section aria-label="Manuscript preview">
          <p id="manuscript-scroll-hint" className="mb-3 rounded-md border bg-muted p-3 text-sm text-foreground">
            <strong>Scroll inside the manuscript</strong> to continue reading. For normal page scrolling, use
            {" "}“Open full private draft in a new tab” above. The full draft includes all unpublished chapters.
          </p>
          <iframe
            aria-describedby="manuscript-scroll-hint"
            title="Full manuscript — private owner preview including drafts"
            sandbox=""
            referrerPolicy="no-referrer"
            srcDoc={displayedPreviewHtml}
            className="w-full min-h-[75dvh] rounded-lg border bg-white"
          />
          </section>
        ) : null}
      </main>
    </div>
  );
}
