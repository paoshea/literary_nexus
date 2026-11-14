export const MAX_MANUSCRIPT_BYTES = 2 * 1024 * 1024;
export const MAX_MANUSCRIPT_CHAPTERS = 500;
export const manuscriptSplitModes = ["auto", "single", "h1", "h2", "chapter"] as const;
export type ManuscriptSplitMode = typeof manuscriptSplitModes[number];
export interface ManuscriptSource {
  fileName: string;
  text: string;
  splitMode: ManuscriptSplitMode;
}
export interface ManuscriptChapter { title: string; content: string; wordCount: number }

export function parseManuscript(input: ManuscriptSource) {
  if (!input || typeof input.fileName !== "string" || input.fileName.length > 255 ||
      /[/\\]/.test(input.fileName) || !/\.(md|markdown|txt)$/i.test(input.fileName)) {
    throw new Error("Choose a Markdown (.md, .markdown) or TXT file.");
  }
  if (typeof input.text !== "string" || !input.text.trim()) throw new Error("The manuscript is empty.");
  if (new TextEncoder().encode(input.text).length > MAX_MANUSCRIPT_BYTES) throw new Error("Manuscripts must be 2 MB or smaller.");
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(input.text)) throw new Error("Choose a UTF-8 text file, not binary content.");
  if (!manuscriptSplitModes.includes(input.splitMode)) throw new Error("Choose a valid chapter splitting mode.");
  const text = input.text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const sourceFormat = /\.txt$/i.test(input.fileName) ? "txt" as const : "markdown" as const;
  const candidates: { start: number; title: string; level: number; chapter: boolean }[] = [];
  let offset = 0;
  let fence = "";
  for (const line of text.split("\n")) {
    const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length) fence = "";
    } else if (!fence) {
      const heading = /^ {0,3}(#{1,2})[ \t]+(.+?)\s*#*\s*$/.exec(line);
      const title = (heading?.[2] ?? line.trim()).trim();
      const chapter = /^(chapter|chap[ií]tulo|cap[ií]tulo)\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(title);
      if (heading || chapter) candidates.push({ start: offset, title, level: heading?.[1].length ?? 0, chapter });
    }
    offset += line.length + 1;
  }
  let mode = input.splitMode;
  if (mode === "auto") {
    mode = candidates.some(c => c.chapter) ? "chapter"
      : candidates.filter(c => c.level === 1).length > 1 ? "h1"
      : candidates.some(c => c.level === 2) ? "h2" : "single";
  }
  const cuts = mode === "single" ? [] : candidates.filter(c =>
    mode === "chapter" ? c.chapter : c.level === (mode === "h1" ? 1 : 2));
  const fallbackTitle = input.fileName.replace(/\.(md|markdown|txt)$/i, "");
  const starts = cuts.length ? [
    ...(cuts[0].start > 0 && text.slice(0, cuts[0].start).trim()
      ? [{ start: 0, title: "Front matter" }] : []),
    ...cuts,
  ] : [{ start: 0, title: fallbackTitle }];
  // Preserve even leading whitespace in the first imported segment.
  starts[0].start = 0;
  if (starts.length > MAX_MANUSCRIPT_CHAPTERS) throw new Error("At most 500 chapters can be imported at once. Choose fewer splits.");
  const chapters: ManuscriptChapter[] = starts.map((start, i) => {
    const content = text.slice(start.start, starts[i + 1]?.start ?? text.length);
    return { title: start.title.slice(0, 200), content, wordCount: content.split(/\s+/).filter(Boolean).length };
  });
  return {
    chapters, sourceFormat,
    wordCount: chapters.reduce((n, c) => n + c.wordCount, 0),
    warnings: [
      ...(chapters.length === 1 ? ["No chapter splits selected or detected. The manuscript will be imported as one draft chapter."] : []),
      "Review the splits before importing. All text, including headings and front matter, is retained.",
    ],
  };
}
