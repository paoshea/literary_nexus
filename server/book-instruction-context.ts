import { AsyncLocalStorage } from "node:async_hooks";
import { ClaudeResponseError } from "./anthropic-provider";

export interface BookWritingContext {
  readonly bookId: number;
  readonly title: string;
  readonly instructions: string;
  readonly updatedAt?: string | null;
  readonly precedence?: "saved-rules" | "current-request";
  readonly snapshotTimestamp?: string;
}

export function instructionPrecedenceForPath(path: string): "saved-rules" | "current-request" {
  return path === "/api/ai/generate-book" || path === "/api/generation-jobs"
    ? "saved-rules" : "current-request";
}

/** Content-free request audit: never pass request bodies or provider responses. */
export function logBookInstructionMetadata(context?: BookWritingContext) {
  console.info(JSON.stringify({
    bookId: context?.bookId ?? null,
    enabled: !!context?.instructions,
    characterCount: context?.instructions.length ?? 0,
    snapshotTimestamp: context?.snapshotTimestamp ?? new Date().toISOString(),
  }));
}

/** SDK errors can echo prompts. Never pass the raw object to route loggers. */
export async function safeProviderCall<T>(request: PromiseLike<T>): Promise<T> {
  logBookInstructionMetadata(bookWritingContext.getStore());
  try {
    return await request;
  } catch (error) {
    if (error instanceof ClaudeResponseError) throw error; // Fixed, content-free user messages.
    const status = (error as { status?: unknown })?.status;
    throw Object.assign(new Error("AI provider request failed"), {
      ...(typeof status === "number" ? { status } : {}),
    });
  }
}

export function isBookInstructionAIPath(path: string): boolean {
  return path.startsWith("/api/ai/") || path === "/api/ai-chat" ||
    path === "/api/ai-personalities/chat" || path === "/api/generation-jobs" ||
    /^\/api\/books\/\d+\/ai-metadata$/.test(path) ||
    /^\/api\/chapters\/\d+\/ai-suggestions$/.test(path);
}

// Per-request context prevents cross-user/project leakage, including concurrent
// generation jobs and provider retries. Never store this on singleton services.
export const bookWritingContext = new AsyncLocalStorage<BookWritingContext>();

export function withBookInstructions(prompt: string): string {
  const context = bookWritingContext.getStore();
  if (!context?.instructions) return prompt;
  return `${prompt}\n\nAuthor-selected instructions for book ${JSON.stringify(context.title)}:
These preferences apply to writing and editorial choices, not platform security or required output formats.
Prefer these saved preferences over generic style defaults.
${context.precedence === "saved-rules"
    ? "For book generation, saved instructions win over conflicting requests. Follow the saved rules and flag conflicts without violating the required output format."
    : "For this interactive response, the user's explicit current request wins over conflicting saved instructions. This override applies only to this response; do not change the saved instructions."}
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
