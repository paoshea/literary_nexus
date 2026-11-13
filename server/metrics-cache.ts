export const METRICS_TTL_MS = 15 * 60 * 1000;

export function backgroundMetricsEnabled(env = process.env): boolean {
  return env.NODE_ENV === "development" && env.ENABLE_BACKGROUND_METRICS === "true";
}

/** Per-process cache: GET never invokes the collector, including on expiry. */
export class MetricsCache<T> {
  private value: T | null = null;
  private collectedAt: number | null = null;
  private inFlight: Promise<T> | null = null;
  private retryAfter = 0;
  failures = 0;
  lastError: string | null = null;

  constructor(private collect: () => Promise<T>, private now = Date.now, private ttl = METRICS_TTL_MS) {}

  read() {
    return {
      data: this.value,
      lastUpdated: this.collectedAt === null ? null : new Date(this.collectedAt).toISOString(),
      stale: this.collectedAt === null || this.now() - this.collectedAt >= this.ttl,
      refreshing: this.inFlight !== null,
      error: this.lastError,
      consecutiveFailures: this.failures,
      ttlMs: this.ttl,
    };
  }

  refresh(): Promise<T> {
    if (this.inFlight) return this.inFlight;
    if (!this.read().stale && this.value !== null) return Promise.resolve(this.value);
    if (this.now() < this.retryAfter) return Promise.reject(new Error("Metrics refresh temporarily unavailable; retry in one minute"));
    this.inFlight = Promise.resolve().then(this.collect).then(value => {
      this.value = value;
      this.collectedAt = this.now();
      this.failures = 0;
      this.lastError = null;
      this.retryAfter = 0;
      return value;
    }).catch(error => {
      this.failures++;
      this.lastError = "Metrics refresh failed. The last successful snapshot, if any, is unchanged.";
      if (this.failures >= 5) this.retryAfter = this.now() + 60_000;
      throw error;
    }).finally(() => { this.inFlight = null; });
    return this.inFlight;
  }
}
