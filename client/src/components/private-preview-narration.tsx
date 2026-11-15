import { useMemo, useState } from "react";
import "@/components/chapter-narration.css";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { ChapterNarrationControls } from "@/components/chapter-narration-controls";
import { renderReaderContent } from "@/lib/reader-content";

/** Only mounted after the owner-authorized preview request succeeds. */
export function PrivatePreviewNarration({ html, bookId }: { html: string; bookId: string }) {
  const { user } = useAuth();
  const [selected, setSelected] = useState(0);
  const chapters = useMemo(() => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return Array.from(doc.querySelectorAll("body > section")).map(section => ({
      title: section.querySelector("h2")?.textContent || "Untitled chapter",
      content: renderReaderContent(section.innerHTML),
    }));
  }, [html]);
  const index = Math.min(selected, Math.max(0, chapters.length - 1));
  const speech = useSpeechSynthesis({ userId: user?.id, scopeKey: `preview:${bookId}:${index}` });
  if (!chapters.length) return null;
  return (
    <div className="mb-6">
      <label htmlFor="preview-narration-chapter" className="mb-2 block font-medium">Choose a section to listen to</label>
      <select id="preview-narration-chapter" value={index}
        onChange={event => setSelected(Number(event.target.value))}
        className="mb-3 min-h-11 w-full min-w-0 rounded-md border bg-background px-3 text-foreground">
        {chapters.map((chapter, i) => <option key={i} value={i}>{i + 1}. {chapter.title}</option>)}
      </select>
      <p className="mb-2 text-sm text-muted-foreground">Section {index + 1} of {chapters.length}</p>
      <ChapterNarrationControls speech={speech} content={chapters[index].content} title={chapters[index].title}
        onPrevious={index > 0 ? () => setSelected(index - 1) : undefined}
        onNext={index < chapters.length - 1 ? () => setSelected(index + 1) : undefined} />
      <p className="text-sm text-muted-foreground">
        Reads the selected section, including private drafts. Scroll inside the manuscript below to read the full preview.
      </p>
      <Link href={`/book-reader/${bookId}`} className="mt-2 inline-block text-primary underline">Open interactive reader</Link>
    </div>
  );
}
