import MarkdownIt from "markdown-it";
import DOMPurify from "dompurify";

const markdown = new MarkdownIt({ html: true, breaks: true });
const normalize = (value: string) => value.replace(/\s+/g, " ").trim();

/** The private iframe already contains rendered Markdown. Only remove the
 * repeated opening title immediately following its generated section heading. */
export function preparePrivatePreviewHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("body > section").forEach(section => {
    const heading = section.firstElementChild;
    const opening = heading?.nextElementSibling;
    if (heading?.tagName === "H2" && opening && /^(H[1-6]|P)$/.test(opening.tagName)
      && !opening.querySelector("img, video, audio, br, table")
      && normalize(heading.textContent || "") === normalize(opening.textContent || "")) {
      opening.remove();
    }
  });
  return `<!doctype html>\n${doc.documentElement.outerHTML}`;
}

/** Display-only conversion: keep manuscript source and legitimate HTML intact. */
export function renderReaderContent(content: string, title?: string): string {
  const clean = DOMPurify.sanitize(markdown.render(content), { USE_PROFILES: { html: true } });
  if (!title || typeof DOMParser === "undefined") return clean;
  const doc = new DOMParser().parseFromString(clean, "text/html");
  const first = doc.body.firstElementChild;
  // Only a standalone leading heading/paragraph may be a display duplicate.
  // Never remove matching text later in the manuscript or a larger opening block.
  const hasLeadingText = first && Array.from(doc.body.childNodes).some(node =>
    node !== first && node.nodeType === 3 && !!node.textContent?.trim()
    && !!(node.compareDocumentPosition(first!) & Node.DOCUMENT_POSITION_FOLLOWING));
  if (first && !hasLeadingText && /^(H[1-6]|P)$/.test(first.tagName)
    && !first.querySelector("img, video, audio, br, table")
    && normalize(first.textContent || "") === normalize(title)) {
    first.remove();
  }
  return doc.body.innerHTML;
}
