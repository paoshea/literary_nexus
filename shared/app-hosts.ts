/**
 * Hostnames BookBridge is intended to be served from, shared by the server
 * (CORS allowlist, trusted-host checks) and the client (hosted-deployment
 * detection).
 *
 * Listing a host here only marks it as trusted. It does NOT make it the
 * canonical URL used in emails — that is controlled by the server-side
 * APP_URL environment variable, so links never point at a domain whose DNS
 * is not live yet.
 */
export const CONFIGURED_APP_HOSTS: readonly string[] = [
  "bookbridge.milagro-nexus.com",
];

/**
 * Replit-managed hostname suffixes (published `.replit.app` deployments and
 * `.replit.dev` workspace previews). Requests from these are first-party.
 */
export const REPLIT_HOST_SUFFIXES: readonly string[] = [
  "replit.app",
  "replit.dev",
  "replit.io",
];

/** Normalize a hostname: lowercase, no port, no trailing dot. */
export function normalizeHostname(host: string): string {
  let h = host.trim().toLowerCase();
  // Strip port (IPv6 literals keep their brackets).
  if (h.startsWith("[")) {
    const end = h.indexOf("]");
    h = end >= 0 ? h.slice(0, end + 1) : h;
  } else {
    const colon = h.lastIndexOf(":");
    if (colon >= 0) h = h.slice(0, colon);
  }
  return h.replace(/\.$/, "");
}

/** True when `hostname` equals `domain` or is a subdomain of it. */
export function hostMatchesDomain(hostname: string, domain: string): boolean {
  const h = normalizeHostname(hostname);
  const d = normalizeHostname(domain);
  if (!h || !d) return false;
  return h === d || h.endsWith(`.${d}`);
}

export function isReplitHostname(hostname: string): boolean {
  return REPLIT_HOST_SUFFIXES.some((suffix) => hostMatchesDomain(hostname, suffix));
}

/**
 * True when `hostname` is one of BookBridge's hosted deployments — a Replit
 * domain, a configured custom domain, or an extra host supplied at runtime.
 * Localhost and unknown hosts return false.
 */
export function isHostedAppHostname(
  hostname: string,
  extraHosts: readonly string[] = [],
): boolean {
  if (isReplitHostname(hostname)) return true;
  const h = normalizeHostname(hostname);
  return [...CONFIGURED_APP_HOSTS, ...extraHosts].some(
    (host) => normalizeHostname(host) === h,
  );
}
