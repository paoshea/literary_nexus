import assert from "node:assert/strict";
import test, { after, afterEach, beforeEach } from "node:test";
import { readFile, mkdtemp, rm, access, readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { installDom, root } from "./book-instructions-ui-helpers.mjs";

// All requests are intercepted in-process. No account, DB, email or paid API.
const dom = installDom();
for (const key of ["DocumentFragment", "CustomEvent", "HTMLSelectElement", "HTMLButtonElement"]) {
  Object.defineProperty(globalThis, key, { configurable: true, value: (window as any)[key] });
}
globalThis.requestAnimationFrame = callback => setTimeout(() => callback(performance.now()), 0) as any;
globalThis.cancelAnimationFrame = id => clearTimeout(id);
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: window.localStorage });
Object.defineProperty(globalThis, "ResizeObserver", { configurable: true, value: class {
  observe() {} unobserve() {} disconnect() {}
} });
let systemDark = false;
const mediaListeners = new Set<() => void>();
window.matchMedia = (() => ({
  get matches() { return systemDark; },
  addEventListener: (_: string, listener: () => void) => mediaListeners.add(listener),
  removeEventListener: (_: string, listener: () => void) => mediaListeners.delete(listener),
})) as any;
const React = await import("react");
const { render, screen, fireEvent, waitFor, cleanup, act } = await import("@testing-library/react");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const directory = await mkdtemp(path.join(root, "client/src/tests/.ui-polish-"));
const outfile = path.join(directory, "entry.mjs");
await build({
  stdin: {
    contents: `
      export { default as Reader } from "./client/src/pages/book-reader";
      export { default as Home } from "./client/src/pages/home";
      export { EnhancedThemeProvider, useEnhancedTheme } from "./client/src/components/enhanced-theme-provider";
      export { ThemeProvider, useTheme } from "./client/src/components/theme-provider";
      export { ThemeCustomizationPanel } from "./client/src/components/theme-customization-panel";
      export { getQueryFn } from "./client/src/lib/queryClient";
      export { Route } from "wouter";
      export * from "./client/src/lib/reader-state";
      export * from "./client/src/lib/theme-settings";`,
    loader: "ts", resolveDir: root,
  },
  outfile, bundle: true, platform: "node", format: "esm", packages: "external",
  jsx: "automatic", tsconfig: path.join(root, "client/tsconfig.json"),
  loader: { ".css": "empty" },
  alias: { "@": path.join(root, "client/src"), "@shared": path.join(root, "shared") },
  plugins: [{
    name: "offline-ui-fixtures",
    setup(builder) {
      builder.onLoad({ filter: /\/hooks\/useAuth\.ts$/ }, () => ({
        contents: `export function useAuth() { if (globalThis.__polishSignedOut) return { user: null, isAuthenticated: false };
          return { user: { id: "reader-7", platformRole: "reader",
          subscriptionTier: "reader", isFoundingReader: true, lifetimeMembership: true }, isAuthenticated: true }; }`,
      }));
      builder.onLoad({ filter: /\/components\/VoiceReaderControls\.tsx$/ }, () => ({
        contents: 'export function VoiceReaderControls() { return null; }',
      }));
      builder.onLoad({ filter: /\/components\/custom-theme-builder\.tsx$/ }, () => ({
        contents: 'export function CustomThemeBuilder() { return null; }',
      }));
    },
  }],
});
const ui = await import(pathToFileURL(outfile).href);
const h = React.createElement;
const nativeFetch = globalThis.fetch;
const nativeInterval = globalThis.setInterval;
let client: InstanceType<typeof QueryClient>;
let chapters: any[], progress: any, calls: Array<{ url: string; method: string; body: any }>;
let timers: Array<() => void>;
let theme: any, legacy: any;

