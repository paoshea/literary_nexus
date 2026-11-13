import WebSocket from "ws";
import { backgroundMetricsEnabled, MetricsCache } from "./metrics-cache";
import { collectOwnerSnapshot, type OwnerSnapshot } from "./owner-metrics-snapshot";

export interface UserActivityEvent {
  userId: number;
  eventType: 'login' | 'logout' | 'book_create' | 'chapter_write' | 'book_read' | 'comment_post';
  eventData?: any;
  sessionId?: string;
  timestamp: Date;
}

export class ComprehensiveAnalyticsService {
  private readonly cache: MetricsCache<OwnerSnapshot>;
  private timer: ReturnType<typeof setInterval> | null = null;
  private connections = new Map<string, Set<WebSocket>>();

  constructor(collect = collectOwnerSnapshot, env = process.env) {
    this.cache = new MetricsCache(async () => {
      const result = await collect();
      for (const sockets of this.connections.values()) {
        for (const socket of sockets) {
          if (socket.readyState === WebSocket.OPEN) {
            try { socket.send(JSON.stringify({ event: "platform-metrics-update", data: result.live })); }
            catch { /* A disconnected subscriber must not fail a completed collection. */ }
          }
        }
      }
      return result;
    });
    if (backgroundMetricsEnabled(env)) {
      this.timer = setInterval(() => {
        void this.refresh().catch(error => console.error("Metrics refresh failed:", error.message));
      }, 30_000);
      this.timer.unref?.();
    }
  }

  read() { return this.cache.read(); }
  refresh() { return this.cache.refresh(); }
  // Existing internal callers also share the same TTL and in-flight promise.
  async collectLiveMetrics() { return (await this.refresh()).live; }
  getLiveMetrics() { return this.read().data?.live ?? null; }
  async getContentPerformanceMetrics() { return []; }

  trackUserActivity(_event: UserActivityEvent) {
    // No persistence existed in this hook. Do not run an idle buffer timer.
  }
  subscribe(userId: string, ws: WebSocket, _dashboardType: string) {
    if (!this.connections.has(userId)) this.connections.set(userId, new Set());
    this.connections.get(userId)!.add(ws);
    const data = this.getLiveMetrics();
    if (data && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ event: "initial-metrics", data }));
  }
  unsubscribe(userId: string, ws: WebSocket) {
    this.connections.get(userId)?.delete(ws);
    if (!this.connections.get(userId)?.size) this.connections.delete(userId);
  }
  destroy() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.connections.clear();
  }
}

export const comprehensiveAnalyticsService = new ComprehensiveAnalyticsService();
