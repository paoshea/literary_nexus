import { test, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, readFile } from "node:fs/promises";
import { build } from "esbuild";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { installDom } from "../client/src/tests/book-instructions-ui-helpers.mjs";

const dom = installDom();
const React = await import("react");
const { render, screen, fireEvent, cleanup } = await import("@testing-library/react");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const dir = await mkdtemp(path.resolve("node_modules/.narration-navigation-"));
await build({
  stdin: { contents: `export { BookCard } from "./client/src/pages/discover";
    export { default as Narration } from "./client/src/pages/narration";
    export { hasAccess } from "./client/src/lib/subscription-utils";
    export { canShowFeature } from "./client/src/lib/feature-availability";`, resolveDir: process.cwd() },
  outfile: path.join(dir, "ui.mjs"), bundle: true, format: "esm", platform: "node", packages: "external", jsx: "automatic",
  alias: { "@": path.resolve("client/src") },
  plugins: [{ name: "auth-fixture", setup(b) {
    b.onLoad({ filter: /\/hooks\/useAuth\.ts$/ }, () => ({
      contents: "export function useAuth(){return {user:globalThis.narrationTestUser,isLoading:false};}", loader: "ts",
    }));
  } }],
});
const ui = await import(pathToFileURL(path.join(dir, "ui.mjs")));
afterEach(cleanup);
after(async () => { dom.window.close(); delete globalThis.narrationTestUser; await rm(dir, { recursive: true, force: true }); });

test("Discover Read uses a registered reader path for both catalog and search-result IDs", () => {
  for (const book of [{ id: 79 }, { id: 900, bookId: 79 }]) {
    const view = render(React.createElement(ui.BookCard, { book: { ...book, title: "His Bull, Her China Shop", author: "Fixture Author" } }));
    assert.equal(screen.getByRole("link", { name: "Read" }).getAttribute("href"), "/book-reader/79");
    assert.ok(screen.getByText("Fixture Author"));
    view.unmount();
  }
  render(React.createElement(ui.BookCard, { book: { title: "No book ID" } }));
  assert.equal(screen.getByRole("button", { name: "Unavailable" }).disabled, true);
});

for (const role of ["reader", "author"]) test(`Narration works for ${role}: own drafts, library books, deduplication and search`, () => {
  const user = { id: "normal-user", platformRole: role, subscriptionTier: "free" };
  globalThis.narrationTestUser = user;
  assert.equal(ui.hasAccess(user, "/narration"), true);
  assert.equal(ui.canShowFeature(user, "/narration"), true);
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false, gcTime: Infinity } } });
  const draft = { id: 79, title: "My unfinished manuscript", authorUserId: user.id, status: "draft" };
  client.setQueryData(["/api/author/books", user.id], [draft]);
  client.setQueryData(["/api/books", user.id], [draft,
    { id: 80, title: "Library story", author: "Another Author", status: "published" },
    { id: 81, title: "Someone else's private draft", authorUserId: "other", status: "draft" },
  ]);
  const view = render(React.createElement(QueryClientProvider, { client }, React.createElement(ui.Narration)));
  assert.equal(screen.getAllByText(draft.title).length, 1);
  assert.equal(screen.queryByText("Someone else's private draft"), null);
  assert.deepEqual(screen.getAllByRole("link", { name: /listen/i }).map(a => a.getAttribute("href")), ["/book/79/view", "/book-reader/80"]);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "ANOTHER AUTHOR" } });
  assert.ok(screen.getByText("Library story"));
  assert.equal(screen.queryByText(draft.title), null);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "no matching book" } });
  assert.ok(screen.getByText("No matching books"));
  view.unmount(); client.clear();
});

test("anonymous narration presents sign-in without requesting private book lists", () => {
  globalThis.narrationTestUser = null;
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const view = render(React.createElement(QueryClientProvider, { client }, React.createElement(ui.Narration)));
  assert.ok(screen.getByRole("link", { name: "Sign in" }));
  assert.equal(client.isFetching(), 0);
  view.unmount(); client.clear();
});

test("router accepts Narration and legacy Discover book URLs; Tools exposes Narration", async () => {
  const router = await readFile("client/src/App.tsx", "utf8");
  assert.match(router, /path="\/narration" component=\{Narration\}/);
  assert.match(router, /path="\/books\/:bookId" component=\{BookReader\}/);
  assert.match(router, /path="\/book-reader\/:bookId" component=\{BookReader\}/);
  const sidebar = await readFile("client/src/components/desktop-sidebar.tsx", "utf8");
  assert.match(sidebar.slice(sidebar.indexOf('id: "tools"')), /href: "\/narration", label: "Narration"/);
});