beforeEach(() => {
  delete (globalThis as any).__polishSignedOut;
  localStorage.clear();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("style");
  window.history.replaceState(null, "", "/books/7/read");
  systemDark = false;
  chapters = [];
  progress = { currentChapter: "Infinity", currentPage: -3 };
  calls = [];
  timers = [];
  globalThis.setInterval = ((callback: () => void, delay: number, ...args: any[]) => {
    if (delay === 30000) timers.push(callback);
    return nativeInterval(callback, delay, ...args);
  }) as typeof setInterval;
  globalThis.fetch = async (url, options) => {
    const pathname = String(url);
    calls.push({ url: pathname, method: options?.method || "GET", body: options?.body ? JSON.parse(String(options.body)) : null });
    let data: any = [];
    if (pathname === "/api/books/7") data = { id: 7, title: "The Paper Harbour", author: "Mara Chen" };
    if (pathname === "/api/books/7/chapters") data = chapters;
    if (pathname === "/api/reading-progress/7") data = progress;
    if (pathname === "/api/reading-preferences") data = null;
    if (pathname === "/api/book-clubs") data = [{
      id: 4, name: "Harbour Readers", status: "active", category: "literary fiction", memberCount: 17,
    }];
    if (pathname === "/api/my-reading-progress") data = [{
      id: 3, bookId: 7, book: { title: "The Paper Harbour" },
      currentChapter: "Infinity", totalChapters: 0, progressPercentage: "Infinity",
    }];
    if (pathname === "/api/gamification/streak") data = {};
    if (pathname === "/api/recommendations/what-to-read-next") data = {
      recommendations: [{ id: 8, title: "A Map of Small Things", authorName: "Lena Reid", reason: "More short fiction" }],
    };
    if (pathname === "/api/community-challenges") data = [{
      id: 9, title: "Read together", description: "A chapter a day", status: "active",
      endDate: "2099-12-31", end_date: "2099-12-31", participant_count: 17,
    }];
    if (options?.method === "POST") data = {};
    return new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });
  };
  client = new QueryClient({ defaultOptions: {
    queries: { queryFn: ui.getQueryFn({ on401: "throw" }), retry: false, gcTime: Infinity },
    mutations: { retry: false },
  } });
});
afterEach(() => {
  cleanup();
  client.clear();
  globalThis.fetch = nativeFetch;
  globalThis.setInterval = nativeInterval;
});
after(async () => {
  await rm(directory, { recursive: true, force: true });
  dom.window.close();
});

function Probe() {
  theme = ui.useEnhancedTheme();
  legacy = ui.useTheme();
  return h("output", { "data-testid": "theme" }, theme.currentTheme);
}
function providers(children: React.ReactNode) {
  return h(QueryClientProvider, { client },
    h(ui.ThemeProvider, null, h(ui.EnhancedThemeProvider, null, children)));
}
const mountReader = () => render(providers(h(ui.Route, { path: "/books/:bookId/read", component: ui.Reader })));
const writes = () => calls.filter(call => call.method === "POST");

test("empty reader has an intentional state, no impossible numbers and no reading side effects", async () => {
  const view = mountReader();
  await screen.findByRole("heading", { name: "No chapters yet" });
  assert.doesNotMatch(document.body.textContent || "", /Chapter 1 of 0|Infinity|NaN/);
  assert.equal(screen.queryByRole("button", { name: /Next Chapter|Previous Chapter/ }), null);
  assert.equal(screen.queryByRole("button", { name: /Bookmark/ }), null);
  assert.equal(timers.length, 0, "empty books must not schedule progress writes");
  assert.equal(calls.some(call => call.url.startsWith("/api/annotations/public")), false);
  fireEvent.click(screen.getByRole("button", { name: "Back to Library" }));
  await waitFor(() => assert.equal(window.location.pathname, "/books"));
  view.unmount();
  assert.deepEqual(writes(), [], "neither start, end, progress nor bookmark requests");
});

