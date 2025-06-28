import { storage } from './storage';
import { sql } from 'drizzle-orm';
import { cacheService } from './cache-service';
import { db } from './db';

/**
 * Advanced Query Optimizer for BookBridge Platform
 * Provides optimized database queries with intelligent caching
 */
export class QueryOptimizer {
  
  /**
   * Get optimized user dashboard data with caching
   */
  async getUserDashboardData(userId: string): Promise<any> {
    const cacheKey = `dashboard:${userId}`;
    const cached = cacheService.getUser(userId, 'dashboard');
    
    if (cached) {
      return cached;
    }

    const startTime = Date.now();
    
    const result = await db.execute(sql`
      WITH user_books AS (
        SELECT 
          COUNT(*) as total_books,
          COUNT(CASE WHEN status = 'published' THEN 1 END) as published_books,
          COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as recent_books,
          MAX(updated_at) as last_activity
        FROM books 
        WHERE user_id = ${userId}
      ),
      user_chapters AS (
        SELECT 
          COUNT(c.id) as total_chapters,
          COALESCE(SUM(LENGTH(c.content)), 0) as total_word_count,
          COUNT(CASE WHEN c.created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as recent_chapters
        FROM chapters c
        JOIN books b ON b.id = c.book_id
        WHERE b.user_id = ${userId}
      ),
      user_achievements AS (
        SELECT 
          COUNT(*) as total_achievements,
          COUNT(CASE WHEN completed_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as recent_achievements
        FROM user_achievements 
        WHERE user_id = ${userId} AND completed_at IS NOT NULL
      )
      SELECT 
        (SELECT row_to_json(user_books) FROM user_books) as books_stats,
        (SELECT row_to_json(user_chapters) FROM user_chapters) as writing_stats,
        (SELECT row_to_json(user_achievements) FROM user_achievements) as achievement_stats
    `);

    const queryTime = Date.now() - startTime;
    
    const dashboardData = {
      booksStats: result.rows[0]?.books_stats || { total_books: 0, published_books: 0, recent_books: 0 },
      writingStats: result.rows[0]?.writing_stats || { total_chapters: 0, total_word_count: 0, recent_chapters: 0 },
      achievementStats: result.rows[0]?.achievement_stats || { total_achievements: 0, recent_achievements: 0 },
      queryTime,
      lastUpdated: new Date().toISOString()
    };

    // Cache for 10 minutes
    cacheService.setUser(userId, 'dashboard', dashboardData);
    
    console.log(`User dashboard query optimized: ${queryTime}ms for user ${userId}`);
    return dashboardData;
  }

  /**
   * Get optimized book collection with pagination and filtering
   */
  async getOptimizedBookCollection(userId: string, options: {
    limit?: number;
    offset?: number;
    status?: string;
    template?: string;
    sortBy?: 'recent' | 'title' | 'status';
  } = {}): Promise<any> {
    const { limit = 20, offset = 0, status, template, sortBy = 'recent' } = options;
    const cacheKey = `books:${userId}:${JSON.stringify(options)}`;
    
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    const startTime = Date.now();
    
    let whereClause = sql`WHERE b.user_id = ${userId}`;
    if (status) {
      whereClause = sql`${whereClause} AND b.status = ${status}`;
    }
    if (template) {
      whereClause = sql`${whereClause} AND b.template = ${template}`;
    }

    let orderClause = sql`ORDER BY b.updated_at DESC`;
    if (sortBy === 'title') {
      orderClause = sql`ORDER BY b.title ASC`;
    } else if (sortBy === 'status') {
      orderClause = sql`ORDER BY b.status, b.updated_at DESC`;
    }

    const result = await db.execute(sql`
      WITH book_data AS (
        SELECT 
          b.*,
          COUNT(c.id) as chapter_count,
          COALESCE(SUM(LENGTH(c.content)), 0) as total_word_count,
          MAX(c.updated_at) as last_chapter_update
        FROM books b
        LEFT JOIN chapters c ON c.book_id = b.id
        ${whereClause}
        GROUP BY b.id
        ${orderClause}
        LIMIT ${limit} OFFSET ${offset}
      ),
      total_count AS (
        SELECT COUNT(*) as total
        FROM books b
        ${whereClause}
      )
      SELECT 
        json_agg(book_data ORDER BY book_data.updated_at DESC) as books,
        (SELECT total FROM total_count) as total_count
      FROM book_data
    `);

    const queryTime = Date.now() - startTime;
    
    const bookCollection = {
      books: result.rows[0]?.books || [],
      totalCount: result.rows[0]?.total_count || 0,
      currentPage: Math.floor(offset / limit) + 1,
      totalPages: Math.ceil((result.rows[0]?.total_count || 0) / limit),
      queryTime,
      lastUpdated: new Date().toISOString()
    };

    // Cache for 5 minutes
    cacheService.set(cacheKey, bookCollection, 1000 * 60 * 5);
    
    console.log(`Book collection query optimized: ${queryTime}ms for ${bookCollection.books.length} books`);
    return bookCollection;
  }

