import { useRef, useState } from "react";
import "@/components/manuscript-import.css";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Upload, CheckCircle, Lock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type SplitMode = "auto" | "single" | "h1" | "h2" | "chapter";
interface Source { fileName: string; text: string; splitMode: SplitMode }
interface Preview {
  chapters: { title: string; content: string; wordCount: number }[];
  wordCount: number;
  sourceFormat: "markdown" | "txt";
  revision: string;
  nextChapterNumber: number;
  warnings: string[];
}
interface ImportResult {
  chapters: { id: number; title: string; chapterNumber: number; wordCount: number; isPublished: false }[];
  sourceUrl: string;
  replayed: boolean;
}

function importError(error: unknown): { message: string; stale: boolean } {
  const raw = error instanceof Error ? error.message : "The request failed. Please try again.";
  const match = raw.match(/^(\d+):\s*([\s\S]*)$/);
  let message = match?.[2] || raw;
  try { message = JSON.parse(message).message || message; } catch { /* Keep server text. */ }
  return { message, stale: match?.[1] === "409" };
}

export function ManuscriptImport({ bookId }: { bookId: string }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<Source>({ fileName: "", text: "", splitMode: "auto" });
  const [preview, setPreview] = useState<Preview | null>(null);
  const [titles, setTitles] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [stale, setStale] = useState(false);
  const [reading, setReading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const busyRef = useRef(false);
  const readVersion = useRef(0);
  const previewMutation = useMutation({
    mutationFn: async (data: Source): Promise<Preview> =>
      (await apiRequest("POST", `/api/books/${bookId}/manuscript/preview`, data)).json(),
    retry: false,
  });
  const importMutation = useMutation({
    mutationFn: async (data: Source & { revision: string; titles: string[] }): Promise<ImportResult> =>
      (await apiRequest("POST", `/api/books/${bookId}/manuscript/import`, data)).json(),
    retry: false,
  });
  const busy = reading || previewMutation.isPending || importMutation.isPending;
  const resetPreview = () => {
    setPreview(null); setTitles([]); setError(""); setStale(false); setResult(null);
  };
  const readFile = async (file?: File) => {
    const version = ++readVersion.current;
    resetPreview();
    setSource(previous => ({ ...previous, fileName: "", text: "" }));
    if (!file) { setReading(false); return; }
    if (!/\.(md|markdown|txt)$/i.test(file.name)) {
      setError("Choose a UTF-8 .md, .markdown, or .txt file."); return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("This file exceeds 2 MiB. Choose a smaller manuscript."); return;
    }
    setReading(true);
    try {
      const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(await file.arrayBuffer());
      if (version !== readVersion.current) return;
      setSource(previous => ({ ...previous, fileName: file.name, text }));
      if (!text.trim()) setError("This manuscript is empty. Choose a file with text.");
    } catch {
      if (version === readVersion.current) setError("The file could not be read as UTF-8. Save it as UTF-8 and try again.");
    } finally {
      if (version === readVersion.current) setReading(false);
    }
  };
  const requestPreview = async () => {
    if (busyRef.current || busy || !source.text.trim()) return;
    busyRef.current = true;
    setError("");
    try {
      const data = await previewMutation.mutateAsync(source);
      setPreview(data); setTitles(data.chapters.map(chapter => chapter.title)); setStale(false);
    } catch (cause) {
      setError(importError(cause).message);
    } finally { busyRef.current = false; }
  };
  const confirmImport = async () => {
    if (busyRef.current || busy || !preview || stale || !titles.every(title => title.trim())) return;
    busyRef.current = true;
    setError("");
    try {
      const data = await importMutation.mutateAsync({ ...source, revision: preview.revision, titles });
      setResult(data); setPreview(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [`/api/books/${bookId}/chapters`] }),
        queryClient.invalidateQueries({ queryKey: [`/api/books/${bookId}/preview/html`] }),
      ]);
    } catch (cause) {
      const failure = importError(cause);
      setError(failure.message); setStale(failure.stale);
    } finally { busyRef.current = false; }
  };
  return (
    <Dialog open={open} onOpenChange={value => { if (!busy && !busyRef.current) setOpen(value); }}>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Upload className="h-4 w-4 mr-2" />Import Manuscript
      </Button>
      <DialogContent className="manuscript-import-dialog max-w-3xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Manuscript</DialogTitle>
          <DialogDescription>
            Review your full manuscript before adding it as private, unpublished chapters. Existing chapters are never overwritten.
          </DialogDescription>
        </DialogHeader>
        {result ? (
          <div className="space-y-4" role="status">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <h3 className="font-semibold">{result.chapters.length} private draft chapters imported</h3>
            <p className="text-sm text-muted-foreground">
              {result.replayed ? "This import was already saved; no duplicate chapters were added." : "Your chapters and original source have been saved. Nothing was published."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild><Link href={`/book/${bookId}/view`}>View full private draft</Link></Button>
              <Button asChild variant="outline"><a href={result.sourceUrl} download>Download original source</a></Button>
              <Button variant="ghost" onClick={() => { resetPreview(); setSource({ fileName: "", text: "", splitMode: "auto" }); }}>Import another file</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-lg border bg-muted/40 p-3 text-sm flex gap-2">
              <Lock className="h-4 w-4 shrink-0 mt-0.5" />
              <p>Preview does not save or upload a persistent file. Confirmation appends unpublished drafts and saves your original source privately.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="manuscript-file">Manuscript file</Label>
              <Input id="manuscript-file" type="file" accept=".md,.markdown,.txt" disabled={busy} onChange={event => void readFile(event.target.files?.[0])} />
              <p className="text-xs text-muted-foreground">UTF-8 Markdown or plain text, up to 2 MiB. PDF and Word files are not supported here.</p>
              {source.fileName && <p className="text-sm break-all">Selected: {source.fileName}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="manuscript-split">Split into chapters</Label>
              <select id="manuscript-split" className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={source.splitMode} disabled={busy} onChange={event => {
                resetPreview(); setSource(previous => ({ ...previous, splitMode: event.target.value as SplitMode }));
              }}>
                <option value="auto">Auto-detect chapter breaks</option>
                <option value="single">Keep as one chapter</option>
                <option value="h1">Markdown heading level 1 (#)</option>
                <option value="h2">Markdown heading level 2 (##)</option>
                <option value="chapter">Chapter headings (Chapter 1, etc.)</option>
              </select>
            </div>
            {error && <div role="alert" className="rounded-md border border-destructive/40 p-3 text-sm text-destructive">
              {error}
              {stale && <p className="mt-2">The book changed since this preview. Generate a new preview and review it before confirming again.</p>}
            </div>}
            <Button variant="outline" onClick={() => void requestPreview()} disabled={busy || !source.text.trim()}>
              {previewMutation.isPending ? "Preparing preview..." : stale ? "Generate new preview" : preview ? "Refresh preview" : "Preview manuscript"}
            </Button>
            {(reading || previewMutation.isPending) && <div aria-label="Preparing manuscript" className="space-y-3 animate-pulse"><div className="h-6 bg-muted rounded w-2/3" /><div className="h-24 bg-muted rounded" /></div>}
            {preview && (
              <section aria-label="Manuscript preview" className="space-y-4">
                <div>
                  <h3 className="font-semibold">{preview.chapters.length} chapters · {preview.wordCount.toLocaleString()} words</h3>
                  <p className="text-sm text-muted-foreground">Appended starting at chapter {preview.nextChapterNumber}. Review every chapter below; titles can be edited.</p>
                </div>
                {preview.warnings.length > 0 && <ul className="list-disc pl-5 text-sm">{preview.warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul>}
                {preview.chapters.map((chapter, index) => (
                  <div key={index} className="rounded-lg border p-4 space-y-3">
                    <div className="flex justify-between gap-3 text-xs text-muted-foreground"><span>Chapter {preview.nextChapterNumber + index}</span><span>{chapter.wordCount.toLocaleString()} words</span></div>
                    <Label htmlFor={`import-title-${index}`}>Chapter title</Label>
                    <Input id={`import-title-${index}`} value={titles[index] ?? ""} disabled={busy} onChange={event => setTitles(previous => previous.map((title, i) => i === index ? event.target.value : title))} />
                    <details>
                      <summary className="cursor-pointer text-sm font-medium">Read full chapter content</summary>
                      <pre className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap break-words font-sans text-sm leading-relaxed">{chapter.content}</pre>
                    </details>
                  </div>
                ))}
                <p className="text-sm text-muted-foreground">Nothing is published by this action. Your existing chapters remain unchanged.</p>
                <Button className="w-full sm:w-auto" onClick={() => void confirmImport()} disabled={busy || stale || !preview.chapters.length || !titles.every(title => title.trim())}>
                  {importMutation.isPending ? "Saving private drafts..." : `Import ${preview.chapters.length} chapters as private drafts`}
                </Button>
              </section>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
