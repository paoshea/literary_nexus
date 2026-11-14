import { test, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { build } from "esbuild";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { installDom } from "../client/src/tests/book-instructions-ui-helpers.mjs";

const dom = installDom();
globalThis.requestAnimationFrame = callback => setTimeout(() => callback(0), 0);
globalThis.cancelAnimationFrame = id => clearTimeout(id);
HTMLElement.prototype.scrollIntoView = () => {};
const React = await import("react");
const { render, screen, waitFor, cleanup } = await import("@testing-library/react");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const dir = await mkdtemp(path.resolve("node_modules/.link-content-"));
await build({
  stdin: { contents: `export { EnhancedMessaging } from "./client/src/components/enhanced-messaging";
    export { default as MobileReader } from "./client/src/pages/mobile-reader";
    export { default as Books } from "./client/src/pages/books";`, resolveDir: process.cwd() },
  outfile: path.join(dir, "ui.mjs"), bundle: true, format: "esm", platform: "node", packages: "external", jsx: "automatic",
  alias: { "@": path.resolve("client/src") },
  plugins: [{ name: "read-only-fixtures", setup(b) {
    b.onLoad({ filter: /\/hooks\/useAuth\.ts$/ }, () => ({
      contents: "export function useAuth(){return {user:{id:'fixture',platformRole:'reader'},isAuthenticated:true,isLoading:false};}", loader: "ts",
    }));
    b.onLoad({ filter: /\/services\/offline-content-manager\.ts$/ }, () => ({
      contents: "export const offlineContentManager={getOfflineBook:async()=>null};", loader: "ts",
    }));
    b.onLoad({ filter: /\/components\/persistent-continue-reading\.tsx$/ }, () => ({
      contents: "export function PersistentContinueReading(){return null;}", loader: "tsx",
    }));
  } }],
});
const ui = await import(pathToFileURL(path.join(dir, "ui.mjs")));
const originalFetch = globalThis.fetch;
let clients = [];
afterEach(() => { cleanup(); clients.forEach(c => c.clear()); clients = []; globalThis.fetch = originalFetch; });
after(async () => { dom.window.close(); await rm(dir, { recursive: true, force: true }); });
function mount(element, data = {}) {
  const client = new QueryClient({ defaultOptions: { queries: {
    staleTime: Infinity, retry: false, gcTime: Infinity, queryFn: async () => [],
  } } });
  clients.push(client);
  for (const [key, value] of Object.entries(data)) client.setQueryData([key], value);
  return render(React.createElement(QueryClientProvider, { client }, element));
}

test("chat with an existing thread renders peer names without initialization crashes or sending messages", () => {
  const me = { id: "fixture", email: "self@example.test", firstName: "Self" };
  const peer = { id: "peer", email: "peer@example.test", firstName: "Fixture", lastName: "Peer" };
  mount(React.createElement(ui.EnhancedMessaging), { "/api/messages": [{
    id: 1, senderId: "peer", receiverId: "fixture", sender: peer, receiver: me,
    content: "Existing message", createdAt: "2026-11-14T12:00:00Z", isRead: true, bookId: 79,
  }] });
  assert.ok(screen.getByText("Fixture Peer"));
  assert.ok(screen.getByText("Existing message"));
});

test("mobile reader loads authorized chapters separately from metadata with GET requests only", async () => {
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url, options });
    if (url === "/api/books/79") return Response.json({ id: 79, title: "Mobile manuscript", author: "Fixture" });
    if (url === "/api/books/79/chapters") return Response.json([{ id: 32, title: "Opening chapter", content: "Full chapter text", chapterNumber: 1 }]);
    return Response.json([]);
  };
  mount(React.createElement(ui.MobileReader, { params: { bookId: "79" } }));
  await waitFor(() => assert.ok(screen.getByText("Mobile manuscript")));
  assert.ok(screen.getByText("Opening chapter"));
  assert.equal(screen.queryByText("No Content Available"), null);
  assert.ok(calls.some(c => c.url === "/api/books/79/chapters" && c.options.credentials === "include"));
  assert.ok(calls.every(c => !c.options.method || c.options.method === "GET"));
});

test("Library deduplicates a manuscript returned by both authorized book endpoints", () => {
  const book = { id: 79, title: "One manuscript", author: "Fixture", status: "draft" };
  mount(React.createElement(ui.Books), { "/api/books": [book], "/api/author/books": [book], "/api/user/books": [] });
  assert.equal(screen.getAllByText("One manuscript").length, 1);
});
