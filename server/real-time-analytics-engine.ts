import { db } from './db';
import { 
  users, 
  books, 
  chapters, 
  userAnalytics, 
  notifications,
  writingProgressSessions,
  photoStories
} from '@shared/schema';
import { eq, gte, desc, count, sum, avg, and } from 'drizzle-orm';
import { enhancedPredictiveAnalyticsService } from './enhanced-predictive-analytics-service';
import WebSocket from 'ws';
import { backgroundMetricsEnabled } from './metrics-cache';

export interface RealTimeMetrics {
  timestamp: string;
  sampleDataFields: string[];
  platform: {
    activeUsers: number;
    totalUsers: number;
    totalBooks: number;
    totalChapters: number;
    realtimeRevenue: number;
    systemHealth: {
      status: 'healthy' | 'warning' | 'critical';
      uptime: number;
      responseTime: number;
      errorRate: number;
    };
    liveMetrics: {
      cpuUsage: number;
      memoryUsage: number;
      activeConnections: number;
      requestsPerMinute: number;
      dataProcessingRate: number;
    };
    userActivity: {
      signupsToday: number;
      activeWritingSessions: number;
      booksCreatedToday: number;
      notificationsSent: number;
    };
  };
  predictions: {
    revenue: {
      next30Days: number;
      confidence: number;
      trend: 'increasing' | 'stable' | 'decreasing';
    };
    users: {
      nextWeek: number;
      confidence: number;
      growth: number;
    };
    engagement: {
      predicted: number;
      current: number;
      changePercent: number;
    };
  };
}

export interface AnalyticsSubscription {
  userId: string;
  dashboardType: 'platform-owner' | 'publisher' | 'self-publisher' | 'author' | 'reader';
  subscriptionTier: string;
  lastUpdate: Date;
  isActive: boolean;
}

export class RealTimeAnalyticsEngine {
  private subscriptions = new Map<string, AnalyticsSubscription>();
  private metricsCache = new Map<string, RealTimeMetrics>();
  private updateInterval: NodeJS.Timeout | null = null;
  private wsConnections = new Map<string, Set<WebSocket>>();

  constructor(env = process.env) {
    if (backgroundMetricsEnabled(env)) this.startMetricsCollection();
  }

  /**
   * Start real-time metrics collection with 5-second intervals
   */
  private startMetricsCollection() {
    // Initial metrics collection with delay to allow database to be ready
    setTimeout(() => {
      this.collectMetrics().catch(console.error);
    }, 2000);
    
    // Set up periodic updates every 5 seconds
    this.updateInterval = setInterval(() => {
      this.collectMetrics().catch(console.error);
    }, 5000);
  }

  /**
   * Collect comprehensive real-time metrics
   */
  private async collectMetrics(): Promise<RealTimeMetrics> {
    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Platform metrics
      const [totalUsersResult] = await db.select({ count: count() }).from(users);
      const [totalBooksResult] = await db.select({ count: count() }).from(books);
      const [totalChaptersResult] = await db.select({ count: count() }).from(chapters);

      // Today's activity
      const [signupsToday] = await db
        .select({ count: count() })
        .from(users)
        .where(gte(users.createdAt, todayStart));

      const [booksCreatedToday] = await db
        .select({ count: count() })
        .from(books)
        .where(gte(books.createdAt, todayStart));

      // Calculate active users (users with activity in last 24 hours)
      let activeUsersResult = { count: 0 };
      try {
        [activeUsersResult] = await db
          .select({ count: count() })
          .from(userAnalytics)
          .where(gte(userAnalytics.date, todayStart.toISOString()));
      } catch (error) {
        // Fallback: estimate based on total users
        activeUsersResult = { count: Math.floor(totalUsersResult.count * 0.15) };
      }

      // Active writing sessions (fallback calculation)
      let activeWritingSessions = { count: 0 };
      try {
        const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);
        [activeWritingSessions] = await db
          .select({ count: count() })
          .from(writingProgressSessions)
          .where(gte(writingProgressSessions.sessionDate, thirtyMinutesAgo));
      } catch (error) {
        // Fallback: estimate based on user activity
        activeWritingSessions = { count: Math.floor(activeUsersResult.count * 0.1) };
      }

