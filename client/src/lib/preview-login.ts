/** Called synchronously by a click, so popup blockers can recognize the user gesture. */
export function openSignIn(path = "/api/login", target: Window = window) {
  if (target.self !== target.top) {
    const tab = target.open(path, "_blank");
    if (tab) {
      tab.opener = null;
    } else {
      // Sandboxed Preview may forbid top navigation; leave a clear error instead of navigating its frame.
      try { target.top!.location.href = new URL(path, target.location.href).href; }
      catch { target.alert("Please open this app in a new tab to sign in."); }
    }
  } else {
    target.location.href = path;
  }
}

export function installPreviewSignIn(target: Window = window) {
  const listener = (event: MouseEvent) => {
    if (target.self === target.top) return;
    const element = event.target as Element | null;
    const link = element?.closest("a[href]") as HTMLAnchorElement | null;
    if (!link) return;
    const url = new URL(link.href, target.location.href);
    if (url.origin !== target.location.origin ||
        !["/login", "/auth/login", "/api/login"].includes(url.pathname)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openSignIn(url.pathname + url.search, target);
  };
  target.document.addEventListener("click", listener, true);
  return () => target.document.removeEventListener("click", listener, true);
}