  /**
   * Get optimized analytics data with intelligent aggregation
   */
  async getOptimizedAnalytics(userId: string, timeframe: '7d' | '30d' | '90d' = '30d'): Promise<any> {
    const cacheKey = `analytics:${userId}:${timeframe}`;
    const cached = cacheService.getAnalytics(cacheKey);
    
    if (cached) {
      return cached;
    }

    const startTime = Date.now();
    
    const intervalMap = {
      '7d': 7,
      '30d': 30,
      '90d': 90
    };
    const days = intervalMap[timeframe];

    const result = await db.execute(sql`
      WITH writing_activity AS (
        SELECT 
          DATE_TRUNC('day', c.created_at) as activity_date,
          COUNT(c.id) as chapters_created,
          COALESCE(SUM(LENGTH(c.content)), 0) as words_written
        FROM chapters c
        JOIN books b ON b.id = c.book_id
        WHERE b.user_id = ${userId} 
          AND c.created_at >= CURRENT_DATE - INTERVAL '${days} days'
        GROUP BY DATE_TRUNC('day', c.created_at)
        ORDER BY activity_date DESC
      ),
      book_progress AS (
        SELECT 
          b.status,
          COUNT(*) as count,
          AVG(LENGTH(COALESCE(c.content, ''))) as avg_chapter_length
        FROM books b
        LEFT JOIN chapters c ON c.book_id = b.id
        WHERE b.user_id = ${userId}
          AND b.created_at >= CURRENT_DATE - INTERVAL '${days} days'
        GROUP BY b.status
      ),
      productivity_metrics AS (
        SELECT 
          COUNT(DISTINCT DATE_TRUNC('day', c.created_at)) as active_days,
          COUNT(c.id) as total_chapters,
          COALESCE(SUM(LENGTH(c.content)), 0) as total_words,
          ROUND(COALESCE(SUM(LENGTH(c.content)), 0) / GREATEST(COUNT(DISTINCT DATE_TRUNC('day', c.created_at)), 1)) as avg_daily_words
        FROM chapters c
        JOIN books b ON b.id = c.book_id
        WHERE b.user_id = ${userId} 
          AND c.created_at >= CURRENT_DATE - INTERVAL '${days} days'
      )
      SELECT 
        (SELECT json_agg(writing_activity ORDER BY activity_date DESC) FROM writing_activity) as daily_activity,
        (SELECT json_agg(book_progress) FROM book_progress) as book_progress,
        (SELECT row_to_json(productivity_metrics) FROM productivity_metrics) as productivity_metrics
    `);

    const queryTime = Date.now() - startTime;
    
    const analyticsData = {
      dailyActivity: result.rows[0]?.daily_activity || [],
      bookProgress: result.rows[0]?.book_progress || [],
      productivityMetrics: result.rows[0]?.productivity_metrics || {
        active_days: 0,
        total_chapters: 0,
        total_words: 0,
        avg_daily_words: 0
      },
      timeframe,
      queryTime,
      lastUpdated: new Date().toISOString()
    };

    // Cache analytics for 15 minutes
    cacheService.setAnalytics(cacheKey, analyticsData);
    
    console.log(`Analytics query optimized: ${queryTime}ms for ${timeframe} timeframe`);
    return analyticsData;
  }

