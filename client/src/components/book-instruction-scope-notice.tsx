import { useLocation } from "wouter";

/** Audited exclusions: no private manuscript rules are passed to these tools. */
export const BOOK_INSTRUCTION_EXCLUDED_ROUTES = [
  "/quick-quotes", "/quote-book", "/collaborative-quote-book",
  "/collaborative-quotes", "/shared/quote-book",
  "/cv-builder", "/ai-testing-zone", "/api-key-testing",
  "/predictive-analytics", "/enhanced-predictive-analytics", "/prediction-reports",
  "/voice-ai", "/learning-center",
  "/workflow-automation", "/self-publishing-workflow",
  "/real-time-collaboration",
  // Legacy suggestion dashboard has no selected authorized manuscript context.
  "/ai-editing-suggestions",
];

/** For excluded utilities embedded within otherwise unrelated pages. */
export function BookInstructionsExcludedNotice() {
  return <p className="text-sm text-muted-foreground">Book Instructions don’t apply here</p>;
}

export function BookInstructionScopeNotice() {
  const [path] = useLocation();
  // /quote-books itself is only the library; /quote-books/:id is the reflection editor.
  const quoteEditor = /^\/quote-books\/[^/]+\/?$/.test(path);
  if (!quoteEditor && !BOOK_INSTRUCTION_EXCLUDED_ROUTES.some((route) => path === route || path.startsWith(`${route}/`))) return null;
  return <aside aria-label="Book Instructions scope" className="mx-4 mt-4 rounded-md border bg-card px-4 py-3 text-sm text-muted-foreground">
    Book Instructions don’t apply here
  </aside>;
}
