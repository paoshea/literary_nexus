import { useEffect } from "react";

const guards = new Set<symbol>();
const message = "Discard your unsaved Book Instructions and leave this page?";
let removeListeners: (() => void) | undefined;

/** Block router/programmatic navigation before it can unmount an unsaved editor. */
function installNavigationGuard() {
  const originalPush = window.history.pushState;
  const originalReplace = window.history.replaceState;
  let lastUrl = window.location.href;
  let lastState = window.history.state;
  const wrap = (original: History["pushState"]): History["pushState"] =>
    function (state, unused, url) {
      const nextUrl = url == null ? lastUrl : new URL(String(url), lastUrl).href;
      if (nextUrl !== lastUrl && guards.size && !window.confirm(message)) return;
      original.call(window.history, state, unused, url);
      lastUrl = window.location.href;
      lastState = window.history.state;
    };
  const push = wrap(originalPush);
  const replace = wrap(originalReplace);
  window.history.pushState = push;
  window.history.replaceState = replace;
  const pop = (event: PopStateEvent) => {
    if (window.location.href !== lastUrl && guards.size && !window.confirm(message)) {
      // Restore synchronously, before the router sees the rejected destination.
      originalPush.call(window.history, lastState, "", lastUrl);
      event.stopImmediatePropagation();
      return;
    }
    lastUrl = window.location.href;
    lastState = window.history.state;
  };
  const unload = (event: BeforeUnloadEvent) => {
    if (guards.size) { event.preventDefault(); event.returnValue = ""; }
  };
  window.addEventListener("popstate", pop, true);
  window.addEventListener("beforeunload", unload);
  return () => {
    if (window.history.pushState === push) window.history.pushState = originalPush;
    if (window.history.replaceState === replace) window.history.replaceState = originalReplace;
    window.removeEventListener("popstate", pop, true);
    window.removeEventListener("beforeunload", unload);
  };
}

export function useBookInstructionNavigation(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const token = Symbol();
    guards.add(token);
    if (!removeListeners) removeListeners = installNavigationGuard();
    return () => {
      guards.delete(token);
      if (!guards.size) { removeListeners?.(); removeListeners = undefined; }
    };
  }, [dirty]);
}
