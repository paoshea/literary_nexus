import assert from "node:assert/strict";
import test, { after, afterEach, beforeEach } from "node:test";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { build } from "esbuild";
import { installDom, root } from "./book-instructions-ui-helpers.mjs";

const dom = installDom();
const React = await import("react");
const { render, screen, fireEvent, waitFor, cleanup, act } = await import("@testing-library/react");
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const directory = await mkdtemp(path.join(root, "client/src/tests/.header-ui-"));
const outfile = path.join(directory, "entry.mjs");
await build({
  stdin: {
    contents: 'export { UltraDeploymentSafeHeader as Header } from "./client/src/components/ultra-deployment-safe-header"; export { getQueryFn } from "./client/src/lib/queryClient";',
    resolveDir: root,
    loader: "ts",
  },
  outfile, bundle: true, platform: "node", format: "esm", packages: "external",
  jsx: "automatic", tsconfig: path.join(root, "client/tsconfig.json"),
  loader: { ".css": "empty" },
  alias: { "@": path.join(root, "client/src"), "@shared": path.join(root, "shared") },
  plugins: [{
    name: "header-context-fixtures",
    setup(builder) {
      builder.onLoad({ filter: /\/hooks\/useAuth\.ts$/ }, () => ({
        contents: "export function useAuth() { return { user: globalThis.__headerUser }; }",
      }));
      builder.onLoad({ filter: /\/hooks\/usePublisherAccess\.ts$/ }, () => ({
        contents: "export function usePublisherAccess() { return false; }",
      }));
      builder.onLoad({ filter: /\/components\/enhanced-theme-provider\.tsx$/ }, () => ({
        contents: 'export function useEnhancedTheme() { return { settings: { baseTheme: "light" }, updateSettings() {} }; }',
      }));
    },
  }],
});
const { Header, getQueryFn } = await import(pathToFileURL(outfile).href);
const h = React.createElement;
const originalFetch = globalThis.fetch;
let client: InstanceType<typeof QueryClient>;
let count: number;
let fail: boolean;
let requests: Array<{ url: string; credentials?: RequestCredentials }>;

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  (globalThis as any).__headerUser = { id: "reader-7", subscriptionTier: "reader" };
  count = 4;
  fail = false;
  requests = [];
  client = new QueryClient({ defaultOptions: { queries: {
    queryFn: getQueryFn({ on401: "throw" }), retry: false, gcTime: Infinity,
  } } });
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), credentials: options?.credentials });
    return new Response(JSON.stringify(fail ? { message: "Unavailable" } : { count }),
      { status: fail ? 503 : 200, headers: { "Content-Type": "application/json" } });
  };
});

afterEach(() => {
  cleanup();
  client.clear();
  globalThis.fetch = originalFetch;
  delete (globalThis as any).__headerUser;
});
after(async () => { await rm(directory, { recursive: true, force: true }); dom.window.close(); });
const mount = () => render(h(QueryClientProvider, { client }, h(Header)));

test("signed-in header fetches the real unread-count contract and bell navigates", async () => {
  mount();
  const bell = await screen.findByRole("link", { name: "Notifications, 4 unread" });
  assert.equal(bell.getAttribute("href"), "/notifications");
  assert.equal(bell.querySelector(".header-unread-badge")?.textContent, "4");
  assert.deepEqual(requests, [{ url: "/api/notifications/unread-count", credentials: "include" }]);
  fireEvent.click(bell);
  await waitFor(() => assert.equal(window.location.pathname, "/notifications"));
});

test("badge hides at zero and caps at 9+ while announcing the real count", async () => {
  count = 0;
  mount();
  await waitFor(() => assert.equal(client.getQueryData<any>(["/api/notifications/unread-count"])?.count, 0));
  assert.equal(screen.getByRole("link", { name: "Notifications" }).querySelector(".header-unread-badge"), null);
  for (const value of [1, 9, 10, 37]) {
    count = value;
    await act(async () => { await client.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] }); });
    const bell = await screen.findByRole("link", { name: `Notifications, ${value} unread` });
    assert.equal(bell.querySelector(".header-unread-badge")?.textContent, value > 9 ? "9+" : String(value));
  }
});

