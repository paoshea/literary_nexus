/**
 * Database Performance Indexes Implementation
 * Apply critical indexes to improve query performance
 */

import { db } from './db';

// Critical performance indexes based on common query patterns
export const performanceIndexes = [
  // User-related performance indexes
  {
    name: 'idx_users_email_lookup',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_email_lookup ON users(email) WHERE email IS NOT NULL;',
    description: 'Fast user lookup by email for authentication'
  },
  {
    name: 'idx_users_subscription_tier',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_subscription_tier ON users(subscription_tier);',
    description: 'Query users by subscription tier for access control'
  },
  {
    name: 'idx_users_platform_role',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_platform_role ON users(platform_role, is_platform_admin);',
    description: 'Fast platform role and admin checks'
  },

  // Book and content indexes
  {
    name: 'idx_books_author_status',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_books_author_status ON books(author_user_id, status);',
    description: 'Author dashboard queries for book management'
  },
  {
    name: 'idx_books_published',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_books_published ON books(status, published_at) WHERE status = \'published\';',
    description: 'Fast retrieval of published books'
  },
  {
    name: 'idx_books_visibility_category',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_books_visibility_category ON books(visibility, category, genre) WHERE visibility = \'public\';',
    description: 'Public book browsing and categorization'
  },

  // Chapter and reading progress indexes
  {
    name: 'idx_chapters_book_order',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_chapters_book_order ON chapters(book_id, chapter_order);',
    description: 'Fast chapter navigation within books'
  },
  {
    name: 'idx_reading_progress_user_book',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_reading_progress_user_book ON reading_progress(user_id, book_id, last_read_at);',
    description: 'User reading history and progress tracking'
  },

  // Quote system indexes (critical for family quotes feature)
  {
    name: 'idx_quotes_user_created',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_quotes_user_created ON quotes(user_id, created_at DESC);',
    description: 'User quote history and timeline'
  },
  {
    name: 'idx_quotes_book_chapter',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_quotes_book_chapter ON quotes(book_id, chapter_id) WHERE book_id IS NOT NULL;',
    description: 'Book and chapter-specific quotes'
  },
  {
    name: 'idx_quotes_visibility_featured',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_quotes_visibility_featured ON quotes(visibility, is_featured, created_at DESC) WHERE visibility = \'public\';',
    description: 'Public and featured quote discovery'
  },

  // Notification system indexes
  {
    name: 'idx_notifications_user_unread',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read, created_at DESC);',
    description: 'Fast notification retrieval for users'
  },
  {
    name: 'idx_notifications_type_priority',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_notifications_type_priority ON notifications(notification_type, priority, created_at DESC);',
    description: 'System-wide notification management'
  },

  // Activity and analytics indexes
  {
    name: 'idx_activity_logs_user_date',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_activity_logs_user_date ON activity_logs(user_id, created_at DESC);',
    description: 'User activity tracking and analytics'
  },
  {
    name: 'idx_user_achievements_user_date',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_user_achievements_user_date ON user_achievements(user_id, achieved_at DESC);',
    description: 'User achievement history and gamification'
  },

  // Session and authentication indexes
  {
    name: 'idx_sessions_expire',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sessions_expire ON sessions(expire);',
    description: 'Session cleanup and maintenance'
  },
  {
    name: 'idx_password_reset_tokens_expiry',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_password_reset_tokens_expiry ON password_reset_tokens(expires_at, used) WHERE used = false;',
    description: 'Password reset token validation'
  },

  // Full-text search indexes
  {
    name: 'idx_books_title_search',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_books_title_search ON books USING gin(to_tsvector(\'english\', title));',
    description: 'Full-text search on book titles'
  },
  {
    name: 'idx_quotes_content_search',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_quotes_content_search ON quotes USING gin(to_tsvector(\'english\', content));',
    description: 'Full-text search on quote content'
  },

  // Organization and collaboration indexes
  {
    name: 'idx_organization_memberships_user',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_organization_memberships_user ON organization_memberships(user_id, role, is_active);',
    description: 'User organization membership queries'
  },
  {
    name: 'idx_collaboration_sessions_active',
    sql: 'CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_collaboration_sessions_active ON collaboration_sessions(is_active, scheduled_at) WHERE is_active = true;',
    description: 'Active collaboration session lookup'
  }
];

export async function applyPerformanceIndexes(): Promise<{
  applied: number;
  failed: number;
  errors: string[];
}> {
  console.log('🔧 Applying database performance indexes...');
  
  let applied = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const index of performanceIndexes) {
    try {
      console.log(`  Creating ${index.name}...`);
      await db.execute(index.sql);
      applied++;
      console.log(`  ✅ ${index.name}: ${index.description}`);
    } catch (error) {
      failed++;
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      
      // Skip if index already exists (common in production)
      if (errorMsg.includes('already exists')) {
        applied++;
        failed--;
        console.log(`  ✅ ${index.name}: Already exists`);
      } else {
        errors.push(`${index.name}: ${errorMsg}`);
        console.warn(`  ⚠️ ${index.name}: ${errorMsg}`);
      }
    }
  }

  console.log(`\n🚀 Database index optimization complete:`);
  console.log(`  Applied: ${applied}/${performanceIndexes.length} indexes`);
  console.log(`  Failed: ${failed} indexes`);
  
  if (errors.length > 0) {
    console.log(`  Errors encountered:`);
    errors.forEach(error => console.log(`    - ${error}`));
  }

  return { applied, failed, errors };
}

// Function to monitor index usage and effectiveness
export async function getIndexUsageStats() {
  try {
    const stats = await db.execute(`
      SELECT 
        schemaname,
        tablename,
        indexname,
        idx_tup_read,
        idx_tup_fetch,
        idx_scan
      FROM pg_stat_user_indexes 
      WHERE schemaname = 'public'
      ORDER BY idx_scan DESC, idx_tup_read DESC
      LIMIT 20;
    `);
    
    console.log('📊 Top 20 Database Index Usage Stats:');
    console.table(stats);
    
    return stats;
  } catch (error) {
    console.warn('Could not retrieve index usage stats:', error);
    return [];
  }
}