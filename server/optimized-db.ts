import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { sql } from 'drizzle-orm';
import { cacheService } from './cache-service';

// Create direct database connection for optimized queries
const connection = neon(process.env.DATABASE_URL!);
const db = drizzle(connection);

/**
 * Optimized Database Operations with Intelligent Caching
 */
export class OptimizedDatabaseService {
  
  /**
   * Execute optimized query with automatic caching
   */
  async executeWithCache<T>(
    query: string,
    params: any[] = [],
    cacheKey?: string,
    ttl: number = 300000 // 5 minutes default
  ): Promise<T> {
    if (cacheKey) {
      const cached = cacheService.get(cacheKey);
      if (cached) {
        return cached;
      }
    }

    const startTime = Date.now();
    const result = await db.execute(sql.raw(query));
    const queryTime = Date.now() - startTime;

    console.log(`Optimized query executed in ${queryTime}ms: ${query.substring(0, 100)}...`);

    if (cacheKey && result) {
      cacheService.set(cacheKey, result, ttl);
    }

    return result as T;
  }

  /**
   * Get optimized user dashboard metrics
   */
  async getUserDashboardMetrics(userId: string): Promise<any> {
    const cacheKey = `dashboard_metrics:${userId}`;
    
    const query = `
      WITH user_books AS (
        SELECT 
          COUNT(*) as total_books,
          COUNT(CASE WHEN status = 'published' THEN 1 END) as published_books,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as recent_books,
          MAX(updated_at) as last_activity
        FROM books 
        WHERE user_id = $1
      ),
      user_writing AS (
        SELECT 
          COUNT(c.id) as total_chapters,
          COALESCE(SUM(LENGTH(c.content)), 0) as total_words,
          COUNT(CASE WHEN c.created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_chapters
        FROM chapters c
        JOIN books b ON b.id = c.book_id
        WHERE b.user_id = $1
      ),
      user_engagement AS (
        SELECT 
          COUNT(CASE WHEN ua.completed_at IS NOT NULL THEN 1 END) as achievements_earned,
          COUNT(CASE WHEN ua.completed_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as recent_achievements
        FROM user_achievements ua
        WHERE ua.user_id = $1
      )
      SELECT 
        json_build_object(
          'books', (SELECT row_to_json(user_books) FROM user_books),
          'writing', (SELECT row_to_json(user_writing) FROM user_writing),
          'engagement', (SELECT row_to_json(user_engagement) FROM user_engagement)
        ) as dashboard_data
    `;

    const result = await this.executeWithCache(
      query,
      [userId],
      cacheKey,
      600000 // 10 minutes
    );

    return (result as any).rows?.[0]?.dashboard_data || {};
  }

