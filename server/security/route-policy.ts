import type { RequestHandler, Express } from "express";

// Runtime diagnostics, fixtures and provider probes are never production APIs.
export function isDevelopmentRoute(path: string): boolean {
  return /^\/api\/(?:test|debug|dev|seed)/i.test(path) ||
    /\/(?:test|test-[^/]*|[^/]*-test|seed[^/]*|debug[^/]*|dev)(?:\/|$)/i.test(path) ||
    [
      "/api/email/status", "/api/admin/email-config-status",
      "/api/platform/data-validation", "/api/platform/health-report",
      "/api/ai/schema-verify", "/api/data-consistency", "/api/referrals/health",
      "/api/ai/usage-tracking", "/api/subscription/cleanup-data",
    ].includes(path) || /\/diagnostics?(?:\/|$)/i.test(path);
}

export const removedRoutes = new Set([
  "/api/referrals/convert",
  "/api/admin/init-tier-notification-templates",
  "/api/notifications/test/tier-specific",
]);

export type SecurityUser = { id: string; isPlatformAdmin?: boolean | null; platformRole?: string | null };
export function platformAdminGuard(
  authenticate: RequestHandler,
  getUser: (id: string) => Promise<SecurityUser | undefined>,
): RequestHandler {
  return (req, res, next) => authenticate(req, res, async (error?: unknown) => {
    if (error) return next(error);
    const id = (req.user as any)?.id ?? (req.user as any)?.claims?.sub;
    if (!id) return res.status(401).json({ message: "Unauthorized" });
    try {
      // Read authority from storage, never a request flag or subscription tier.
      const user = await getUser(id);
      if (!user || !(user.isPlatformAdmin === true || user.platformRole === "platform_owner")) {
        return res.status(403).json({ message: "Platform administrator required" });
      }
      next();
    } catch (err) { next(err); }
  });
}

/**
 * A registration facade, not an auth bypass or mutation of Express internals.
 * Nested setup functions receive the same facade. Production never registers
 * development handlers. A separate 404 fence prevents the SPA fallback or a
 * parameterized route from answering their URLs.
 */
export function securedRegistration<T extends Express>(
  app: T, authenticate: RequestHandler, admin: RequestHandler,
  environment = process.env.NODE_ENV,
): T {
  app.use((req, res, next) => {
    const path = req.path.replace(/\/+$/, "") || "/";
    if (removedRoutes.has(path) || (environment === "production" && isDevelopmentRoute(path))) {
      return res.status(404).json({ message: "Not found" });
    }
    // Also protect URLs intercepted by an earlier parameterized route.
    if (isDevelopmentRoute(path) || path.startsWith("/api/admin/database/")) {
      return admin(req, res, next);
    }
    next();
  });
  const methods = new Set(["get", "post", "put", "patch", "delete", "all", "head", "options"]);
  return new Proxy(app, {
    get(target, key) {
      const value: any = Reflect.get(target, key);
      if (typeof key !== "string" || !methods.has(key)) {
        // Express's callable _router has its own HTTP "bind" method and stack.
        // Preserve it (and all non-registration properties) without rebinding.
        return value;
      }
      return (path: string, ...handlers: any[]) => {
        if (!handlers.length) return value.call(target, path); // app.get(setting)
        if (removedRoutes.has(path)) return target;
        if (isDevelopmentRoute(path)) {
          if (environment !== "production") value.call(target, path, admin, ...handlers);
          return target;
        }
        if (path.startsWith("/api/admin/database/")) {
          return value.call(target, path, admin, ...handlers);
        }
        return value.call(target, path, ...handlers);
      };
    },
  });
}
