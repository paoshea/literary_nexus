import { test, beforeEach, afterEach, after } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm, readFile, readdir, access } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { installDom, root } from "./book-instructions-ui-helpers.mjs";

const dom = installDom();
globalThis.DOMParser = window.DOMParser;
const React = await import("react");
const { render, screen, fireEvent, waitFor, cleanup } = await import("@testing-library/react");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const directory = await mkdtemp(path.join(root, "node_modules/.manuscript-ui-"));
const outfile = path.join(directory, "entry.mjs");
await build({
  stdin: {
    contents: 'export { ManuscriptImport } from "./client/src/components/manuscript-import"; export { default as BookViewer } from "./client/src/pages/book-viewer";',
    resolveDir: root, loader: "tsx",
  },
  outfile, bundle: true, platform: "node", format: "esm", packages: "external", jsx: "automatic",
  loader: { ".css": "empty" },
  alias: { "@": path.join(root, "client/src"), "@shared": path.join(root, "shared") },
  plugins: [{
    name: "inline-dialog-for-unit-tests",
    setup(b) {
      b.onLoad({ filter: /\/hooks\/useAuth\.ts$/ }, () => ({
        loader: "ts", contents: "export function useAuth(){ return {user:{id:'fixture-owner'}}; }",
      }));
      b.onLoad({ filter: /components\/ui\/dialog\.tsx$/ }, () => ({
        loader: "tsx", contents: `
          import { createContext, useContext } from "react";
          const Open = createContext(false);
          export const Dialog = ({open,children}) => <Open.Provider value={open}>{children}</Open.Provider>;
          export const DialogContent = ({children,className}) => useContext(Open) ? <div role="dialog" className={className}>{children}</div> : null;
          export const DialogHeader = ({children}) => <div>{children}</div>;
          export const DialogTitle = ({children}) => <h2>{children}</h2>;
          export const DialogDescription = ({children}) => <p>{children}</p>;
        `,
      }));
    },
  }],
});
const { ManuscriptImport, BookViewer } = await import(pathToFileURL(outfile).href);
const h = React.createElement;
const originalFetch = globalThis.fetch;
const source = "\uFEFF# First\r\nFull first text.\r\n\r\n# Second\r\n<script>window.hostile=true</script>\r\nLast line.";
const preview = {
  chapters: [
    { title: "First", content: "Full first text.", wordCount: 3 },
    { title: "Second", content: "<script>window.hostile=true</script>\nLast line.", wordCount: 3 },
  ], wordCount: 6, sourceFormat: "markdown", revision: "revision-a", nextChapterNumber: 8, warnings: [],
};
let client, calls, failImport, failPreview, privateEmpty;
beforeEach(() => {
  calls = []; failImport = 0; failPreview = false; privateEmpty = false;
  window.history.replaceState(null, "", "/book/731/view");
  client = new QueryClient({ defaultOptions: {
    queries: {
      retry: false, gcTime: Infinity,
      queryFn: async ({ queryKey }) => {
        const response = await globalThis.fetch(queryKey[0], { credentials: "include" });
        if (!response.ok) throw new Error(await response.text());
        return response.json();
      },
    },
    mutations: { retry: false, gcTime: Infinity },
  } });
  globalThis.fetch = async (url, options = {}) => {
    const body = options.body ? JSON.parse(options.body) : undefined;
    calls.push({ url, body, credentials: options.credentials });
    if (url.endsWith("/manuscript/preview")) return failPreview
      ? Response.json({ message: "Cannot split this source" }, { status: 400 })
      : Response.json(preview);
    if (url.endsWith("/manuscript/import")) return failImport
      ? Response.json({ message: failImport === 409 ? "Preview is stale" : "Please try again" }, { status: failImport })
      : Response.json({ chapters: [{ id: 1 }, { id: 2 }], sourceUrl: "/api/books/731/manuscript/source", replayed: false });
    if (url.endsWith("/preview/html")) return privateEmpty
      ? Response.json({ code: "NO_CHAPTERS", message: "No chapters yet. Import a manuscript or add a chapter in the editor." }, { status: 422 })
      : new Response("<h1>Private draft</h1><script>window.hostile=true</script>", { headers: { "X-Book-Draft-Count": "2" } });
    if (url === "/api/books/731") return Response.json({ title: "The Hidden Shore" });
    if (url === "/api/public/books/731/listings") return Response.json({ submissions: [] });
    throw new Error(`Unexpected request: ${url}`);
  };
});
afterEach(() => { cleanup(); client.clear(); globalThis.fetch = originalFetch; });
after(async () => { await rm(directory, { recursive: true, force: true }); dom.window.close(); });
function mount(component = h(ManuscriptImport, { bookId: "731" })) {
  render(h(QueryClientProvider, { client }, component));
}
async function choose(name = "novel.md", text = source, size = Buffer.byteLength(text)) {
  fireEvent.change(screen.getByLabelText("Manuscript file"), {
    target: { files: [{ name, size, arrayBuffer: async () => new TextEncoder().encode(text).buffer }] },
  });
  await waitFor(() => assert.equal(screen.getByLabelText("Manuscript file").disabled, false));
}
async function ready() {
  mount(); fireEvent.click(screen.getByRole("button", { name: "Import Manuscript" }));
  await choose();
  fireEvent.click(screen.getByRole("button", { name: "Preview manuscript" }));
  await screen.findByLabelText("Chapter title", { selector: "#import-title-0" });
}
const imports = () => calls.filter(call => call.url.endsWith("/manuscript/import"));

