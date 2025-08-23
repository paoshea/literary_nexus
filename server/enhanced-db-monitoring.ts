/**
 * Enhanced Database Monitoring and Performance Tracking
 * Real-time monitoring of database performance and health
 */

import { Pool } from '@neondatabase/serverless';

export class DatabaseMonitor {
  private queryTimes: Map<string, number[]> = new Map();
  private slowQueries: Array<{ query: string; time: number; timestamp: Date }> = [];
  private connectionMetrics = {
    totalConnections: 0,
    activeConnections: 0,
    idleConnections: 0,
    waitingCount: 0
  };

  logQuery(queryName: string, executionTime: number) {
    if (!this.queryTimes.has(queryName)) {
      this.queryTimes.set(queryName, []);
    }
    this.queryTimes.get(queryName)!.push(executionTime);

    // Track slow queries (>100ms threshold)
    if (executionTime > 100) {
      this.slowQueries.push({
        query: queryName,
        time: executionTime,
        timestamp: new Date()
      });
      
      // Keep only last 50 slow queries
      if (this.slowQueries.length > 50) {
        this.slowQueries = this.slowQueries.slice(-50);
      }
      
      console.warn(`🐌 Slow query detected: ${queryName} (${executionTime}ms)`);
    }
  }

  updateConnectionMetrics(pool: Pool) {
    this.connectionMetrics = {
      totalConnections: pool.totalCount,
      activeConnections: pool.totalCount - pool.idleCount,
      idleConnections: pool.idleCount,
      waitingCount: pool.waitingCount
    };
  }

  getPerformanceReport() {
    const queryMetrics: any = {};
    
    for (const [queryName, times] of this.queryTimes.entries()) {
      if (times.length > 0) {
        queryMetrics[queryName] = {
          averageTime: Math.round(times.reduce((a, b) => a + b, 0) / times.length),
          minTime: Math.min(...times),
          maxTime: Math.max(...times),
          count: times.length,
          recentTimes: times.slice(-10) // Last 10 execution times
        };
      }
    }

    return {
      queryMetrics,
      recentSlowQueries: this.slowQueries.slice(-10),
      connectionMetrics: this.connectionMetrics,
      summary: {
        totalQueries: Array.from(this.queryTimes.values()).reduce((sum, times) => sum + times.length, 0),
        slowQueryCount: this.slowQueries.length,
        averageConnectionUtilization: this.connectionMetrics.totalConnections > 0 
          ? Math.round((this.connectionMetrics.activeConnections / this.connectionMetrics.totalConnections) * 100)
          : 0
      }
    };
  }

  getHealthStatus(): { status: 'healthy' | 'warning' | 'critical', issues: string[] } {
    const issues: string[] = [];
    let status: 'healthy' | 'warning' | 'critical' = 'healthy';

    // Check recent slow queries
    const recentSlowQueries = this.slowQueries.filter(q => 
      Date.now() - q.timestamp.getTime() < 300000 // Last 5 minutes
    );

    if (recentSlowQueries.length > 10) {
      status = 'critical';
      issues.push(`${recentSlowQueries.length} slow queries in last 5 minutes`);
    } else if (recentSlowQueries.length > 5) {
      status = status === 'healthy' ? 'warning' : status;
      issues.push(`${recentSlowQueries.length} slow queries detected`);
    }

    // Check connection pool utilization
    const utilization = this.connectionMetrics.totalConnections > 0 
      ? (this.connectionMetrics.activeConnections / this.connectionMetrics.totalConnections) * 100
      : 0;

    if (utilization > 90) {
      status = 'critical';
      issues.push(`High connection pool utilization: ${utilization.toFixed(1)}%`);
    } else if (utilization > 75) {
      status = status === 'healthy' ? 'warning' : status;
      issues.push(`Elevated connection usage: ${utilization.toFixed(1)}%`);
    }

    // Check for waiting connections
    if (this.connectionMetrics.waitingCount > 5) {
      status = 'critical';
      issues.push(`${this.connectionMetrics.waitingCount} connections waiting in queue`);
    } else if (this.connectionMetrics.waitingCount > 0) {
      status = status === 'healthy' ? 'warning' : status;
      issues.push(`${this.connectionMetrics.waitingCount} connections queued`);
    }

    return { status, issues };
  }

  reset() {
    this.queryTimes.clear();
    this.slowQueries = [];
  }
}

// In-memory query cache for frequently accessed data
export class SimpleQueryCache {
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  set(key: string, data: any, ttlMs: number = 300000) { // 5 min default
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl: ttlMs
    });
  }

  get(key: string): any | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  clear() {
    this.cache.clear();
  }

  getStats() {
    const now = Date.now();
    const validEntries = Array.from(this.cache.values()).filter(
      entry => now - entry.timestamp <= entry.ttl
    );

    return {
      totalEntries: this.cache.size,
      validEntries: validEntries.length,
      expiredEntries: this.cache.size - validEntries.length,
      hitRate: this.calculateHitRate()
    };
  }

  private hits = 0;
  private misses = 0;

  recordHit() { this.hits++; }
  recordMiss() { this.misses++; }

  private calculateHitRate() {
    const total = this.hits + this.misses;
    return total > 0 ? Math.round((this.hits / total) * 100) : 0;
  }
}

// Wrapped database operations with monitoring
export function createMonitoredDatabase(pool: Pool, db: any) {
  const monitor = new DatabaseMonitor();
  const cache = new SimpleQueryCache();

  // Enhanced query execution with monitoring
  const originalQuery = db.execute?.bind(db) || db.query?.bind(db);
  
  if (originalQuery) {
    db.execute = async function(query: any, params?: any) {
      const startTime = Date.now();
      const queryName = typeof query === 'string' 
        ? query.split(' ')[0].toUpperCase()
        : 'COMPLEX_QUERY';
      
      try {
        const result = await originalQuery(query, params);
        const executionTime = Date.now() - startTime;
        monitor.logQuery(queryName, executionTime);
        return result;
      } catch (error) {
        const executionTime = Date.now() - startTime;
        monitor.logQuery(`${queryName}_ERROR`, executionTime);
        throw error;
      }
    };
  }

  // Setup periodic health monitoring (reduced frequency to prevent spam)
  const healthCheckInterval = setInterval(async () => {
    try {
      monitor.updateConnectionMetrics(pool);
      const health = monitor.getHealthStatus();
      
      // Only log critical issues to reduce console spam
      if (health.status === 'critical') {
        console.warn(`📊 Database Health ${health.status.toUpperCase()}:`, health.issues.join(', '));
      }
    } catch (error) {
      console.error('Database health check failed:', error);
    }
  }, 300000); // Check every 5 minutes instead of 1 minute

  // Cleanup function
  const cleanup = () => {
    clearInterval(healthCheckInterval);
  };

  return {
    db,
    monitor,
    cache,
    cleanup,
    getHealthReport: () => monitor.getPerformanceReport(),
    getCacheStats: () => cache.getStats()
  };
}

// Exports already handled above - no duplicate exports needed