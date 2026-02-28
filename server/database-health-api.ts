/**
 * Database Health Monitoring API Endpoints
 * Real-time database performance and health monitoring
 */

import { Application } from 'express';
import { db, pool } from './db';

let dbMonitor: any = null;
let dbCache: any = null;

// Import monitoring instances once available
try {
  import('./enhanced-db-monitoring').then(module => {
    // These will be available after db initialization
    dbMonitor = (global as any).dbMonitor;
    dbCache = (global as any).dbCache;
  });
} catch (error) {
  console.log('Database monitoring not yet initialized');
}

export function setupDatabaseHealthAPI(app: Application) {
  console.log('[DB Health API] Registering database health routes...');
  
  // Database health check endpoint
  app.get('/api/admin/database/health', async (req, res) => {
    console.log('[DB Health API] /health endpoint hit - returning JSON');
    try {
      const startTime = Date.now();
      
      // Basic connectivity test
      await db.execute('SELECT 1 as health_check');
      const responseTime = Date.now() - startTime;

      // Pool metrics
      const poolStats = {
        totalConnections: pool.totalCount,
        idleConnections: pool.idleCount,
        activeConnections: pool.totalCount - pool.idleCount,
        waitingCount: pool.waitingCount
      };

      // Health assessment
      let status = 'healthy';
      const issues = [];

      if (responseTime > 200) {
        status = 'warning';
        issues.push(`High response time: ${responseTime}ms`);
      }

      if (responseTime > 500) {
        status = 'critical';
        issues.push(`Critical response time: ${responseTime}ms`);
      }

      if (poolStats.activeConnections > 15) {
        status = status === 'healthy' ? 'warning' : status;
        issues.push(`High connection usage: ${poolStats.activeConnections}/20`);
      }

      if (poolStats.waitingCount > 0) {
        status = status === 'healthy' ? 'warning' : status;
        issues.push(`Connections waiting: ${poolStats.waitingCount}`);
      }

      const responseData = {
        status,
        responseTime: `${responseTime}ms`,
        timestamp: new Date().toISOString(),
        poolStats,
        issues: issues.length > 0 ? issues : ['No issues detected']
      };
      console.log('[DB Health API] Sending response:', JSON.stringify(responseData));
      res.setHeader('Content-Type', 'application/json');
      return res.json(responseData);

    } catch (error) {
      res.status(500).json({
        status: 'critical',
        error: 'Database connectivity failed',
        timestamp: new Date().toISOString(),
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Performance metrics endpoint
  app.get('/api/admin/database/performance', async (req, res) => {
    try {
      const startTime = Date.now();
      await db.execute('SELECT 1');
      const pingMs = Date.now() - startTime;

      const utilization = pool.totalCount > 0
        ? Math.round(((pool.totalCount - pool.idleCount) / pool.totalCount) * 100)
        : 0;

      const poolMetrics = {
        total_connections: pool.totalCount,
        idle_connections: pool.idleCount,
        active_connections: pool.totalCount - pool.idleCount,
        waiting_requests: pool.waitingCount,
        utilization_percent: utilization,
        ping_ms: pingMs,
      };

      if (dbMonitor) {
        const performanceReport = dbMonitor.getPerformanceReport();
        return res.json({
          timestamp: new Date().toISOString(),
          pool: poolMetrics,
          ...performanceReport
        });
      }

      res.json({
        timestamp: new Date().toISOString(),
        status: utilization > 80 ? 'warning' : 'healthy',
        pool: poolMetrics,
        summary: {
          ping_ms: pingMs,
          pool_utilization: `${utilization}%`,
          health: pingMs < 100 ? 'excellent' : pingMs < 300 ? 'good' : 'degraded',
        }
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to retrieve performance metrics',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Cache statistics endpoint  
  app.get('/api/admin/database/cache', (req, res) => {
    try {
      if (dbCache) {
        const cacheStats = dbCache.getStats();
        return res.json({
          timestamp: new Date().toISOString(),
          cache_enabled: true,
          ...cacheStats
        });
      }

      res.json({
        timestamp: new Date().toISOString(),
        cache_enabled: false,
        pool_snapshot: {
          total: pool.totalCount,
          idle: pool.idleCount,
          active: pool.totalCount - pool.idleCount,
          waiting: pool.waitingCount,
        },
        note: 'In-memory query cache inactive; connection pool stats shown instead'
      });
    } catch (error) {
      res.status(500).json({
        error: 'Failed to retrieve cache statistics',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Database configuration info endpoint
  app.get('/api/admin/database/config', (req, res) => {
    try {
      const config = {
        database_type: 'PostgreSQL (Neon Serverless)',
        orm: 'Drizzle ORM',
        connection_pool: {
          max_connections: 20,
          min_connections: 5,
          connection_timeout: '5000ms',
          idle_timeout: '10000ms',
          max_lifetime: '600s'
        },
        optimization_features: [
          'Connection pooling',
          'Query performance monitoring',
          'In-memory query cache',
          'Slow query detection',
          'Health monitoring',
          'Performance indexes'
        ],
        monitoring: {
          health_checks: 'Every 60 seconds',
          slow_query_threshold: '100ms',
          cache_ttl: '5 minutes'
        }
      };

      res.json({
        timestamp: new Date().toISOString(),
        ...config
      });

    } catch (error) {
      res.status(500).json({
        error: 'Failed to retrieve configuration',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Real-time database metrics for monitoring dashboard
  app.get('/api/admin/database/metrics/live', async (req, res) => {
    try {
      const startTime = Date.now();
      await db.execute('SELECT NOW()');
      const queryTime = Date.now() - startTime;

      const liveMetrics = {
        timestamp: new Date().toISOString(),
        response_time_ms: queryTime,
        pool_stats: {
          total: pool.totalCount,
          active: pool.totalCount - pool.idleCount,
          idle: pool.idleCount,
          waiting: pool.waitingCount,
          utilization_percent: pool.totalCount > 0 
            ? Math.round(((pool.totalCount - pool.idleCount) / pool.totalCount) * 100)
            : 0
        },
        status: queryTime < 100 ? 'excellent' : 
                queryTime < 200 ? 'good' : 
                queryTime < 500 ? 'warning' : 'critical'
      };

      res.json(liveMetrics);

    } catch (error) {
      res.status(500).json({
        error: 'Failed to retrieve live metrics',
        timestamp: new Date().toISOString(),
        status: 'error'
      });
    }
  });

  console.log('📊 Database health monitoring API endpoints configured');
}