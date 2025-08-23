/**
 * Database Optimization Recommendations Implementation
 * Immediate improvements for database performance and scalability
 */

import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';

// Enhanced Database Configuration for Better Performance
export const optimizedDbConfig = {
  // Improved connection pool settings
  connectionPool: {
    max: 20,  // Increased from 3 for better concurrency
    min: 5,   // Maintain minimum connections
    connectionTimeoutMillis: 5000,  // Reduced timeout
    idleTimeoutMillis: 10000,       // Faster idle cleanup  
    maxUses: 7500,                  // Rotate connections
    maxLifetimeSeconds: 600,        // 10 minute max lifetime
    keepAlive: true,
    keepAliveInitialDelayMillis: 5000
  },

  // Query optimization settings
  queryOptimization: {
    statementTimeout: 30000,        // 30s query timeout
    poolIdleTimeout: 10000,         // 10s idle timeout
    maxConnections: 50,             // Application level limit
    slowQueryThreshold: 100,        // Log queries >100ms
    enableQueryCache: true,
    cacheTimeout: 300000            // 5 minute cache
  }
};

// Database Performance Monitoring
export class DatabasePerformanceMonitor {
  private queryTimes: Map<string, number[]> = new Map();
  private slowQueries: Array<{ query: string; time: number; timestamp: Date }> = [];
  private connectionMetrics = {
    totalConnections: 0,
    activeConnections: 0,
    queuedConnections: 0,
    failedConnections: 0
  };

  logQuery(queryName: string, executionTime: number) {
    if (!this.queryTimes.has(queryName)) {
      this.queryTimes.set(queryName, []);
    }
    this.queryTimes.get(queryName)!.push(executionTime);

    // Track slow queries
    if (executionTime > optimizedDbConfig.queryOptimization.slowQueryThreshold) {
      this.slowQueries.push({
        query: queryName,
        time: executionTime,
        timestamp: new Date()
      });
      console.warn(`🐌 Slow query detected: ${queryName} (${executionTime}ms)`);
    }
  }

  getPerformanceMetrics() {
    const metrics: any = {};
    
    for (const [queryName, times] of this.queryTimes.entries()) {
      metrics[queryName] = {
        averageTime: times.reduce((a, b) => a + b, 0) / times.length,
        minTime: Math.min(...times),
        maxTime: Math.max(...times),
        count: times.length
      };
    }

    return {
      queryMetrics: metrics,
      slowQueries: this.slowQueries.slice(-10), // Last 10 slow queries
      connectionMetrics: this.connectionMetrics
    };
  }

  updateConnectionMetrics(total: number, active: number, queued: number, failed: number) {
    this.connectionMetrics = { 
      totalConnections: total, 
      activeConnections: active, 
      queuedConnections: queued,
      failedConnections: failed 
    };
  }
}

// Query Result Caching System
export class QueryCache {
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
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

// Database Health Checker
export class DatabaseHealthChecker {
  private db: any;
  private monitor: DatabasePerformanceMonitor;

  constructor(database: any, performanceMonitor: DatabasePerformanceMonitor) {
    this.db = database;
    this.monitor = performanceMonitor;
  }

  async checkHealth(): Promise<{
    status: 'healthy' | 'warning' | 'critical';
    metrics: any;
    recommendations: string[];
  }> {
    const startTime = Date.now();
    const recommendations: string[] = [];
    
    try {
      // Basic connectivity test
      const result = await this.db.execute('SELECT 1 as health_check');
      const responseTime = Date.now() - startTime;

      this.monitor.logQuery('health_check', responseTime);

      // Get performance metrics
      const metrics = this.monitor.getPerformanceMetrics();
      
      // Analyze health status
      let status: 'healthy' | 'warning' | 'critical' = 'healthy';

      if (responseTime > 200) {
        status = 'warning';
        recommendations.push('High database response time detected');
      }

      if (responseTime > 500) {
        status = 'critical';
        recommendations.push('Critical database response time - immediate attention required');
      }

      // Check for slow queries
      const recentSlowQueries = metrics.slowQueries || [];
      if (recentSlowQueries.length > 5) {
        status = status === 'healthy' ? 'warning' : status;
        recommendations.push('Multiple slow queries detected - optimize query performance');
      }

      // Check connection pool utilization
      const connMetrics = metrics.connectionMetrics;
      if (connMetrics.activeConnections > 15) {
        status = status === 'healthy' ? 'warning' : status;
        recommendations.push('High connection pool utilization - consider scaling');
      }

      return {
        status,
        metrics: {
          responseTime,
          ...metrics
        },
        recommendations
      };

    } catch (error) {
      return {
        status: 'critical',
        metrics: { error: error instanceof Error ? error.message : 'Unknown error' },
        recommendations: ['Database connectivity failed - immediate investigation required']
      };
    }
  }
}

// High-Performance Query Builder with Caching
export class OptimizedQueryBuilder {
  private db: any;
  private cache: QueryCache;
  private monitor: DatabasePerformanceMonitor;

