import test, { after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { installDom, root } from "./book-instructions-ui-helpers.mjs";

const dom = installDom();
globalThis.requestAnimationFrame = callback => setTimeout(() => callback(performance.now()), 0) as any;
globalThis.cancelAnimationFrame = id => clearTimeout(id);
for (const key of ["CustomEvent", "DocumentFragment"]) {
  Object.defineProperty(globalThis, key, { configurable: true, value: (window as any)[key] });
}
Object.defineProperty(globalThis, "ResizeObserver", { configurable: true, value: class { observe() {} unobserve() {} disconnect() {} } });
const React = await import("react");
const { render, screen, fireEvent, waitFor, cleanup, act } = await import("@testing-library/react");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const directory = await mkdtemp(path.join(root, "node_modules/.optional-tags-"));
const outfile = path.join(directory, "entry.mjs");
await build({
  stdin: { contents: `
    export { default as CreateBook } from "./client/src/pages/create-book";
    export { aiTagSuggestionService as service } from "./server/ai-tag-suggestion-service";
  `, loader: "ts", resolveDir: root },
  outfile, bundle: true, platform: "node", format: "esm", packages: "external", jsx: "automatic",
  alias: { "@": path.join(root, "client/src"), "@shared": path.join(root, "shared") },
  plugins: [{
    name: "offline",
    setup(b) {
      b.onResolve({ filter: /^@anthropic-ai\/sdk$/ }, () => ({ path: "anthropic", namespace: "offline" }));
      b.onLoad({ filter: /.*/, namespace: "offline" }, () => ({ contents: "export default class Anthropic { messages = { create() { throw new Error('Unmocked provider'); } }; }" }));
      b.onLoad({ filter: /server\/db\.ts$/ }, () => ({ contents: "export const db = new Proxy({}, { get() { throw new Error('Unexpected DB call'); } });" }));
      b.onLoad({ filter: /components\/ui\/select\.tsx$/ }, () => ({ loader: "tsx", contents: `
        import React from 'react';
        export const Select=({value,onValueChange,children})=><select aria-label="Category" value={value} onChange={e=>onValueChange(e.target.value)}>{children}</select>;
        export const SelectContent=({children})=><>{children}</>;
        export const SelectItem=({value,children})=><option value={value}>{children}</option>;
        export const SelectTrigger=()=>null; export const SelectValue=()=>null;` }));
    },
  }],
});
const { CreateBook, service } = await import(pathToFileURL(outfile).href);
const originalFetch = globalThis.fetch;
const calls: { url: string; body?: any }[] = [];
let mode = "failure";
let clients: InstanceType<typeof QueryClient>[] = [];
afterEach(() => { cleanup(); clients.forEach(c => c.clear()); clients = []; calls.length = 0; globalThis.fetch = originalFetch; });
after(async () => { dom.window.close(); await rm(directory, { recursive: true, force: true }); });

async function form() {
  globalThis.fetch = (async (url: string, options?: RequestInit) => {
    calls.push({ url: String(url), body: options?.body ? JSON.parse(String(options.body)) : undefined });
    if (String(url) === "/api/tags/ai-suggestions") {
      if (mode === "pending") return new Promise(() => {});
      if (mode === "timeout") throw new DOMException("Timed out", "TimeoutError");
      if (mode === "success") return new Response(JSON.stringify({ suggestions: [{ tag: "creative", confidence: 80, category: "style", reasoning: "Mock" }] }));
      return new Response("Provider unavailable", { status: 404 });
    }
    if (String(url) === "/api/books") return new Response(JSON.stringify({ id: 999 }));
    throw new Error(`Unexpected request ${url}`);
  }) as typeof fetch;
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity }, mutations: { retry: false } } });
  client.setQueryData(["/api/self-publishing/limits"], { canPublish: true, planName: "Founding", remainingPublications: null });
  clients.push(client);
  render(React.createElement(QueryClientProvider, { client }, React.createElement(CreateBook)));
  fireEvent.change(document.getElementById("title")!, { target: { value: "Independent book" } });
  fireEvent.change(screen.getByLabelText("Description *"), { target: { value: "A sufficiently long description with many words to demonstrate that typing never requests paid tag suggestions automatically." } });
  fireEvent.change(screen.getAllByLabelText("Category")[0], { target: { value: "fiction" } });
}

test("book creation never requests suggestions automatically and saves without tags", async () => {
  await form();
  await act(() => new Promise(r => setTimeout(r, 650)));
  assert.equal(calls.length, 0);
  fireEvent.click(screen.getByRole("button", { name: "Create Book" }));
  await waitFor(() => assert.equal(calls.filter(c => c.url === "/api/books").length, 1));
  assert.deepEqual(calls[0].body.tags, []);
});

for (const state of ["failure", "timeout", "pending"]) {
  test(`book saves independently while optional suggestions are ${state}`, async () => {
    mode = state;
    await form();
    fireEvent.click(screen.getByRole("button", { name: "Suggest tags (optional)" }));
    await waitFor(() => assert.equal(calls.length, 1));
    assert.equal(calls[0].url, "/api/tags/ai-suggestions");
    if (state !== "pending") await screen.findByText(/Tag suggestions are unavailable/);
    fireEvent.click(screen.getByRole("button", { name: "Create Book" }));
    await waitFor(() => assert.equal(calls.filter(c => c.url === "/api/books").length, 1));
  });
}

test("accepting tags stays local until book save and does not regenerate or submit", async () => {
  mode = "success";
  await form();
  fireEvent.click(screen.getByRole("button", { name: "Suggest tags (optional)" }));
  fireEvent.click(await screen.findByRole("button", { name: "Accept All" }));
  await act(() => new Promise(r => setTimeout(r, 650)));
  assert.deepEqual(calls.map(c => c.url), ["/api/tags/ai-suggestions"]);
  fireEvent.click(screen.getByRole("button", { name: "Create Book" }));
  await waitFor(() => assert.equal(calls.length, 2));
  assert.deepEqual(calls[1].body.tags, ["creative"]);
});

test("provider 404, quota and timeout fallbacks terminate even with every fallback selected", async () => {
  for (const status of [404, 429, "timeout"]) {
    service.getAnthropicClient = async () => ({ messages: { create: async () => { throw new Error(`Mock ${status}`); } } });
    service.getExistingTags = async () => [];
    service.getUserTagHistory = async () => [];
    const result = await service.generateTagSuggestions({ text: "zzz", currentTags: ["content", "writing", "creative"], analysisPhase: "initial", userId: "mock", contentType: "book", contentId: 0 });
    assert.deepEqual(result.suggestions, []);
  }
});

test("fallback skips selected tags without duplicates; unsaved tags cannot reach the DB", async () => {
  const result = await service.generateFallbackSuggestions({ text: "zzz", currentTags: ["content"] });
  assert.deepEqual(result.map((s: any) => s.tag), ["writing", "creative"]);
  await assert.rejects(service.autoSaveTags({ contentId: 0 }), /Save the content/);
});