test("preview exposes full inert content; edited titles and exact source append once, invalidate actual chapters, offer private view/source", async () => {
  await ready();
  assert.equal(imports().length, 0);
  assert.equal(document.querySelectorAll("pre")[1].textContent, preview.chapters[1].content);
  assert.equal(document.querySelector("script"), null);
  assert.equal(window.hostile, undefined);
  fireEvent.change(document.getElementById("import-title-0"), { target: { value: "Opening tide" } });
  const invalidated = [];
  const invalidate = client.invalidateQueries.bind(client);
  client.invalidateQueries = (options) => { invalidated.push(options.queryKey); return invalidate(options); };
  const confirm = screen.getByRole("button", { name: "Import 2 chapters as private drafts" });
  fireEvent.click(confirm); fireEvent.click(confirm);
  await screen.findByText("2 private draft chapters imported");
  assert.equal(imports().length, 1);
  assert.deepEqual(imports()[0].body, {
    fileName: "novel.md", text: source, splitMode: "auto", revision: "revision-a", titles: ["Opening tide", "Second"],
  });
  assert.ok(invalidated.some(key => key[0] === "/api/books/731/chapters"));
  assert.equal(screen.getByRole("link", { name: "View full private draft" }).getAttribute("href"), "/book/731/view");
  assert.equal(screen.getByRole("link", { name: "Download original source" }).getAttribute("href"), "/api/books/731/manuscript/source");
  assert.ok(calls.every(call => call.credentials === "include"));
});

test("failed import preserves selected source, titles and server error; conflict requires explicit fresh preview", async () => {
  await ready(); failImport = 409;
  fireEvent.change(document.getElementById("import-title-0"), { target: { value: "Keep this title" } });
  fireEvent.click(screen.getByRole("button", { name: "Import 2 chapters as private drafts" }));
  await screen.findByText("Preview is stale");
  assert.equal(document.getElementById("import-title-0").value, "Keep this title");
  assert.ok(screen.getByText("Selected: novel.md"));
  assert.equal(screen.getByRole("button", { name: "Import 2 chapters as private drafts" }).disabled, true);
  assert.equal(imports().length, 1);
  assert.equal(calls.filter(call => call.url.endsWith("/manuscript/preview")).length, 1);
  fireEvent.click(screen.getByRole("button", { name: "Generate new preview" }));
  await waitFor(() => assert.equal(screen.getByRole("button", { name: "Import 2 chapters as private drafts" }).disabled, false));
});

test("non-conflict failures remain retryable without losing text or title; file and mode changes clear preview", async () => {
  await ready(); failImport = 503;
  fireEvent.click(screen.getByRole("button", { name: "Import 2 chapters as private drafts" }));
  await screen.findByText("Please try again");
  assert.equal(screen.getByRole("button", { name: "Import 2 chapters as private drafts" }).disabled, false);
  assert.equal(document.getElementById("import-title-0").value, "First");
  fireEvent.change(screen.getByLabelText("Split into chapters"), { target: { value: "single" } });
  assert.equal(screen.queryByLabelText("Manuscript preview"), null);
  fireEvent.click(screen.getByRole("button", { name: "Preview manuscript" }));
  await screen.findByLabelText("Manuscript preview");
  assert.equal(calls.filter(call => call.url.endsWith("/manuscript/preview")).at(-1).body.splitMode, "single");
  await choose("replacement.txt", "New source");
  assert.equal(screen.queryByLabelText("Manuscript preview"), null);
});

