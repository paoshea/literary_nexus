import type { Express, Request, Response, NextFunction } from "express";
import { comprehensiveAnalyticsService, type ComprehensiveAnalyticsService } from "./comprehensive-analytics-service";
import { db } from "./db";
import { users, bookSales, paymentHistory, userSubscriptions } from "@shared/schema";
import { eq, gte, count, and, sql, lt } from "drizzle-orm";

export function isPlatformOwner(user: any): boolean {
  return !!user && (user.platformRole === "platform_owner" || user.isPlatformAdmin === true);
}

export function requirePlatformOwner(req: Request, res: Response, next: NextFunction) {
  if (!req.user?.id) return res.status(401).json({ error: "Authentication required" });
  if (!isPlatformOwner(req.user)) return res.status(403).json({ error: "Platform Owner access required" });
  next();
}

export function setupPlatformAnalyticsAPI(app: Express, service: ComprehensiveAnalyticsService = comprehensiveAnalyticsService) {
  // Polls only inspect memory, even when empty or expired. Only POST refresh
  // initiates work, and a still-fresh snapshot is reused (no force bypass).
  const sections = [
    ["/api/platform-admin/metrics/live", "live"],
    ["/api/platform-admin/metrics/users/active", "user"],
    ["/api/platform-admin/metrics/content/live", "content"],
    ["/api/platform-admin/metrics/system/health", "system"],
    ["/api/platform-admin/dashboard/summary", "summary"],
  ] as const;
  for (const [path, section] of sections) {
    app.get(path, requirePlatformOwner, (_req, res) => {
      res.setHeader("Cache-Control", "private, no-store");
      const snapshot = service.read();
      res.json({ success: true, ...snapshot, data: snapshot.data?.[section] ?? null });
    });
  }
  app.post("/api/platform-admin/metrics/refresh", requirePlatformOwner, async (_req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    try {
      await service.refresh();
      res.json({ success: true, ...service.read() });
    } catch (error) {
      console.error("Owner metrics refresh failed:", error instanceof Error ? error.message : "Unknown error");
      res.status(503).json({ success: false, ...service.read(), error: "Metrics refresh failed; the last successful snapshot is unchanged." });
    }
  });
  app.get("/api/platform-admin/analytics/subscribe", requirePlatformOwner, (_req, res) => {
    res.json({ success: true, message: "Subscriptions receive completed on-demand snapshots", endpoint: "/ws/analytics" });
  });

  // Separate revenue drill-down: retained for existing clients, not polled by
  // the owner dashboard. External Stripe access remains explicitly opt-in.
  app.get("/api/platform-admin/metrics/revenue/live", requirePlatformOwner, async (req, res) => {
    try {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const month = new Date(now.getFullYear(), now.getMonth(), 1);
      const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const paymentSum = async (from: Date, until?: Date) => {
        const [row] = await db.select({ total: sql<number>`COALESCE(SUM(CAST(${paymentHistory.amount} AS DECIMAL)), 0)` })
          .from(paymentHistory).where(and(eq(paymentHistory.status, "succeeded"), gte(paymentHistory.createdAt, from),
            until ? lt(paymentHistory.createdAt, until) : undefined));
        return Number(row?.total) || 0;
      };
      const revenueToday = await paymentSum(today);
      const revenueThisMonth = await paymentSum(month);
      const revenueLastMonth = await paymentSum(previousMonth, month);
      const [sales] = await db.select({ total: sql<number>`COALESCE(SUM(CAST(${bookSales.salePrice} AS DECIMAL)), 0)` })
        .from(bookSales).where(eq(bookSales.paymentStatus, "completed"));
      const [subs] = await db.select({ count: count() }).from(userSubscriptions).where(eq(userSubscriptions.status, "active"));
      const [total] = await db.select({ count: count() }).from(users);
      const bookSalesRevenue = Number(sales?.total) || 0;
      const conversionRate = Number(total?.count) ? Number(subs?.count) / Number(total.count) * 100 : 0;
      const monthlyChange = revenueLastMonth > 0 ? (revenueThisMonth - revenueLastMonth) / revenueLastMonth * 100 : 0;
      let stripeData = null;
      if (req.query.includeStripe === "true") {
        try {
          const { paymentService } = await import("./payment-management-service");
          stripeData = await paymentService.getLiveRevenueMetrics(month, now);
        } catch { console.log("Stripe live data unavailable"); }
      }
      res.json({ success: true, data: {
        revenueToday: Math.round(revenueToday * 100) / 100,
        revenueThisMonth: Math.round(revenueThisMonth * 100) / 100,
        subscriptionRevenue: Math.round(Math.max(0, revenueThisMonth - bookSalesRevenue) * 100) / 100,
        bookSalesRevenue: Math.round(bookSalesRevenue * 100) / 100,
        conversionRate: Math.round(conversionRate * 10) / 10,
        averageRevenuePerUser: Math.round(revenueThisMonth / (Number(total?.count) || 1) * 100) / 100,
        trends: { monthlyChange: Math.round(monthlyChange * 10) / 10 },
        ...(stripeData && { stripeLive: stripeData }),
      }});
    } catch {
      res.status(500).json({ error: "Failed to fetch revenue analytics" });
    }
  });
}

export function analyticsMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (req.user?.id && duration > 100) console.log(`API Analytics: ${req.method} ${req.path} - ${duration}ms`);
  });
  next();
}
