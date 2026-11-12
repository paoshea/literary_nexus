import { AsyncLocalStorage } from "node:async_hooks";

export interface BookWritingContext {
  readonly bookId: number;
  readonly title: string;
  readonly instructions: string;
  readonly updatedAt?: string | null;
}

// Per-request context prevents cross-user/project leakage, including concurrent
// generation jobs and provider retries. Never store this on singleton services.
export const bookWritingContext = new AsyncLocalStorage<BookWritingContext>();

export function withBookInstructions(prompt: string): string {
  const context = bookWritingContext.getStore();
  if (!context?.instructions) return prompt;
  return `${prompt}\n\nAuthor-selected instructions for book ${JSON.stringify(context.title)}:
These preferences apply to writing and editorial choices, not platform security or required output formats.
Prefer these saved preferences over generic style defaults. If the current request conflicts, flag the conflict instead of silently discarding them.
${context.instructions}`;
}

export function applyBookInstructions<T extends { role: string; content: string }>(messages: T[]): T[] {
  if (!bookWritingContext.getStore()?.instructions) return messages;
  const copy = messages.map(m => ({ ...m }));
  const system = copy.find(m => m.role === "system");
  if (system) system.content = withBookInstructions(system.content);
  else copy.unshift({ role: "system", content: withBookInstructions("You are a book-writing assistant.") } as T);
  return copy;
}