test("unsupported, oversized and invalid UTF-8 files never request preview", async () => {
  mount(); fireEvent.click(screen.getByRole("button", { name: "Import Manuscript" }));
  await choose("novel.pdf");
  assert.match(screen.getByRole("alert").textContent, /Choose a UTF-8/);
  await choose("novel.txt", "text", 2 * 1024 * 1024 + 1);
  assert.match(screen.getByRole("alert").textContent, /exceeds 2 MiB/);
  fireEvent.change(screen.getByLabelText("Manuscript file"), {
    target: { files: [{ name: "bad.txt", size: 1, arrayBuffer: async () => new Uint8Array([255]).buffer }] },
  });
  await screen.findByText(/could not be read as UTF-8/);
  assert.equal(calls.length, 0);
});

test("private viewer requests owner endpoint with credentials and renders HTML only in script-disabled sandbox", async () => {
  mount(h(BookViewer));
  await waitFor(() => assert.ok(document.querySelector("iframe")));
  const frame = document.querySelector("iframe");
  assert.equal(frame.getAttribute("sandbox"), "");
  assert.match(frame.getAttribute("srcdoc"), /Private draft/);
  assert.equal(document.querySelector("script"), null);
  assert.ok(screen.getByText(/2 unpublished draft chapters/));
  assert.ok(calls.some(call => call.url === "/api/books/731/preview/html" && call.credentials === "include"));
  assert.equal(calls.some(call => call.url.endsWith("/compile/html")), false);
  assert.ok(calls.some(call => call.url === "/api/public/books/731/listings"));
  for (const [name, href] of [
    ["Open full private draft in a new tab", "/api/books/731/preview/html"],
    ["Open published PDF", "/api/books/731/compile/pdf"],
    ["Open published Astro PDF", "/api/books/731/compile/astro-pdf"],
  ]) {
    const link = screen.getByRole("link", { name });
    assert.equal(link.getAttribute("href"), href);
    assert.equal(link.getAttribute("target"), "_blank");
    assert.equal(link.getAttribute("rel"), "noopener noreferrer");
  }
  assert.ok(screen.getByRole("button", { name: "Private draft HTML" }));
  assert.ok(screen.getByText("Scroll inside the manuscript"));
  assert.equal(frame.getAttribute("aria-describedby"), "manuscript-scroll-hint");
});

test("legacy book-viewer URL uses the same owner-authorized preview, without modifying chapters", async () => {
  window.history.replaceState(null, "", "/book-viewer/731");
  mount(h(BookViewer));
  await waitFor(() => assert.ok(document.querySelector("iframe")));
  assert.ok(calls.some(call => call.url === "/api/books/731/preview/html"));
  assert.equal(calls.some(call => call.body), false);
});

test("private viewer has actionable no-chapters state with actual server message", async () => {
  privateEmpty = true; mount(h(BookViewer));
  await screen.findByText("No chapters yet. Import a manuscript or add a chapter in the editor.");
  assert.equal(screen.getByRole("link", { name: "Go to editor to import a manuscript" }).getAttribute("href"), "/book-editor/731");
});

test("private HTML download retains full drafts without calling published HTML compilation", async () => {
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const originalClick = window.HTMLAnchorElement.prototype.click;
  let downloadedBlob, downloadName;
  URL.createObjectURL = blob => { downloadedBlob = blob; return "blob:private-draft"; };
  URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () { downloadName = this.download; };
  try {
    mount(h(BookViewer));
    await waitFor(() => assert.ok(document.querySelector("iframe")));
    fireEvent.click(screen.getByRole("button", { name: "Private draft HTML" }));
    await waitFor(() => assert.ok(downloadedBlob));
    assert.match(await downloadedBlob.text(), /<h1>Private draft<\/h1>/);
    assert.match(downloadName, /-private-draft\.html$/);
    assert.equal(calls.some(call => call.url.endsWith("/compile/html")), false);
  } finally {
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
    window.HTMLAnchorElement.prototype.click = originalClick;
  }
});