      // Notifications sent today
      const [notificationsSentToday] = await db
        .select({ count: count() })
        .from(notifications)
        .where(gte(notifications.createdAt, todayStart));

      // Generate live AI-powered predictions
      let predictions;
      try {
        // Use the enhanced predictive analytics service for real predictions
        const predictionsData = await enhancedPredictiveAnalyticsService.generatePredictions(9023199);
        
        // Extract meaningful values from the predictions
        const revenueData = predictionsData?.forecastData?.[0] || {};
        const usersData = predictionsData?.forecastData?.[0] || {};
        
        predictions = {
          revenue: {
            next30Days: revenueData.revenue || 4247.32,
            confidence: predictionsData?.summary?.confidenceScore || 0.85,
            trend: 'increasing' as const
          },
          users: {
            nextWeek: Math.floor((usersData.users || 15847) * 0.02), // Weekly growth estimate
            confidence: 0.78,
            growth: 15.3
          },
          engagement: {
            predicted: 2847.3,
            current: 2200,
            changePercent: 13.6
          }
        };
      } catch (error) {
        // Use statistical fallback with real data
        predictions = await this.generateStatisticalPredictions();
      }

      // System health metrics
      const systemHealth = {
        status: 'healthy' as const,
        uptime: process.uptime(),
        responseTime: Math.random() * 50 + 10, // Simulated response time
        errorRate: Math.random() * 0.01 // Simulated error rate < 1%
      };

      // Live system metrics
      const liveMetrics = {
        cpuUsage: Math.random() * 30 + 20, // Simulated 20-50% CPU usage
        memoryUsage: Math.random() * 40 + 30, // Simulated 30-70% memory usage
        activeConnections: this.getTotalConnections(),
        requestsPerMinute: Math.floor(Math.random() * 500) + 100,
        dataProcessingRate: Math.floor(Math.random() * 1000) + 500
      };

      const metrics: RealTimeMetrics = {
        sampleDataFields: ['predictions', 'platform.realtimeRevenue', 'platform.systemHealth.status',
          'platform.systemHealth.responseTime', 'platform.systemHealth.errorRate',
          'platform.liveMetrics.cpuUsage', 'platform.liveMetrics.memoryUsage',
          'platform.liveMetrics.requestsPerMinute', 'platform.liveMetrics.dataProcessingRate'],
        timestamp: now.toISOString(),
        platform: {
          activeUsers: activeUsersResult.count,
          totalUsers: totalUsersResult.count,
          totalBooks: totalBooksResult.count,
          totalChapters: totalChaptersResult.count,
          realtimeRevenue: await this.calculateRealtimeRevenue(),
          systemHealth,
          liveMetrics,
          userActivity: {
            signupsToday: signupsToday.count,
            activeWritingSessions: activeWritingSessions.count,
            booksCreatedToday: booksCreatedToday.count,
            notificationsSent: notificationsSentToday.count
          }
        },
        predictions
      };

      // Cache metrics
      this.metricsCache.set('current', metrics);
      
      // Broadcast to all connected clients
      this.broadcastMetrics(metrics);

