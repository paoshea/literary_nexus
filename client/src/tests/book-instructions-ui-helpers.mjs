import { JSDOM } from "jsdom";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

export const root = fileURLToPath(new URL("../../../", import.meta.url));

export function installDom() {
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/ai-assistant" });
  for (const key of ["window", "document", "navigator", "history", "location", "HTMLElement", "HTMLInputElement",
    "Node", "Event", "MouseEvent", "PopStateEvent", "BeforeUnloadEvent", "MutationObserver", "getComputedStyle"]) {
    if (key in dom.window) Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: dom.window[key] });
  }
  globalThis.addEventListener = dom.window.addEventListener.bind(dom.window);
  globalThis.removeEventListener = dom.window.removeEventListener.bind(dom.window);
  globalThis.dispatchEvent = dom.window.dispatchEvent.bind(dom.window);
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  return dom;
}

export async function bundleUi() {
  // Bundle aliases and local TSX; external packages ensure a single React instance.
  const directory = await mkdtemp(path.join(root, "node_modules/.book-instructions-ui-"));
  const outfile = path.join(directory, "entry.mjs");
  await build({
    entryPoints: [path.join(root, "client/src/tests/book-instructions-ui-entry.ts")],
    outfile, bundle: true, platform: "node", format: "esm", packages: "external",
    jsx: "automatic", tsconfig: path.join(root, "client/tsconfig.json"),
    alias: { "@": path.join(root, "client/src"), "@shared": path.join(root, "shared") },
  });
  return { ui: await import(pathToFileURL(outfile).href), dispose: () => rm(directory, { recursive: true, force: true }) };
}