test("existing read/delete invalidation immediately refreshes the shared badge", async () => {
  mount();
  await screen.findByRole("link", { name: "Notifications, 4 unread" });
  count = 0;
  await act(async () => { await client.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] }); });
  await screen.findByRole("link", { name: "Notifications" });
  assert.equal(document.querySelector(".header-unread-badge"), null);
});

test("count failures preserve a usable bell without inventing a badge; retry recovers", async () => {
  fail = true;
  mount();
  await waitFor(() => assert.equal(client.getQueryState(["/api/notifications/unread-count"])?.status, "error"));
  const bell = screen.getByRole("link", { name: "Notifications" });
  assert.match(bell.title, /unavailable/);
  assert.equal(bell.querySelector(".header-unread-badge"), null);
  fail = false;
  await act(async () => { await client.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] }); });
  await screen.findByRole("link", { name: "Notifications, 4 unread" });
});

test("account controls stay together on all shared-layout routes, including narrow viewports", async () => {
  const routes = ["/", "/home", "/dashboard", "/author-dashboard", "/writer-dashboard",
    "/book-editor/7", "/writing-goals", "/reader-dashboard", "/book-reader/7",
    "/mobile-reader", "/settings", "/profile", "/theme-settings", "/notifications"];
  for (const width of [360, 390]) {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    for (const route of routes) {
      window.history.replaceState(null, "", route);
      const view = mount();
      const bell = screen.getByRole("link", { name: /^Notifications/ });
      const profile = screen.getByRole("link", { name: "Profile" });
      const signout = screen.getByRole("button", { name: "Sign out" });
      assert.equal(bell.parentElement, profile.parentElement);
      assert.equal(profile.parentElement, signout.parentElement);
      assert.equal(profile.getAttribute("href"), "/profile");
      for (const element of [bell, profile, signout]) {
        assert.ok(element.classList.contains("header-account-action"));
        assert.doesNotMatch(element.className, /(?:^|\s)hidden(?:\s|$)/);
      }
      view.unmount();
    }
  }
});

test("mobile menu retains secondary goals navigation and closes after navigation", async () => {
  mount();
  const menu = screen.getByRole("button", { name: "Open menu" });
  fireEvent.click(menu);
  assert.equal(menu.getAttribute("aria-expanded"), "true");
  fireEvent.click(screen.getByRole("button", { name: "Reading goals & streaks" }));
  await waitFor(() => assert.equal(window.location.pathname, "/reading-stats"));
  assert.equal(screen.queryByRole("button", { name: "Reading goals & streaks" }), null);
});

test("signed-out header neither shows account controls nor fetches unread data", async () => {
  (globalThis as any).__headerUser = null;
  mount();
  assert.equal(screen.queryByRole("link", { name: /^Notifications/ }), null);
  assert.equal(screen.queryByRole("link", { name: "Profile" }), null);
  assert.equal(screen.queryByRole("button", { name: "Sign out" }), null);
  assert.deepEqual(requests, []);
});

test("light, dark and blue-hour keep opaque contrasting 44px account targets", async () => {
  // Reproduce the global descendant override that previously darkened the
  // desktop sign-out label even though its parent button was light text.
  const globalTextStyle = document.createElement("style");
  globalTextStyle.textContent = ":root span, :root svg, :root svg * { color: rgb(2, 8, 23) !important; }";
  document.head.append(globalTextStyle);
  const style = document.createElement("style");
  style.textContent = await readFile(path.join(root, "client/src/components/header-account-actions.css"), "utf8");
  document.head.append(style);
  try {
    mount();
    await screen.findByRole("link", { name: "Notifications, 4 unread" });
    for (const theme of ["light", "dark", "blue-hour"]) {
      document.documentElement.className = theme;
      for (const element of document.querySelectorAll(".header-account-action")) {
        const computed = window.getComputedStyle(element);
        assert.equal(computed.minWidth, "44px", theme);
        assert.equal(computed.minHeight, "44px", theme);
        assert.equal(computed.backgroundColor, "rgb(30, 41, 59)", theme);
        assert.equal(computed.color, "rgb(248, 250, 252)", theme);
      }
      const badge = window.getComputedStyle(document.querySelector(".header-unread-badge")!);
      assert.equal(badge.backgroundColor, "rgb(185, 28, 28)");
      assert.equal(badge.color, "rgb(248, 250, 252)");
      const signout = screen.getByRole("button", { name: "Sign out" });
      const label = signout.querySelector("span")!;
      assert.equal(label.textContent, "SIGN OUT");
      assert.equal(window.getComputedStyle(label).color, "rgb(248, 250, 252)", `${theme} desktop label`);
      assert.equal(window.getComputedStyle(signout.querySelector("svg")!).color, "rgb(248, 250, 252)", `${theme} icon`);
      for (const shape of signout.querySelectorAll("svg *"))
        assert.equal(window.getComputedStyle(shape).color, "rgb(248, 250, 252)", `${theme} rendered icon shape`);
    }
  } finally {
    style.remove();
    globalTextStyle.remove();
    document.documentElement.className = "";
  }
});

