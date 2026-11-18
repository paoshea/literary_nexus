/** Presentation policy only. Server authorization remains authoritative. */
export type FeatureUser = { platformRole?: string | null } | null | undefined;
export const MARKETPLACE_PURCHASING_ENABLED = false;
// Only audited, session-scoped metrics belong in a normal user's Analytics menu.
export const PERSONAL_ANALYTICS_PATHS = ["/reading-stats"];
export function canShowAnalytics(user: FeatureUser, path: string) {
  return isPlatformOwner(user) || PERSONAL_ANALYTICS_PATHS.includes(path);
}

export function isPlatformOwner(user: FeatureUser): boolean {
  return user?.platformRole === "platform_owner";
}

export function comingSoonFeature(path: string): string | null {
  const pathname = path.split(/[?#]/)[0];
  if (pathname === "/learning-center") return "Learning Center";
  if (/^\/(?:book-collaborate|chapter-collaborate)(?:\/|$)/.test(pathname)) return "Chapter invitations and assignments";
  if (pathname === "/real-time-collaboration" || pathname.startsWith("/real-time-collaboration/")) return "Live document editing";
  if (pathname === "/voice-ai") return "Server voice and audiobooks";
  if (["/predictive-analytics", "/enhanced-predictive-analytics", "/prediction-reports"].includes(pathname)) return "Predictive analytics — paused pending real-data validation";
  return null;
}

export function isOwnerFeature(path: string): boolean {
  if (["/real-time-analytics", "/predictive-analytics", "/prediction-reports", "/collaboration-analytics"].includes(path.split(/[?#]/)[0])) return true;
  if (["/enterprise-analytics", "/organization-dashboard"].includes(path.split(/[?#]/)[0])) return true;
  return path === "/nexus-one/select-traits" || /^\/(?:vip-lounge|admin|platform-admin|platform-owner|platform-settings|user-management|author-management|database-monitoring|content-management|email-broadcast|email-templates|tier-debug|debug|ai-testing-zone|api-key-testing|enhanced-predictive-analytics)(?:\/|$|-)/.test(path.split(/[?#]/)[0]);
}

export function canShowFeature(user: FeatureUser, path: string): boolean {
  if (isOwnerFeature(path) || ["/analytics-dashboard", "/analytics", "/sales-analytics", "/revenue-analytics"].includes(path)) return isPlatformOwner(user);
  // Server audio tools are paused. Browser Read narration stays available in the reader.
  return path !== "/voice-ai";
}

export function featureLabel(path: string, label: string): string {
  return comingSoonFeature(path) ? `${label} — Coming soon` : label;
}
