import { test, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { build } from "esbuild";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { installDom } from "../client/src/tests/book-instructions-ui-helpers.mjs";

const dom = installDom();
globalThis.DOMParser = window.DOMParser;
const React = await import("react");
const { render, screen, fireEvent, cleanup } = await import("@testing-library/react");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const dir = await mkdtemp(path.resolve("node_modules/.preview-finder-"));
await build({
  stdin: { contents: `export { PrivatePreviewNarration } from "./client/src/components/private-preview-narration";
    export { AuthoredBookFinder } from "./client/src/components/authored-book-finder";`, resolveDir: process.cwd() },
  outfile: path.join(dir, "ui.mjs"), bundle: true, format: "esm", platform: "node", packages: "external", jsx: "automatic",
  alias: { "@": path.resolve("client/src") },
  plugins: [{ name: "auth-fixture", setup(b) {
    b.onLoad({ filter: /\/hooks\/useAuth\.ts$/ }, () => ({ contents: "export function useAuth(){ return {user:{id:'fixture-normal-reader'}}; }", loader: "ts" }));
  } }],
});
const ui = await import(pathToFileURL(path.join(dir, "ui.mjs")));
afterEach(cleanup);
after(async () => { dom.window.close(); await rm(dir, { recursive: true, force: true }); });

test("private preview extracts every authorized section and lets the owner select a chapter", () => {
  render(React.createElement(ui.PrivatePreviewNarration, {
    bookId: "79", html: "<body><section><h2>Front matter</h2>Intro</section><section><h2>CHAPTER 1</h2>First chapter</section><section><h2>Postscript</h2>THE END</section></body>",
  }));
  const picker = screen.getByLabelText("Choose a chapter to listen to");
  assert.equal(picker.options.length, 3);
  fireEvent.change(picker, { target: { value: "1" } });
  assert.equal(picker.value, "1");
  assert.equal(screen.getByRole("link", { name: "Open interactive reader" }).getAttribute("href"), "/book-reader/79");
});

test("author finder includes drafts for a normal account and filters only its returned books", () => {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false, gcTime: Infinity } } });
  client.setQueryData(["/api/author/books"], [
    { id: 79, title: "His Bull, Her China Shop", status: "draft" },
    { id: 80, title: "Another authored book", status: "published" },
  ]);
  const result = render(React.createElement(QueryClientProvider, { client }, React.createElement(ui.AuthoredBookFinder)));
  assert.ok(screen.getByText("draft"));
  fireEvent.change(screen.getByRole("textbox", { name: "Find my authored books" }), { target: { value: "CHINA" } });
  assert.ok(screen.getByText("His Bull, Her China Shop"));
  assert.equal(screen.queryByText("Another authored book"), null);
  assert.equal(screen.getByRole("link", { name: "Private preview / Listen" }).getAttribute("href"), "/book/79/view");
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "someone else's private book" } });
  assert.ok(screen.getByText("No matching titles in your books."));
  result.unmount(); client.clear();
});

test("preview controls require a successful private response; finder uses the session-scoped endpoint", async () => {
  const viewer = await readFile("client/src/pages/book-viewer.tsx", "utf8");
  assert.match(viewer, /preview && !error && bookId && <PrivatePreviewNarration key=\{bookId\}/);
  const finder = await readFile("client/src/components/authored-book-finder.tsx", "utf8");
  assert.match(finder, /apiRequest\("GET", "\/api\/author\/books"\)/);
  assert.doesNotMatch(finder, /userId=|authorUserId=|\/api\/book-ownership/);
});