test("reader clamps corrupt saved chapters and word counts, saves finite progress, and closes its session", async () => {
  chapters = [
    { id: 11, title: "Low Tide", content: "A quiet morning.", wordCount: "375" },
    { id: 12, title: "High Tide", content: "The harbour awoke.", wordCount: "NaN" },
  ];
  progress = { currentChapter: 98, currentPage: "Infinity" };
  const view = mountReader();
  await screen.findByRole("heading", { name: "High Tide" });
  assert.match(document.body.textContent || "", /Chapter 2 of 2/);
  assert.doesNotMatch(document.body.textContent || "", /Infinity|NaN/);
  await act(async () => { for (const tick of timers.slice(-1)) tick(); });
  await waitFor(() => assert.ok(writes().some(call => call.url === "/api/reading-progress")));
  const saved = writes().find(call => call.url === "/api/reading-progress")!.body;
  assert.equal(saved.currentChapter, 2);
  assert.equal(saved.totalChapters, 2);
  assert.equal(saved.progressPercentage, 100);
  assert.equal(writes().filter(call => call.url === "/api/reading-sessions").length, 1);
  view.unmount();
  await waitFor(() => assert.ok(writes().some(call => call.url === "/api/reading-sessions/end")));
  const ended = writes().find(call => call.url === "/api/reading-sessions/end")!.body;
  assert.equal(ended.wordsRead, 375);
  assert.equal(ended.pagesRead, 1);
  assert.ok(Number.isFinite(ended.duration));
});

test("numeric reader helpers reject non-finite, negative and malformed persisted values", () => {
  for (const invalid of [NaN, Infinity, -Infinity, -8, "NaN", "Infinity", undefined, null, {}]) {
    assert.equal(ui.nonNegativeFinite(invalid), 0);
    assert.deepEqual(ui.getReaderState([], invalid), {
      chapterCount: 0, currentChapter: 0, hasChapters: false, progressPercentage: 0, wordsRead: 0,
    });
  }
});

test("every selected theme, including Dark Premium, survives StrictMode reload and a fresh provider session", async () => {
  for (const selected of [...ui.THEME_CLASSES, "system"]) {
    localStorage.setItem("theme", selected === "dark" ? "light" : "dark");
    const first = render(providers(h(React.StrictMode, null, h(Probe))));
    await act(async () => theme.updateSettings({ baseTheme: selected, timeAdaptive: "manual" }));
    assert.equal(JSON.parse(localStorage.getItem("enhanced-theme-settings")!).baseTheme, selected);
    first.unmount();
    for (let visit = 0; visit < 2; visit++) {
      window.sessionStorage.clear();
      const next = render(providers(h(React.StrictMode, null, h(Probe))));
      assert.equal(theme.settings.baseTheme, selected);
      const effective = selected === "system" ? "light" : selected;
      assert.equal(screen.getByTestId("theme").textContent, effective);
      assert.deepEqual(ui.THEME_CLASSES.filter((name: string) => document.documentElement.classList.contains(name)), [effective]);
      assert.equal(JSON.parse(localStorage.getItem("enhanced-theme-settings")!).baseTheme, selected);
      next.unmount();
    }
  }
});

test("theme tiles commit the clicked choice rather than only previewing the previous settings", async () => {
  render(providers(h(React.Fragment, null, h(Probe), h(ui.ThemeCustomizationPanel))));
  const label = screen.getByText("Dark Premium", { selector: "p" });
  fireEvent.click(label.parentElement!.parentElement!.querySelector(".cursor-pointer")!);
  await waitFor(() => assert.equal(theme.settings.baseTheme, "dark"));
  assert.equal(theme.currentTheme, "dark");
  assert.equal(JSON.parse(localStorage.getItem("enhanced-theme-settings")!).baseTheme, "dark");
  fireEvent.click(screen.getByRole("button", { name: "Apply Changes" }));
  await waitFor(() => assert.ok(writes().some(call => call.url === "/api/user/theme-preferences")));
  assert.equal(writes().find(call => call.url === "/api/user/theme-preferences")!.body.themeSettings.baseTheme, "dark");
});