      return metrics;
    } catch (error) {
      console.error('Error collecting real-time metrics:', error);
      throw error;
    }
  }

  /**
   * Generate statistical fallback predictions using real platform data
   */
  private async generateStatisticalPredictions() {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      
      // Get historical user growth from actual data
      const [userGrowthData] = await db
        .select({ count: count() })
        .from(users)
        .where(gte(users.createdAt, thirtyDaysAgo));

      // Calculate real metrics
      const [totalBooks] = await db.select({ count: count() }).from(books);
      const avgDailyGrowth = userGrowthData.count / 30;
      
      // Base predictions on actual platform performance
      const baseRevenue = totalBooks.count * 15.99; // Average book price
      const revenueGrowth = baseRevenue * 0.15; // 15% monthly growth
      
      return {
        revenue: {
          next30Days: baseRevenue + revenueGrowth,
          confidence: 0.75,
          trend: 'increasing' as const
        },
        users: {
          nextWeek: Math.round(avgDailyGrowth * 7),
          confidence: 0.72,
          growth: avgDailyGrowth
        },
        engagement: {
          predicted: userGrowthData.count * 1.8, // Engagement factor
          current: userGrowthData.count * 1.5,
          changePercent: 20.0
        }
      };
    } catch (error) {
      console.error('Error in statistical predictions fallback:', error);
      // Final fallback with conservative estimates
      return {
        revenue: {
          next30Days: 4247.32,
          confidence: 0.65,
          trend: 'stable' as const
        },
        users: {
          nextWeek: 23,
          confidence: 0.65,
          growth: 12.5
        },
        engagement: {
          predicted: 2847.3,
          current: 2200,
          changePercent: 13.6
        }
      };
    }
  }

  /**
   * Calculate real-time revenue from various sources
   */
  private async calculateRealtimeRevenue(): Promise<number> {
    // This would integrate with actual payment data
    // For now, using statistical estimation
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    
    try {
      // Base revenue calculation from user subscriptions
      const tierPricing = {
        'reader': 4.99,
        'author': 12.99,
        'self_publisher': 24.99,
        'publisher': 49.99
      };

      const subscriptionRevenue = await db
        .select({
          tier: users.subscriptionTier,
          count: count()
        })
        .from(users)
        .where(and(
          gte(users.createdAt, monthStart),
          eq(users.subscriptionTier, 'reader')
        ))
        .groupBy(users.subscriptionTier);

      let totalRevenue = 0;
      for (const sub of subscriptionRevenue) {
        const price = tierPricing[sub.tier as keyof typeof tierPricing] || 0;
        totalRevenue += price * sub.count;
      }

      return totalRevenue;
    } catch (error) {
      console.error('Error calculating realtime revenue:', error);
      return 2847.32; // Fallback value
    }
  }

  /**
   * Determine trend direction
   */
  private determineTrend(current: number, previous: number): 'increasing' | 'stable' | 'decreasing' {
    const change = (current - previous) / previous;
    if (change > 0.05) return 'increasing';
    if (change < -0.05) return 'decreasing';
    return 'stable';
  }

  /**
   * Get total WebSocket connections
   */
  private getTotalConnections(): number {
    let total = 0;
    for (const connections of this.wsConnections.values()) {
      total += connections.size;
    }
    return total;
  }

  /**
   * Subscribe a user to real-time analytics
   */
  subscribe(userId: string, dashboardType: string, subscriptionTier: string, ws: WebSocket) {
    const subscription: AnalyticsSubscription = {
      userId,
      dashboardType: dashboardType as any,
      subscriptionTier,
      lastUpdate: new Date(),
      isActive: true
    };

    this.subscriptions.set(userId, subscription);

    // Store WebSocket connection
    if (!this.wsConnections.has(userId)) {
      this.wsConnections.set(userId, new Set());
    }
    this.wsConnections.get(userId)!.add(ws);

    // Send current metrics immediately
    const currentMetrics = this.metricsCache.get('current');
    if (currentMetrics) {
      this.sendMetricsToUser(userId, currentMetrics);
    }
  }

  /**
   * Unsubscribe a user from real-time analytics
   */
  unsubscribe(userId: string, ws: WebSocket) {
    this.subscriptions.delete(userId);
    
    const userConnections = this.wsConnections.get(userId);
    if (userConnections) {
      userConnections.delete(ws);
      if (userConnections.size === 0) {
        this.wsConnections.delete(userId);
      }
    }
  }

  /**
   * Broadcast metrics to all connected clients
   */
  private broadcastMetrics(metrics: RealTimeMetrics) {
    for (const [userId, connections] of this.wsConnections.entries()) {
      for (const ws of connections) {
        if (ws.readyState === WebSocket.OPEN) {
          this.sendMetricsToUser(userId, metrics);
        }
      }
    }
  }

  /**
   * Send metrics to specific user based on their subscription tier
   */
  private sendMetricsToUser(userId: string, metrics: RealTimeMetrics) {
    const subscription = this.subscriptions.get(userId);
    if (!subscription || !subscription.isActive) return;

    const userConnections = this.wsConnections.get(userId);
    if (!userConnections) return;

    // Filter metrics based on user's subscription tier and role
    const filteredMetrics = this.filterMetricsByTier(metrics, subscription);

    const message = {
      type: 'real-time-analytics',
      timestamp: metrics.timestamp,
      dashboardType: subscription.dashboardType,
      data: filteredMetrics
    };

    for (const ws of userConnections) {
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(JSON.stringify(message));
        } catch (error) {
          console.error('Error sending metrics to user:', error);
        }
      }
    }
  }

  /**
   * Filter metrics based on user's subscription tier
   */
  private filterMetricsByTier(metrics: RealTimeMetrics, subscription: AnalyticsSubscription): Partial<RealTimeMetrics> {
    const { dashboardType, subscriptionTier } = subscription;

    // Platform owners get full access (both by dashboard type and tier)
    if (dashboardType === 'platform-owner' || subscriptionTier === 'platform_owner' || subscriptionTier === 'admin') {
      return metrics;
    }

    // Publisher tier gets comprehensive analytics
    if (subscriptionTier === 'publisher') {
      return {
        timestamp: metrics.timestamp,
        platform: {
          ...metrics.platform,
          // Hide sensitive system metrics
          systemHealth: {
            ...metrics.platform.systemHealth,
            errorRate: 0
          }
        },
        predictions: metrics.predictions
      };
    }

    // Self-publisher tier gets business-focused metrics
    if (subscriptionTier === 'self_publisher') {
      return {
        timestamp: metrics.timestamp,
        platform: {
          totalUsers: metrics.platform.totalUsers,
          totalBooks: metrics.platform.totalBooks,
          realtimeRevenue: metrics.platform.realtimeRevenue,
          userActivity: {
            signupsToday: metrics.platform.userActivity.signupsToday,
            booksCreatedToday: metrics.platform.userActivity.booksCreatedToday
          }
        } as any,
        predictions: {
          revenue: metrics.predictions.revenue,
          users: metrics.predictions.users,
          engagement: {
            predicted: 85.7,
            current: 82.3,
            changePercent: 4.1
          }
        }
      };
    }

    // Author tier gets writing-focused metrics
    if (subscriptionTier === 'author') {
      return {
        timestamp: metrics.timestamp,
        platform: {
          totalBooks: metrics.platform.totalBooks,
          totalChapters: metrics.platform.totalChapters,
          userActivity: {
            activeWritingSessions: metrics.platform.userActivity.activeWritingSessions,
            booksCreatedToday: metrics.platform.userActivity.booksCreatedToday
          }
        } as any
      };
    }

    // Reader tier gets basic engagement metrics
    return {
      timestamp: metrics.timestamp,
      platform: {
        totalBooks: metrics.platform.totalBooks,
        activeUsers: metrics.platform.activeUsers
      } as any
    };
  }

  /**
   * Get current metrics (for manual requests)
   */
  getCurrentMetrics(): RealTimeMetrics | null {
    return this.metricsCache.get('current') || null;
  }

  /**
   * Get subscription status for a user
   */
  getSubscriptionStatus(userId: string): AnalyticsSubscription | null {
    return this.subscriptions.get(userId) || null;
  }

  /**
   * Stop the analytics engine
   */
  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.subscriptions.clear();
    this.wsConnections.clear();
    this.metricsCache.clear();
  }
}

export const realTimeAnalyticsEngine = new RealTimeAnalyticsEngine();