test("mobile book format and notifications/home action rows wrap rather than clip", async () => {
  const read = (file: string) => readFile(path.join(root, "client/src/pages", file), "utf8");
  const viewer = await read("book-viewer.tsx");
  // Private HTML and published-only PDF exports now occupy two responsive
  // groups. Each stacks on mobile and wraps on wider viewports.
  assert.equal((viewer.match(/className="flex flex-col sm:flex-row flex-wrap gap-2"/g) || []).length, 2);
  assert.match(viewer, /Private draft HTML/);
  assert.match(viewer, /Published chapters PDF/);
  assert.match(viewer, /Published chapters Astro PDF/);
  const notifications = await read("notifications.tsx");
  assert.match(notifications, /flex flex-wrap items-center justify-between gap-4/);
  assert.match(notifications, /flex flex-wrap items-center gap-2/);
  assert.match(await read("home.tsx"), /flex min-w-0 max-w-full flex-wrap gap-3/);
});

test("reader dashboard bounds only decorative shimmer and reflows heading/tabs", async () => {
  const source = await readFile(path.join(root, "client/src/pages/reader-dashboard.tsx"), "utf8");
  assert.match(source, /flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center/);
  assert.match(source, /font-semibold self-start shrink-0/);
  assert.match(source, /<TabsList className="glass-card grid h-auto w-full grid-cols-2 sm:inline-flex sm:w-auto">/);
  const shimmerCount = (source.match(/className="shimmer-loading/g) || []).length;
  const boundedCount = (source.match(/pointer-events-none absolute inset-0 overflow-hidden rounded-\[inherit\]" aria-hidden="true">/g) || []).length;
  assert.equal(shimmerCount, 5);
  assert.equal(boundedCount, shimmerCount);
  assert.doesNotMatch(source, /overflow-x-hidden/);
});

test("scoped sizing/contrast and actual AppLayout route wiring are preserved", async () => {
  const read = (file: string) => readFile(path.join(root, "client/src", file), "utf8");
  const css = await read("components/header-account-actions.css");
  assert.match(css, /min-width: 44px/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /background: #1e293b;\s+color: #f8fafc/);
  assert.match(css, /background: #b91c1c;\s+color: #f8fafc/);
  assert.match(css, /top: 1px;\s+right: 1px/); // badge stays inside its touch target
  const header = await read("components/ultra-deployment-safe-header.tsx");
  assert.match(header, /truncate text-lg sm:text-xl/);
  assert.match(header, /flex shrink-0 items-center gap-1 sm:gap-2/);
  assert.match(header, /flex h-12 min-w-0 items-center gap-2 px-3/);
  assert.match(header, /w-\[320px\] max-w-full/);
  const app = await read("App.tsx");
  assert.match(app, /<AppLayout>[\s\S]*<Switch>/);
  assert.match(app, /isAuthenticated \? <AppLayout>\{notice\}<\/AppLayout> : notice/);
  assert.match(app, /<AppLayout><FeatureUnavailable title="Owner access only" restricted \/><\/AppLayout>/);
  assert.match(app, /if \(needsOnboarding\)[\s\S]*?<AppLayout>[\s\S]*?EnhancedOnboardingFlow[\s\S]*?<\/AppLayout>/);
  assert.match(await read("components/app-layout.tsx"), /<UltraDeploymentSafeHeader \/>/);
  const mutations = await read("pages/notifications.tsx");
  assert.equal((mutations.match(/invalidateQueries\(\{ queryKey: \["\/api\/notifications\/unread-count"\]/g) || []).length, 3);
});