test("import dialog computed colors retain AA contrast in light, Blue Hour and Dark Premium", async t => {
  // Offline, installed-browser CSS calculation only: no app server, account,
  // navigation, network access, screenshots or browser-tester workflow.
  const { default: puppeteer } = await import("puppeteer");
  const candidates = [process.env.CHROME_BIN, process.env.PUPPETEER_EXECUTABLE_PATH];
  try {
    for (const entry of await readdir("/nix/store")) {
      if (entry.includes("chromium")) candidates.push(`/nix/store/${entry}/chrome-linux/chrome`);
    }
  } catch {}
  candidates.push(puppeteer.executablePath());
  let executablePath;
  for (const candidate of candidates) {
    if (!candidate) continue;
    try { await access(candidate); executablePath = candidate; break; } catch {}
  }
  if (!executablePath) { t.skip("Computed colors require installed Chromium (CHROME_BIN)"); return; }
  const { default: postcss } = await import("postcss");
  const { default: tailwind } = await import("tailwindcss");
  const themeCss = (await postcss([tailwind(path.join(root, "tailwind.config.ts"))]).process(
    await readFile(path.join(root, "client/src/index.css"), "utf8"),
    { from: path.join(root, "client/src/index.css") },
  )).css;
  // Load global CSS last to catch specificity regressions regardless of how the
  // production bundler orders the component import against index.css.
  const css = await readFile(path.join(root, "client/src/components/manuscript-import.css"), "utf8") + themeCss;
  await ready();
  failImport = 503;
  fireEvent.click(screen.getByRole("button", { name: "Import 2 chapters as private drafts" }));
  await screen.findByText("Please try again");
  document.querySelectorAll("details").forEach(element => element.open = true);
  const snapshots = [document.querySelector(".manuscript-import-dialog").outerHTML];
  failImport = 0;
  fireEvent.click(screen.getByRole("button", { name: "Import 2 chapters as private drafts" }));
  await screen.findByText("2 private draft chapters imported");
  snapshots.push(document.querySelector(".manuscript-import-dialog").outerHTML);
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  try {
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on("request", request => request.abort());
    for (const theme of ["light", "blue-hour", "dark"]) {
      for (const snapshot of snapshots) {
        await page.setContent(`<html class="${theme}"><head><style>${css}</style></head><body>${snapshot}</body></html>`);
        // Simulate both the actual surface and the close button supplied by the
        // production Dialog primitive (which the fast interaction tests stub).
        await page.evaluate(() => {
          const close = document.createElement("button");
          close.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path stroke="currentColor" d="m6 6 12 12m0-12L6 18"/></svg><span>Close</span>';
          document.querySelector(".manuscript-import-dialog").appendChild(close);
        });
        const actions = await page.$$(".manuscript-import-dialog button, .manuscript-import-dialog a");
        for (let state = -1; state < actions.length; state++) {
          if (state < 0) await page.mouse.move(0, 0);
          else await actions[state].hover();
          await page.waitForTimeout(160);
          const audit = await page.evaluate(() => {
            const rgb = value => (value.match(/[\d.]+/g) || []).map(Number);
            const lum = channels => channels.slice(0, 3).map(n => {
              const value = n / 255;
              return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
            }).reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0);
            function surface(node) {
              if (!node) return [255, 255, 255];
              const channels = rgb(getComputedStyle(node).backgroundColor);
              if (channels.length >= 3 && (channels.length < 4 || channels[3] === 1)) return channels;
              return surface(node.parentElement);
            }
            const failures = [];
            let checked = 0, minimum = Infinity;
            for (const node of document.querySelectorAll(".manuscript-import-dialog *")) {
              const directText = [...node.childNodes].some(child => child.nodeType === 3 && child.textContent.trim());
              const shape = node.matches("svg path, svg polyline, svg line, svg circle");
              if (!directText && !shape && !node.matches("input, select")) continue;
              const computed = getComputedStyle(node);
              if (computed.display === "none" || !node.getClientRects().length) continue;
              const foreground = lum(rgb(shape && computed.stroke !== "none" ? computed.stroke : computed.color));
              const background = lum(surface(node));
              const ratio = (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05);
              checked++; minimum = Math.min(minimum, ratio);
              if (!Number.isFinite(ratio) || ratio < 4.5 || Number(computed.opacity) !== 1)
                failures.push(`${node.tagName} ${node.textContent.trim().slice(0, 35)}: ${ratio.toFixed(2)} (${computed.color} / ${computed.backgroundColor})`);
            }
            const dialogSurface = getComputedStyle(document.querySelector(".manuscript-import-dialog")).backgroundColor;
            return { failures, checked, minimum, dialogSurface };
          });
          assert.ok(audit.checked > 8, "Audit must cover labels, content, controls and painted SVG descendants");
          assert.deepEqual(audit.failures, [], `${theme}, state ${state}, surface ${audit.dialogSurface}`);
          assert.ok(!audit.dialogSurface.includes("rgba"), "Dialog surface must be opaque");
        }
      }
    }
    t.diagnostic("Light, Blue Hour and Dark Premium: text, labels, errors, inputs, buttons/links and painted SVG shapes meet 4.5:1 at rest and hover.");
  } finally { await browser.close(); }
});