  /**
   * Get optimized tag recommendations with frequency analysis
   */
  async getOptimizedTagRecommendations(userId: string, contentType: string): Promise<any> {
    const cacheKey = `tags:recommendations:${userId}:${contentType}`;
    const cached = cacheService.get(cacheKey);
    
    if (cached) {
      return cached;
    }

    const startTime = Date.now();
    
    const result = await db.execute(sql`
      WITH user_tags AS (
        SELECT 
          t.name,
          t.category,
          t.color,
          COUNT(ct.tag_id) as usage_count,
          MAX(ct.created_at) as last_used
        FROM tags t
        JOIN content_tags ct ON ct.tag_id = t.id
        JOIN books b ON (
          (ct.content_type = 'book' AND ct.content_id = b.id) OR
          (ct.content_type = 'chapter' AND ct.content_id IN (
            SELECT c.id FROM chapters c WHERE c.book_id = b.id
          ))
        )
        WHERE b.user_id = ${userId}
        GROUP BY t.id, t.name, t.category, t.color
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
        WHERE ct.content_type = ${contentType}
        GROUP BY t.id, t.name, t.category, t.color
        ORDER BY COUNT(ct.tag_id) DESC
        LIMIT 20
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
        WHERE ct.content_type = ${contentType}
          AND ct.created_at >= CURRENT_DATE - INTERVAL '7 days'
        GROUP BY t.id, t.name, t.category, t.color
        ORDER BY COUNT(ct.tag_id) DESC
        LIMIT 15
      )
      SELECT 
        (SELECT json_agg(user_tags ORDER BY usage_count DESC, last_used DESC) FROM user_tags) as user_tags,
        (SELECT json_agg(popular_tags ORDER BY global_usage DESC) FROM popular_tags) as popular_tags,
        (SELECT json_agg(trending_tags ORDER BY recent_usage DESC) FROM trending_tags) as trending_tags
    `);

    const queryTime = Date.now() - startTime;
    
    const tagRecommendations = {
      userTags: result.rows[0]?.user_tags || [],
      popularTags: result.rows[0]?.popular_tags || [],
      trendingTags: result.rows[0]?.trending_tags || [],
      contentType,
      queryTime,
      lastUpdated: new Date().toISOString()
    };

    // Cache tag recommendations for 20 minutes
    cacheService.set(cacheKey, tagRecommendations, 1000 * 60 * 20);
    
    console.log(`Tag recommendations query optimized: ${queryTime}ms for ${contentType}`);
    return tagRecommendations;
  }

  /**
   * Clear user-specific cache when data changes
   */
  invalidateUserCache(userId: string, type?: 'dashboard' | 'books' | 'analytics' | 'tags'): void {
    if (type) {
      switch (type) {
        case 'dashboard':
          cacheService.deleteUser(userId, 'dashboard');
          break;
        case 'books':
          // Clear all book-related cache entries
          const booksCacheKeys = [`books:${userId}:`];
          booksCacheKeys.forEach(key => cacheService.delete(key));
          break;
        case 'analytics':
          ['7d', '30d', '90d'].forEach(timeframe => {
            cacheService.delete(`analytics:${userId}:${timeframe}`);
          });
          break;
        case 'tags':
          cacheService.delete(`tags:recommendations:${userId}:book`);
          cacheService.delete(`tags:recommendations:${userId}:chapter`);
          break;
      }
    } else {
      // Clear all user cache
      cacheService.deleteUser(userId);
    }
  }

  /**
   * Get cache performance statistics
   */
  getCacheStats(): any {
    return cacheService.getStats();
  }
}

export const queryOptimizer = new QueryOptimizer();