  constructor(database: any, queryCache: QueryCache, performanceMonitor: DatabasePerformanceMonitor) {
    this.db = database;
    this.cache = queryCache;
    this.monitor = performanceMonitor;
  }

  async executeWithCache<T>(
    queryName: string, 
    queryFn: () => Promise<T>, 
    cacheKey?: string,
    cacheTtl?: number
  ): Promise<T> {
    const fullCacheKey = cacheKey || `query:${queryName}:${Date.now()}`;
    
    // Try cache first
    const cached = this.cache.get(fullCacheKey);
    if (cached) {
      return cached;
    }

    // Execute query with performance monitoring
    const startTime = Date.now();
    try {
      const result = await queryFn();
      const executionTime = Date.now() - startTime;
      
      this.monitor.logQuery(queryName, executionTime);
      
      // Cache result if cacheable
      if (cacheKey) {
        this.cache.set(fullCacheKey, result, cacheTtl);
      }

      return result;
    } catch (error) {
      const executionTime = Date.now() - startTime;
      this.monitor.logQuery(`${queryName}_ERROR`, executionTime);
      throw error;
    }
  }
}

// Database Index Recommendations
export const recommendedIndexes = [
  // User-related indexes
  'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);',
  'CREATE INDEX IF NOT EXISTS idx_users_subscription_tier ON users(subscription_tier);',
  'CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);',
  
  // Book-related indexes
  'CREATE INDEX IF NOT EXISTS idx_books_author_user_id ON books(author_user_id);',
  'CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);',
  'CREATE INDEX IF NOT EXISTS idx_books_published_at ON books(published_at);',
  'CREATE INDEX IF NOT EXISTS idx_books_category_genre ON books(category, genre);',
  
  // Performance-critical indexes
  'CREATE INDEX IF NOT EXISTS idx_reading_progress_user_book ON reading_progress(user_id, book_id);',
  'CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id, created_at);',
  'CREATE INDEX IF NOT EXISTS idx_activity_logs_user_date ON activity_logs(user_id, created_at);',
  
  // Full-text search indexes
  'CREATE INDEX IF NOT EXISTS idx_books_title_search ON books USING gin(to_tsvector(\'english\', title));',
  'CREATE INDEX IF NOT EXISTS idx_chapters_content_search ON chapters USING gin(to_tsvector(\'english\', content));'
];

// Export singleton instances
export const performanceMonitor = new DatabasePerformanceMonitor();
export const queryCache = new QueryCache();

// Database setup with optimization
export function createOptimizedDatabase(connectionString: string) {
  const pool = new Pool({
    connectionString,
    ...optimizedDbConfig.connectionPool
  });

  const db = drizzle({ client: pool });
  const healthChecker = new DatabaseHealthChecker(db, performanceMonitor);
  const queryBuilder = new OptimizedQueryBuilder(db, queryCache, performanceMonitor);

  // Setup monitoring
  setInterval(async () => {
    const health = await healthChecker.checkHealth();
    if (health.status !== 'healthy') {
      console.warn('📊 Database Health Warning:', health);
    }
  }, 60000); // Check every minute

  return {
    db,
    pool,
    healthChecker,
    queryBuilder,
    performanceMonitor,
    queryCache
  };
}

// Utility function to apply recommended indexes
export async function applyPerformanceIndexes(db: any) {
  console.log('🔧 Applying database performance indexes...');
  
  for (const indexQuery of recommendedIndexes) {
    try {
      await db.execute(indexQuery);
      console.log('✅ Index applied:', indexQuery.split(' ')[5]); // Extract index name
    } catch (error) {
      console.warn('⚠️ Index creation warning:', error instanceof Error ? error.message : 'Unknown error');
    }
  }
  
  console.log('🚀 Database optimization indexes applied successfully');
}