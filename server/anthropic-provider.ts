import type Anthropic from "@anthropic-ai/sdk";

// Model IDs belong only here. Environment overrides are server-side, never user-supplied.
const DEFAULT_CLAUDE_MODEL = "claude-sonnet-5-5";
export const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_CLAUDE_MODEL;
// Haiku's documentation does not confirm between_tools support. Use the confirmed
// Sonnet contract for short requests until an alternative is capability-tested.
export const ANTHROPIC_MODEL_FAST = process.env.ANTHROPIC_MODEL_FAST?.trim() || ANTHROPIC_MODEL;
export type ClaudeTask = "short" | "chat" | "writing";
type Request = Omit<Anthropic.MessageCreateParamsNonStreaming, "model"> & { model?: string };

export class ClaudeResponseError extends Error {
  constructor(message: string) { super(message); this.name = "ClaudeResponseError"; }
}

export function extractClaudeText(response: { content: Array<{ type: string; text?: string }> }): string {
  return response.content.filter(block => block.type === "text").map(block => block.text || "").join("\n");
}

export function prepareClaudeRequest(input: Request, task: ClaudeTask = "writing") {
  const body: any = { ...input, messages: input.messages.map(message => ({ ...message })) };
  body.model = task === "short" ? ANTHROPIC_MODEL_FAST : ANTHROPIC_MODEL;
  for (const key of ["temperature", "top_p", "top_k", "thinking", "stream"]) delete body[key];
  const short = task !== "writing";
  body.max_tokens = Math.min(64000, Math.max(short ? 512 : 8192, input.max_tokens));
  if (short) {
    body.thinking = { type: "between_tools" };
    body.output_config = { effort: "low" };
  }
  if (body.tool_choice?.type === "any" || body.tool_choice?.type === "tool") {
    const instruction = body.tool_choice.name
      ? `Use the ${body.tool_choice.name} tool to complete this request.`
      : "Use the supplied tools to complete this request.";
    body.tool_choice = { type: "auto" };
    const addition = { type: "text", text: instruction };
    body.system = typeof body.system === "string" ? `${body.system}\n${instruction}` : [...(body.system || []), addition];
  }
  // A trailing assistant turn is a prefill. Keep its intended continuation in a
  // user instruction, not an unsupported final assistant message.
  const last = body.messages.at(-1);
  if (last?.role === "assistant") {
    const prefix = typeof last.content === "string" ? last.content : extractClaudeText({ content: last.content });
    body.messages.pop();
    body.messages.push({ role: "user", content: `Continue the answer using this opening/context:\n${prefix}` });
  }
  return body;
}

export async function callClaude(client: Anthropic, input: Request, task: ClaudeTask = "writing") {
  const body = prepareClaudeRequest(input, task);
  // No automatic paid retries, prompt logging or error-body logging.
  let response: Anthropic.Message;
  try {
    response = await client.messages.create(body, { maxRetries: 0 });
  } catch (error: any) {
    console.warn("Claude request failed", { model: body.model, status: error?.status });
    throw new Error(`Claude is unavailable${error?.status ? ` (HTTP ${error.status})` : ""}. Please try again later.`);
  }
  console.info("Claude usage", { model: response.model || body.model,
    input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens,
    cache_creation_input_tokens: response.usage.cache_creation_input_tokens,
    cache_read_input_tokens: response.usage.cache_read_input_tokens, stop_reason: response.stop_reason });
  if (String(response.stop_reason) === "refusal") {
    throw new ClaudeResponseError("Claude could not help with this request. Please revise your request and try again.");
  }
  if (response.stop_reason === "max_tokens" || String(response.stop_reason) === "model_context_window_exceeded") {
    throw new ClaudeResponseError("Claude reached the response limit. Try a shorter section; no complete result was returned.");
  }
  const text = extractClaudeText(response);
  if (!text.trim()) throw new ClaudeResponseError("Claude returned no text. Please try again.");
  return { ...response, model: response.model || body.model, text };
}

// USD estimate for default Sonnet pricing; unknown configured models must not be
// silently priced as Sonnet.
export function claudeCost(model: string, input: number, output: number): number {
  if (model !== DEFAULT_CLAUDE_MODEL) return Number.NaN; // JSON serializes unavailable estimates as null, never a fabricated zero.
  return (input * 2 + output * 10) / 1_000_000;
}

export function retiredClaudeFeature(): never {
  throw new Error("This legacy AI feature is disabled. No provider request was made.");
}

// Dead legacy modules may still be imported. They must never instantiate a paid client.
export const retiredClaudeClient = {
  messages: { create: async (_request: unknown): Promise<Anthropic.Message> => retiredClaudeFeature() },
};
