import type { RequestHandler } from "express";
import { isTrustedOrigin } from "../config/app-url";

/**
 * Credentialed CORS with an explicit allowlist.
 *
 * Previously every request Origin was reflected together with
 * `Access-Control-Allow-Credentials: true`, which lets any website make
 * credentialed API calls in browsers that send the session cookie.
 *
 * Now CORS headers are only emitted for trusted origins (see
 * `isTrustedOrigin`). Requests without an Origin header (same-origin
 * navigation, OAuth redirects, Stripe webhooks, server-to-server, native
 * mobile clients) are unaffected, and untrusted-origin requests are not
 * rejected server-side — the browser simply withholds the response from the
 * calling page, which is the standard CORS contract.
 */
export function corsAllowlist(env: Record<string, string | undefined> = process.env): RequestHandler {
  return (req, res, next) => {
    const origin = req.headers.origin;
    res.vary("Origin");

    if (typeof origin === "string" && isTrustedOrigin(origin, env)) {
      res.header("Access-Control-Allow-Origin", origin);
      res.header("Access-Control-Allow-Credentials", "true");
      res.header("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS,PATCH");
      res.header(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, Content-Length, X-Requested-With, Cookie, Set-Cookie, X-CSRF-Token",
      );
      res.header("Access-Control-Expose-Headers", "Set-Cookie");
    }

    if (req.method === "OPTIONS") {
      res.sendStatus(200);
    } else {
      next();
    }
  };
}
