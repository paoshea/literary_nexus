import { isHostedAppHostname } from "@shared/app-hosts";

/**
 * Extra first-party hostnames supplied at build time, comma-separated
 * (e.g. VITE_APP_HOSTS="staging.example.com"). Optional — the canonical
 * custom domain and Replit domains are already listed in shared/app-hosts.
 */
function extraHostsFromEnv(): string[] {
  const raw = (import.meta.env.VITE_APP_HOSTS as string | undefined) ?? "";
  return raw
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);
}

/** True when the app is served from one of BookBridge's hosted deployments. */
export function isHostedDeployment(hostname: string = window.location.hostname): boolean {
  return isHostedAppHostname(hostname, extraHostsFromEnv());
}

/**
 * "External browser" = not one of our hosted deployments (e.g. localhost or
 * an unknown mirror). Several components use more conservative auth
 * caching / refetching there. This replaces ad-hoc checks for "replit" in
 * the hostname so the custom domain behaves exactly like *.replit.app.
 */
export function isExternalBrowser(hostname: string = window.location.hostname): boolean {
  return !isHostedDeployment(hostname);
}
