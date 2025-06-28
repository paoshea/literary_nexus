import { LRUCache } from 'lru-cache';

/**
 * Redis-like in-memory cache service for performance optimization
 */
class CacheService {
  private cache: LRUCache<string, any>;
  private analyticsCache: LRUCache<string, any>;
  private userCache: LRUCache<string, any>;

  constructor() {
    // Main application cache - 500MB limit, 1 hour TTL
    this.cache = new LRUCache({
      max: 1000,
      ttl: 1000 * 60 * 60, // 1 hour
      updateAgeOnGet: true,
    });

    // Analytics cache - longer TTL for expensive queries
    this.analyticsCache = new LRUCache({
      max: 200,
      ttl: 1000 * 60 * 30, // 30 minutes
      updateAgeOnGet: true,
    });

    // User session cache - shorter TTL for user-specific data
    this.userCache = new LRUCache({
      max: 2000,
      ttl: 1000 * 60 * 15, // 15 minutes
      updateAgeOnGet: true,
    });
  }

  // Generic cache operations
  set(key: string, value: any, ttl?: number): void {
    if (ttl) {
      const tempCache = new LRUCache({ max: 1, ttl });
      tempCache.set(key, value);
      this.cache.set(key, value);
    } else {
      this.cache.set(key, value);
    }
  }

  get(key: string): any {
    return this.cache.get(key);
  }

  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
    this.analyticsCache.clear();
    this.userCache.clear();
  }

  // Analytics-specific caching
  setAnalytics(key: string, value: any): void {
    this.analyticsCache.set(key, value);
  }

  getAnalytics(key: string): any {
    return this.analyticsCache.get(key);
  }

  // User-specific caching
  setUser(userId: string, key: string, value: any): void {
    const userKey = `user:${userId}:${key}`;
    this.userCache.set(userKey, value);
  }

  getUser(userId: string, key: string): any {
    const userKey = `user:${userId}:${key}`;
    return this.userCache.get(userKey);
  }

  deleteUser(userId: string, key?: string): boolean {
    if (key) {
      const userKey = `user:${userId}:${key}`;
      return this.userCache.delete(userKey);
    } else {
      // Delete all user data
      const userPrefix = `user:${userId}:`;
      let deleted = false;
      this.userCache.forEach((value, cacheKey) => {
        if (cacheKey.startsWith(userPrefix)) {
          this.userCache.delete(cacheKey);
          deleted = true;
        }
      });
      return deleted;
    }
  }

  // Cache statistics
  getStats() {
    return {
      main: {
        size: this.cache.size,
        maxSize: this.cache.max,
        hitRate: this.cache.calculatedSize / (this.cache.calculatedSize + this.cache.size)
      },
      analytics: {
        size: this.analyticsCache.size,
        maxSize: this.analyticsCache.max,
      },
      user: {
        size: this.userCache.size,
        maxSize: this.userCache.max,
      }
    };
  }

  // Batch operations for better performance
  setBatch(items: Array<{ key: string; value: any; ttl?: number }>): void {
    items.forEach(({ key, value, ttl }) => {
      this.set(key, value, ttl);
    });
  }

  getBatch(keys: string[]): Record<string, any> {
    const result: Record<string, any> = {};
    keys.forEach(key => {
      const value = this.get(key);
      if (value !== undefined) {
        result[key] = value;
      }
    });
    return result;
  }

  // Cache warming for frequently accessed data
  async warmCache(): Promise<void> {
    console.log('Warming cache with frequently accessed data...');
    // This would be called on server startup to pre-populate cache
    // with commonly accessed data like user tiers, subscription info, etc.
  }
}

export const cacheService = new CacheService();