test("legacy toggles share the active provider; system changes refresh classes AND CSS variables", async () => {
  localStorage.setItem("theme", "dark");
  render(providers(h(Probe)));
  assert.equal(theme.settings.baseTheme, "dark", "migrate the legacy choice only when enhanced settings are absent");
  await act(async () => {
    theme.previewTheme("rose");
  });
  await act(async () => legacy.setTheme("light"));
  assert.equal(theme.currentTheme, "light");
  assert.equal(JSON.parse(localStorage.getItem("enhanced-theme-settings")!).baseTheme, "light");
  await act(async () => legacy.setTheme("system"));
  const lightCard = document.documentElement.style.getPropertyValue("--card");
  await act(async () => {
    systemDark = true;
    for (const listener of mediaListeners) listener();
  });
  assert.equal(theme.currentTheme, "dark");
  assert.ok(document.documentElement.classList.contains("dark"));
  assert.notEqual(document.documentElement.style.getPropertyValue("--card"), lightCard);
  assert.equal(legacy.actualTheme, "dark");
});

test("malformed and obsolete stored settings safely fall back without making an unknown theme class", () => {
  for (const stored of ["{broken", "null", '{"baseTheme":"obsolete","fontSize":"huge"}']) {
    localStorage.setItem("enhanced-theme-settings", stored);
    assert.deepEqual(ui.loadThemeSettings(), ui.DEFAULT_THEME_SETTINGS);
  }
});

test("home never exposes old non-finite progress values", async () => {
  render(providers(h(ui.Home)));
  await screen.findByText("The Paper Harbour");
  assert.ok(screen.getByText("No chapters yet"));
  assert.ok(screen.getByText("0% complete"));
  assert.doesNotMatch(document.body.textContent || "", /Chapter 1 of 0|Infinity|NaN/);
});