  /**
   * Get optimized book collection with pagination
   */
  async getOptimizedBookCollection(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      status?: string;
      template?: string;
      sortBy?: 'recent' | 'title' | 'status';
    } = {}
  ): Promise<any> {
    const { limit = 20, offset = 0, status, template, sortBy = 'recent' } = options;
    const cacheKey = `books:${userId}:${JSON.stringify(options)}`;

    let whereClause = 'WHERE b.user_id = $1';
    const params = [userId];
    let paramIndex = 2;

    if (status) {
      whereClause += ` AND b.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (template) {
      whereClause += ` AND b.template = $${paramIndex}`;
      params.push(template);
      paramIndex++;
    }

    let orderClause = 'ORDER BY b.updated_at DESC';
    if (sortBy === 'title') {
      orderClause = 'ORDER BY b.title ASC';
    } else if (sortBy === 'status') {
      orderClause = 'ORDER BY b.status, b.updated_at DESC';
    }

    const query = `
      WITH book_data AS (
        SELECT 
          b.*,
          COUNT(c.id) as chapter_count,
          COALESCE(SUM(LENGTH(c.content)), 0) as word_count,
          MAX(c.updated_at) as last_chapter_update
        FROM books b
        LEFT JOIN chapters c ON c.book_id = b.id
        ${whereClause}
        GROUP BY b.id
        ${orderClause}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      ),
      total_count AS (
        SELECT COUNT(*) as total
        FROM books b
        ${whereClause}
      )
      SELECT 
        json_build_object(
          'books', (SELECT json_agg(book_data ORDER BY book_data.updated_at DESC) FROM book_data),
          'total_count', (SELECT total FROM total_count),
          'current_page', ${Math.floor(offset / limit) + 1},
          'total_pages', CEIL((SELECT total FROM total_count)::float / ${limit})
        ) as collection_data
    `;

    params.push(limit.toString(), offset.toString());

    const result = await this.executeWithCache(
      query,
      params,
      cacheKey,
      300000 // 5 minutes
    );

    return (result as any).rows?.[0]?.collection_data || { books: [], total_count: 0 };
  }

  /**
   * Get optimized writing analytics
   */
  async getWritingAnalytics(userId: string, timeframe: '7d' | '30d' | '90d' = '30d'): Promise<any> {
    const cacheKey = `analytics:writing:${userId}:${timeframe}`;
    
    const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;

    const query = `
      WITH daily_activity AS (
        SELECT 
          DATE_TRUNC('day', c.created_at)::date as activity_date,
          COUNT(c.id) as chapters_created,
          COALESCE(SUM(LENGTH(c.content)), 0) as words_written
        FROM chapters c
        JOIN books b ON b.id = c.book_id
        WHERE b.user_id = $1 
          AND c.created_at >= CURRENT_DATE - INTERVAL '${days} days'
        GROUP BY DATE_TRUNC('day', c.created_at)::date
        ORDER BY activity_date DESC
      ),
      productivity_summary AS (
        SELECT 
          COUNT(DISTINCT DATE_TRUNC('day', c.created_at)) as active_days,
          COUNT(c.id) as total_chapters,
          COALESCE(SUM(LENGTH(c.content)), 0) as total_words,
          ROUND(COALESCE(SUM(LENGTH(c.content)), 0) / GREATEST(COUNT(DISTINCT DATE_TRUNC('day', c.created_at)), 1)) as avg_daily_words
        FROM chapters c
        JOIN books b ON b.id = c.book_id
        WHERE b.user_id = $1 
          AND c.created_at >= CURRENT_DATE - INTERVAL '${days} days'
      ),
      book_progress AS (
        SELECT 
          b.status,
          COUNT(*) as count,
          COALESCE(AVG(LENGTH(c.content)), 0) as avg_chapter_length
        FROM books b
        LEFT JOIN chapters c ON c.book_id = b.id
        WHERE b.user_id = $1
          AND b.created_at >= CURRENT_DATE - INTERVAL '${days} days'
        GROUP BY b.status
      )
      SELECT 
        json_build_object(
          'daily_activity', (SELECT json_agg(daily_activity ORDER BY activity_date DESC) FROM daily_activity),
          'productivity', (SELECT row_to_json(productivity_summary) FROM productivity_summary),
          'book_progress', (SELECT json_agg(book_progress) FROM book_progress),
          'timeframe', '${timeframe}'
        ) as analytics_data
    `;

    const result = await this.executeWithCache(
      query,
      [userId],
      cacheKey,
      900000 // 15 minutes
    );

    return (result as any).rows?.[0]?.analytics_data || {};
  }

  /**
   * Get optimized platform analytics for Platform Owner
   */
  async getPlatformAnalytics(): Promise<any> {
    const cacheKey = 'platform_analytics';

    const query = `
      WITH user_metrics AS (
        SELECT 
          subscription_tier,
          COUNT(*) as user_count,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as new_users_30d,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as new_users_7d
        FROM users 
        GROUP BY subscription_tier
      ),
      content_metrics AS (
        SELECT 
          COUNT(DISTINCT b.id) as total_books,
          COUNT(DISTINCT c.id) as total_chapters,
          COUNT(DISTINCT b.user_id) as active_authors,
          COALESCE(AVG(LENGTH(c.content)), 0) as avg_chapter_length
        FROM books b
        LEFT JOIN chapters c ON c.book_id = b.id
        WHERE b.created_at >= CURRENT_DATE - INTERVAL '90 days'
      ),
      engagement_metrics AS (
        SELECT 
          COUNT(*) as total_achievements,
          COUNT(CASE WHEN completed_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as recent_achievements,
          COUNT(DISTINCT user_id) as active_achievers
        FROM user_achievements
        WHERE completed_at IS NOT NULL
      )
      SELECT 
        json_build_object(
          'users', (SELECT json_agg(user_metrics) FROM user_metrics),
          'content', (SELECT row_to_json(content_metrics) FROM content_metrics),
          'engagement', (SELECT row_to_json(engagement_metrics) FROM engagement_metrics),
          'last_updated', NOW()
        ) as platform_data
    `;

    const result = await this.executeWithCache(
      query,
      [],
      cacheKey,
      1800000 // 30 minutes
    );

    return (result as any).rows?.[0]?.platform_data || {};
  }

  /**
   * Get optimized tag recommendations
   */
  async getTagRecommendations(userId: string, contentType: string = 'book'): Promise<any> {
    const cacheKey = `tags:recommendations:${userId}:${contentType}`;

    const query = `
      WITH user_tags AS (
        SELECT 
          t.name,
          t.category,
          t.color,
          COUNT(ct.tag_id) as usage_count,
          MAX(ct.created_at) as last_used,
          'personal' as recommendation_type
        FROM tags t
        JOIN content_tags ct ON ct.tag_id = t.id
        JOIN books b ON (
          (ct.content_type = 'book' AND ct.content_id = b.id) OR
          (ct.content_type = 'chapter' AND ct.content_id IN (
            SELECT c.id FROM chapters c WHERE c.book_id = b.id
          ))
        )
        WHERE b.user_id = $1
        GROUP BY t.id, t.name, t.category, t.color
        ORDER BY usage_count DESC, last_used DESC
        LIMIT 10
      ),
      trending_tags AS (
        SELECT 
          t.name,
          t.category,
          t.color,
          COUNT(ct.tag_id) as recent_usage,
          'trending' as recommendation_type
        FROM tags t
        JOIN content_tags ct ON ct.tag_id = t.id
        WHERE ct.content_type = $2
          AND ct.created_at >= CURRENT_DATE - INTERVAL '7 days'
        GROUP BY t.id, t.name, t.category, t.color
        ORDER BY recent_usage DESC
        LIMIT 15
      ),
      popular_tags AS (
        SELECT 
          t.name,
          t.category,
          t.color,
          COUNT(ct.tag_id) as global_usage,
          'popular' as recommendation_type
        FROM tags t
        JOIN content_tags ct ON ct.tag_id = t.id
        WHERE ct.content_type = $2
        GROUP BY t.id, t.name, t.category, t.color
        ORDER BY global_usage DESC
        LIMIT 20
      )
      SELECT 
        json_build_object(
          'user_tags', (SELECT json_agg(user_tags) FROM user_tags),
          'trending_tags', (SELECT json_agg(trending_tags) FROM trending_tags),
          'popular_tags', (SELECT json_agg(popular_tags) FROM popular_tags),
          'content_type', $2
        ) as tag_data
    `;

    const result = await this.executeWithCache(
      query,
      [userId, contentType],
      cacheKey,
      1200000 // 20 minutes
    );

    return (result as any).rows?.[0]?.tag_data || {};
  }

  /**
   * Clear cache for specific user or pattern
   */
  invalidateCache(pattern: string): void {
    // Clear cache entries matching pattern
    if (pattern.includes('user:')) {
      const userId = pattern.split(':')[1];
      cacheService.deleteUser(userId);
    } else {
      cacheService.delete(pattern);
    }
  }

  /**
   * Get cache performance statistics
   */
  getCacheStats(): any {
    return cacheService.getStats();
  }
}

export const optimizedDbService = new OptimizedDatabaseService();