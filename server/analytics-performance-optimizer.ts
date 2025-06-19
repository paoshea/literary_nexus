import { db } from './storage';
import { sql } from 'drizzle-orm';

/**
 * Analytics Performance Optimizer
 * Adds database indexes and query optimization for analytics queries
 */
export class AnalyticsPerformanceOptimizer {

  async addAnalyticsIndexes(): Promise<void> {
    console.log('Adding database indexes for analytics performance...');
    
    try {
      // Index for user analytics queries
      await db.execute(sql`
        CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_subscription_tier_created 
        ON users(subscription_tier, created_at DESC)
      `);

      await db.execute(sql`
        CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_platform_role_active 
        ON users(platform_role, created_at DESC) 
        WHERE platform_role IS NOT NULL
      `);

      // Index for book analytics queries
      await db.execute(sql`
        CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_books_status_created 
        ON books(status, created_at DESC)
      `);

      await db.execute(sql`
        CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_books_template_user 
        ON books(template, user_id, created_at DESC)
      `);

      // Index for chapter analytics queries  
      await db.execute(sql`
        CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_chapters_book_created 
        ON chapters(book_id, created_at DESC)
      `);

      // Index for engagement analytics
      await db.execute(sql`
        CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_chapters_content_length 
        ON chapters(length(content), created_at DESC)
      `);

      console.log('Analytics database indexes created successfully');
    } catch (error) {
      console.error('Error creating analytics indexes:', error);
      // Don't throw - indexes might already exist
    }
  }

  async getOptimizedUserMetrics(): Promise<any> {
    const startTime = Date.now();
    
    const result = await db.execute(sql`
      WITH user_stats AS (
        SELECT 
          subscription_tier,
          COUNT(*) as user_count,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_users_30d,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as new_users_7d
        FROM users 
        GROUP BY subscription_tier
      ),
      engagement_stats AS (
        SELECT 
          COUNT(DISTINCT b.user_id) as active_authors,
          COUNT(b.id) as total_books,
          COUNT(c.id) as total_chapters,
          COALESCE(AVG(LENGTH(c.content)), 0) as avg_chapter_length
        FROM books b
        LEFT JOIN chapters c ON c.book_id = b.id
        WHERE b.created_at >= CURRENT_DATE - INTERVAL '90 days'
      )
      SELECT 
        (SELECT json_agg(user_stats) FROM user_stats) as user_distribution,
        (SELECT row_to_json(engagement_stats) FROM engagement_stats) as engagement_metrics
    `);

    const endTime = Date.now();
    console.log(`Optimized user metrics query completed in ${endTime - startTime}ms`);
    
    return {
      userDistribution: result.rows[0]?.user_distribution || [],
      engagementMetrics: result.rows[0]?.engagement_metrics || {},
      queryTime: endTime - startTime
    };
  }

  async getOptimizedRevenueMetrics(): Promise<any> {
    const startTime = Date.now();
    
    // Calculate revenue based on subscription tiers
    const tierPricing = {
      'reader': 4.99,
      'author': 12.99, 
      'self_publisher': 24.99,
      'publisher': 49.99
    };

    const result = await db.execute(sql`
      WITH monthly_revenue AS (
        SELECT 
          DATE_TRUNC('month', created_at) as month,
          subscription_tier,
          COUNT(*) as subscriber_count,
          CASE 
            WHEN subscription_tier = 'reader' THEN COUNT(*) * 4.99
            WHEN subscription_tier = 'author' THEN COUNT(*) * 12.99
            WHEN subscription_tier = 'self_publisher' THEN COUNT(*) * 24.99
            WHEN subscription_tier = 'publisher' THEN COUNT(*) * 49.99
            ELSE 0
          END as monthly_revenue
        FROM users 
        WHERE subscription_tier != 'free' 
          AND created_at >= CURRENT_DATE - INTERVAL '12 months'
        GROUP BY DATE_TRUNC('month', created_at), subscription_tier
        ORDER BY month DESC
      )
      SELECT 
        json_agg(monthly_revenue ORDER BY month DESC) as revenue_timeline,
        SUM(monthly_revenue) as total_revenue,
        COUNT(DISTINCT month) as active_months
      FROM monthly_revenue
    `);

    const endTime = Date.now();
    console.log(`Optimized revenue metrics query completed in ${endTime - startTime}ms`);

    return {
      revenueTimeline: result.rows[0]?.revenue_timeline || [],
      totalRevenue: result.rows[0]?.total_revenue || 0,
      activeMonths: result.rows[0]?.active_months || 0,
      queryTime: endTime - startTime
    };
  }

  async getOptimizedContentMetrics(): Promise<any> {
    const startTime = Date.now();
    
    const result = await db.execute(sql`
      WITH content_stats AS (
        SELECT 
          b.template,
          b.status,
          COUNT(b.id) as book_count,
          COUNT(c.id) as chapter_count,
          COALESCE(AVG(LENGTH(c.content)), 0) as avg_content_length,
          COUNT(CASE WHEN b.is_collaborative THEN 1 END) as collaborative_count
        FROM books b
        LEFT JOIN chapters c ON c.book_id = b.id
        GROUP BY b.template, b.status
      ),
      growth_stats AS (
        SELECT 
          DATE_TRUNC('week', created_at) as week,
          COUNT(*) as books_created
        FROM books
        WHERE created_at >= CURRENT_DATE - INTERVAL '12 weeks'
        GROUP BY DATE_TRUNC('week', created_at)
        ORDER BY week DESC
      )
      SELECT 
        (SELECT json_agg(content_stats) FROM content_stats) as content_breakdown,
        (SELECT json_agg(growth_stats ORDER BY week DESC) FROM growth_stats) as growth_timeline
    `);

    const endTime = Date.now();
    console.log(`Optimized content metrics query completed in ${endTime - startTime}ms`);

    return {
      contentBreakdown: result.rows[0]?.content_breakdown || [],
      growthTimeline: result.rows[0]?.growth_timeline || [],
      queryTime: endTime - startTime
    };
  }
}

export const analyticsPerformanceOptimizer = new AnalyticsPerformanceOptimizer();