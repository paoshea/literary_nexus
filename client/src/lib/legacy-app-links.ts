/** Compatibility for renamed pages. Redirects still pass through the destination's access guards. */
export const LEGACY_APP_LINKS: Record<string, string> = {
  "/auth-login": "/login",
  "/signup": "/auth/register",
  "/register": "/auth/register",
  "/book-generation": "/ai-book-generation",
  "/ai-writing": "/ai-assistant",
  "/self-publishing": "/self-publishing-workflow",
  "/subscription-comparison": "/pricing",
  "/pricing-details": "/pricing",
  "/author-analytics": "/writing-analytics",
  "/reading-analytics": "/reader-analytics",
  "/chapter-collaboration": "/chapter-collaborate",
  "/library": "/books",
  "/enhanced-features-demo": "/demo-onboarding",
};

export function legacyAppDestination(path: string): string | null {
  if (Object.hasOwn(LEGACY_APP_LINKS, path)) return LEGACY_APP_LINKS[path];
  let match = /^\/book\/(\d+)$/.exec(path);
  if (match) return `/book-reader/${match[1]}`;
  match = /^\/book-collaboration\/(\d+)$/.exec(path);
  if (match) return `/book-collaborate/${match[1]}`;
  match = /^\/books\/(\d+)\/chapters$/.exec(path);
  if (match) return `/book-editor/${match[1]}`;
  // There is a shared forum, not a separate book-specific community page.
  if (/^\/community\/\d+$/.test(path)) return "/community-forum";
  return null;
}
