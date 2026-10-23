/**
 * Single source of truth for BookBridge's public base URL and trusted hosts.
 *
 * - `getAppBaseUrl()` returns the canonical absolute origin used in emails,
 *   notifications, tracking pixels and persistent share links.
 * - `getRequestBaseUrl(req)` returns the origin the user is currently on,
 *   but only when that host is trusted; otherwise the canonical URL. Use it
 *   for redirects that must land on the same host as the session cookie
 *   (e.g. Stripe billing-portal return URLs).
 * - `getTrustedOrigins()` feeds the credentialed CORS allowlist.
 *
 * Resolution order for the canonical URL:
 *   1. APP_URL (preferred)
 *   2. BASE_URL, FRONTEND_URL (legacy aliases, still honoured)
 *   3. Production: first entry of REPLIT_DOMAINS (https)
 *      Development: REPLIT_DEV_DOMAIN (https), else http://localhost:<PORT>
 *
 * A configured value that is malformed, not absolute, carries a path/query,
 * or (in production) is not HTTPS is rejected with a warning and the next
 * source is tried, so a typo can never put relative or insecure links into
 * production email.
 */
import type { Request } from "express";
import {
  CONFIGURED_APP_HOSTS,
  isReplitHostname,
  normalizeHostname,
} from "../../shared/app-hosts";

type Env = Record<string, string | undefined>;

const URL_ENV_KEYS = ["APP_URL", "BASE_URL", "FRONTEND_URL"] as const;

export class AppUrlConfigError extends Error {}

function isProduction(env: Env): boolean {
  return env.NODE_ENV === "production";
}

function isLocalHostname(hostname: string): boolean {
  const h = normalizeHostname(hostname);
  return h === "localhost" || h === "127.0.0.1" || h === "[::1]";
}

function splitList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Validate a candidate base URL and return its normalized origin
 * (scheme://host[:port], no trailing slash). Throws AppUrlConfigError.
 */
export function normalizeBaseUrl(raw: string, env: Env = process.env): string {
  const value = raw.trim();
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new AppUrlConfigError(`"${value}" is not an absolute URL`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new AppUrlConfigError(`"${value}" must use http or https`);
  }
  if (url.username || url.password) {
    throw new AppUrlConfigError(`"${value}" must not contain credentials`);
  }
  if ((url.pathname && url.pathname !== "/") || url.search || url.hash) {
    throw new AppUrlConfigError(`"${value}" must be an origin only (no path, query or fragment)`);
  }
  if (url.protocol === "http:") {
    const allowHttp = !isProduction(env) && isLocalHostname(url.hostname);
    if (!allowHttp) {
      throw new AppUrlConfigError(`"${value}" must use https`);
    }
  }
  return url.origin;
}

const warned = new Set<string>();
function warnOnce(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[app-url] ${message}`);
}

/** Resolve the canonical base URL from an env snapshot (pure; testable). */
export function resolveAppBaseUrl(env: Env = process.env): string {
  for (const key of URL_ENV_KEYS) {
    const raw = env[key];
    if (!raw || !raw.trim()) continue;
    try {
      return normalizeBaseUrl(raw, env);
    } catch (e) {
      warnOnce(`Ignoring invalid ${key}: ${(e as Error).message}`);
    }
  }

  if (isProduction(env)) {
    const first = splitList(env.REPLIT_DOMAINS)[0];
    if (first) {
      try {
        return normalizeBaseUrl(`https://${first}`, env);
      } catch {
        /* fall through */
      }
    }
    throw new AppUrlConfigError(
      "No valid public base URL: set APP_URL (https) or REPLIT_DOMAINS in production",
    );
  }

  if (env.REPLIT_DEV_DOMAIN) {
    try {
      return normalizeBaseUrl(`https://${env.REPLIT_DEV_DOMAIN}`, env);
    } catch {
      /* fall through */
    }
  }
  return `http://localhost:${env.PORT || "5000"}`;
}

