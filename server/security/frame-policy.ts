import type { Response } from "express";

/** Production remains DENY. Allow only Replit's workspace and same-origin frames in development. */
export function applyFramePolicy(res: Response, env = process.env) {
  if (env.NODE_ENV === "development") {
    res.removeHeader("X-Frame-Options");
    res.setHeader("Content-Security-Policy", "frame-ancestors 'self' https://replit.com https://*.replit.com");
  } else {
    res.setHeader("X-Frame-Options", "DENY");
  }
}

export function authenticationHosts(env = process.env): string[] {
  if (env.NODE_ENV === "development") {
    const host = env.REPLIT_DEV_DOMAIN?.trim().toLowerCase();
    // Fail closed: never fall back to a production domain for development OAuth.
    if (!host || !/^[a-z0-9.-]+\.replit\.dev$/.test(host)) {
      throw new Error("Development authentication requires REPLIT_DEV_DOMAIN");
    }
    return [host];
  }
  return (env.REPLIT_DOMAINS || "").split(",").map(host => host.trim().toLowerCase()).filter(Boolean);
}