test("computed home cards, Quick Quote and both welcome banners meet WCAG AA in every theme and button state", async (t) => {
  // A real CSS engine is necessary: JSDOM cannot resolve hsl(var(--token)).
  // Use an installed browser only; never download one during regression tests.
  const { default: puppeteer } = await import("puppeteer");
  const candidates = [process.env.CHROME_BIN, process.env.PUPPETEER_EXECUTABLE_PATH];
  try {
    for (const directory of await readdir("/nix/store")) {
      if (directory.includes("chromium")) candidates.push(`/nix/store/${directory}/chrome-linux/chrome`);
    }
  } catch {}
  candidates.push(puppeteer.executablePath());
  let executablePath: string | undefined;
  for (const candidate of candidates) {
    if (!candidate) continue;
    try { await access(candidate); executablePath = candidate; break; } catch {}
  }
  if (!executablePath) { t.skip("Computed-color check requires installed Chromium (CHROME_BIN)"); return; }
  const { default: postcss } = await import("postcss");
  const { default: tailwind } = await import("tailwindcss");
  const css = (await postcss([tailwind(path.join(root, "tailwind.config.ts"))]).process(
    await readFile(path.join(root, "client/src/index.css"), "utf8"),
    { from: path.join(root, "client/src/index.css") },
  )).css + await readFile(path.join(root, "client/src/components/home-card-polish.css"), "utf8");
  const signedIn = render(providers(h(React.Fragment, null, h(Probe), h(ui.Home))));
  await screen.findByText("Active Clubs");
  await screen.findByText("literary fiction");
  await screen.findByRole("button", { name: "Quick Connect" });
  const snapshots = [{ name: "signed-in", html: document.body.innerHTML }];
  signedIn.unmount();
  (globalThis as any).__polishSignedOut = true;
  render(providers(h(React.Fragment, null, h(Probe), h(ui.Home))));
  await screen.findByRole("heading", { name: "Welcome to BookBridge" });
  snapshots.push({ name: "signed-out", html: document.body.innerHTML });
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-setuid-sandbox"] });
  try {
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on("request", request => request.abort());
    const minima: Record<string, { ratio: number; theme: string; state: string; text: string }> = {};
    for (const selected of ui.THEME_CLASSES) {
      await act(async () => theme.updateSettings({ baseTheme: selected, timeAdaptive: "manual" }));
      const rootStyle = document.documentElement.getAttribute("style")!;
      for (const snapshot of snapshots) {
      await page.setContent(`<html class="${selected}" style="${rootStyle}"><head><style>${css}</style></head><body>${snapshot.html}</body></html>`);
      // tsx preserves function names using this helper when serializing callbacks.
      await page.evaluate("globalThis.__name = (fn) => fn");
      const targets = await page.$$(".home-quick-quote .glass-button, .home-welcome .glass-button");
      // Test every individual action in its resting and actual CSS :hover state.
      for (let state = -1; state < targets.length; state++) {
      if (state >= 0) await targets[state].hover();
      else await page.mouse.move(0, 0);
      // Let the production 300ms glass transition reach its actual endpoint.
      await page.waitForTimeout(350);
      const audit = await page.evaluate(() => {
        function rgb(value: string) { return (value.match(/[\d.]+/g) || []).map(Number).slice(0, 3); }
        function luminance(color: number[]) {
          return color.map(n => { const s = n / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; })
            .reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0);
        }
        function backgrounds(element: Element | null): number[][] {
          if (!element) return [[255, 255, 255]];
          const computed = getComputedStyle(element);
          const gradient = computed.backgroundImage.match(/rgba?\([^)]+\)/g);
          if (gradient?.length) {
            const stops = gradient.map(rgb);
            const samples: number[][] = [];
            for (let i = 0; i < stops.length - 1; i++) {
              for (let step = 0; step <= 10; step++) {
                samples.push(stops[i].map((channel, j) => channel + (stops[i + 1][j] - channel) * step / 10));
              }
            }
            return samples;
          }
          if (computed.backgroundColor !== "rgba(0, 0, 0, 0)" && computed.backgroundColor !== "transparent")
            return [rgb(computed.backgroundColor)];
          return backgrounds(element.parentElement);
        }
        const failures: string[] = [];
        const measurements: Array<{ area: string; text: string; ratio: number }> = [];
        for (const element of document.querySelectorAll(".home-workspace .bg-card *, .book-clubs-summary *, .home-quick-quote *, .home-welcome *")) {
          const directText = Array.from(element.childNodes).some(node => node.nodeType === 3 && node.textContent?.trim());
          const iconShape = element.matches("button svg *, .home-welcome a.glass-button svg *");
          if (!directText && !iconShape) continue;
          const computed = getComputedStyle(element);
          if (computed.display === "none" || !element.getClientRects().length) continue;
          const foreground = luminance(rgb(computed.color));
          const ratio = Math.min(...backgrounds(element).map(surface => {
            const background = luminance(surface);
            return (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05);
          }));
          const area = element.closest(".home-quick-quote") ? "quick-quote" : element.closest(".home-welcome") ? "welcome" : "cards";
          measurements.push({ area, text: element.textContent?.trim() || element.tagName, ratio });
          if (element.textContent?.trim() === "Quick Connect")
            measurements.push({ area: "quick-connect", text: "Quick Connect", ratio });
          if (!Number.isFinite(ratio) || ratio < 4.5 || Number(computed.opacity) < 1)
            failures.push(`${element.textContent?.trim() || element.tagName}: ${ratio.toFixed(2)} (${computed.color})`);
        }
        return { failures, measurements };
      });
      assert.deepEqual(audit.failures, [], `${selected} ${snapshot.name} state ${state}: text / painted icons must reach 4.5:1`);
      for (const measurement of audit.measurements) {
        if (!minima[measurement.area] || minima[measurement.area].ratio > measurement.ratio) {
          minima[measurement.area] = {
            ratio: measurement.ratio, text: measurement.text, theme: selected,
            state: `${snapshot.name} ${state < 0 ? "rest" : `hover-${state}`}`,
          };
        }
      }
      }
      }
    }
    for (const [area, minimum] of Object.entries(minima))
      t.diagnostic(`${area} minimum ${minimum.ratio.toFixed(6)}:1 — ${minimum.theme}, ${minimum.state}, ${minimum.text}`);
  } finally { await browser.close(); }
});