/** Canonical absolute origin, e.g. "https://bookbridge.milagro-nexus.com". */
export function getAppBaseUrl(): string {
  return resolveAppBaseUrl(process.env);
}

/** Build an absolute URL on the canonical origin. `path` must start with "/". */
export function buildAppUrl(path: string = "/", base: string = getAppBaseUrl()): string {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new AppUrlConfigError(`App path must be a same-origin absolute path: "${path}"`);
  }
  return `${base}${path === "/" ? "" : path}`;
}

/** Hostnames this server will treat as its own (lowercase, no port). */
export function resolveTrustedHosts(env: Env = process.env): Set<string> {
  const hosts = new Set<string>();
  const add = (h: string | undefined) => {
    if (h) hosts.add(normalizeHostname(h));
  };

  try {
    add(new URL(resolveAppBaseUrl(env)).hostname);
  } catch {
    /* no canonical URL resolvable; other sources still apply */
  }
  for (const key of URL_ENV_KEYS) {
    const raw = env[key];
    if (!raw) continue;
    try {
      add(new URL(normalizeBaseUrl(raw, env)).hostname);
    } catch {
      /* invalid values are never trusted */
    }
  }
  splitList(env.REPLIT_DOMAINS).forEach(add);
  add(env.REPLIT_DEV_DOMAIN);
  CONFIGURED_APP_HOSTS.forEach(add);
  for (const origin of splitList(env.CORS_ALLOWED_ORIGINS)) {
    try {
      add(new URL(origin).hostname);
    } catch {
      /* ignore malformed entries */
    }
  }
  if (!isProduction(env)) {
    add("localhost");
    add("127.0.0.1");
  }
  return hosts;
}

export function isTrustedHost(hostname: string | undefined, env: Env = process.env): boolean {
  if (!hostname) return false;
  return resolveTrustedHosts(env).has(normalizeHostname(hostname));
}

/**
 * Exact origins allowed to make credentialed cross-origin requests.
 * Production origins are HTTPS-only; development additionally allows
 * http://localhost and http://127.0.0.1 on any port.
 */
export function isTrustedOrigin(origin: string | undefined, env: Env = process.env): boolean {
  if (!origin || origin === "null") return false;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.origin !== origin) return false; // reject paths, credentials, odd forms

  if (url.protocol === "http:") {
    return !isProduction(env) && isLocalHostname(url.hostname);
  }
  if (url.protocol !== "https:") return false;

  const explicit = splitList(env.CORS_ALLOWED_ORIGINS);
  if (explicit.includes(origin)) return true;

  const host = normalizeHostname(url.hostname);
  if (resolveTrustedHosts(env).has(host)) return true;
  // Replit dev previews rotate subdomains; trust them outside production only.
  return !isProduction(env) && isReplitHostname(host);
}

/**
 * Origin of the current request if its host is trusted, otherwise the
 * canonical origin. Relies on `app.set("trust proxy", 1)` so that
 * req.protocol / req.hostname reflect the public URL behind Replit's proxy.
 */
export function getRequestBaseUrl(req: Pick<Request, "protocol" | "hostname" | "get">, env: Env = process.env): string {
  const canonical = resolveAppBaseUrl(env);
  const hostname = req.hostname;
  if (!hostname || !isTrustedHost(hostname, env)) return canonical;

  if (isProduction(env)) {
    // Public traffic is always HTTPS on the default port behind Replit's proxy.
    try {
      return normalizeBaseUrl(`https://${normalizeHostname(hostname)}`, env);
    } catch {
      return canonical;
    }
  }

  const protocol = req.protocol === "http" ? "http" : "https";
  const hostHeader = req.get("host") ?? hostname;
  try {
    const candidate = new URL(`${protocol}://${hostHeader}`);
    if (normalizeHostname(candidate.hostname) !== normalizeHostname(hostname)) return canonical;
    return normalizeBaseUrl(candidate.origin, env);
  } catch {
    return canonical;
  }
}
