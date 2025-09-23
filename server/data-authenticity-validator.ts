import { db } from "./db";
import { 
  qaSessions, qaParticipants, qaMessages, qaQuestions, 
  forumPosts, forumReplies, books, users, bookClubs, bookClubMemberships,
  readingProgress, bookReviews
} from "../shared/schema";
import { eq, count, sql, and, gte } from "drizzle-orm";

interface ValidationResult {
  isValid: boolean;
  issues: string[];
  metrics: {
    totalUsers: number;
    activeQASessions: number;
    forumPosts: number;
    bookClubs: number;
    realDataPercentage: number;
  };
}

export class DataAuthenticityValidator {
  
  /**
   * Comprehensive validation of all platform data authenticity
   */
  async validatePlatformDataAuthenticity(): Promise<ValidationResult> {
    const issues: string[] = [];
    let isValid = true;
    
    try {
      console.log('🔍 Starting comprehensive data authenticity validation...');
      
      // 1. Validate User Data Authenticity
      const userValidation = await this.validateUserData();
      if (!userValidation.isValid) {
        issues.push(...userValidation.issues);
        isValid = false;
      }
      
      // 2. Validate Q&A Sessions Data
      const qaValidation = await this.validateQASessionsData();
      if (!qaValidation.isValid) {
        issues.push(...qaValidation.issues);
        isValid = false;
      }
      
      // 3. Validate Community Forum Data
      const forumValidation = await this.validateForumData();
      if (!forumValidation.isValid) {
        issues.push(...forumValidation.issues);
        isValid = false;
      }
      
      // 4. Validate Book Content Authenticity
      const bookValidation = await this.validateBookData();
      if (!bookValidation.isValid) {
        issues.push(...bookValidation.issues);
        isValid = false;
      }
      
      // 5. Validate Book Clubs Community Data
      const clubValidation = await this.validateBookClubsData();
      if (!clubValidation.isValid) {
        issues.push(...clubValidation.issues);
        isValid = false;
      }
      
      // 6. Calculate platform metrics
      const metrics = await this.calculatePlatformMetrics();
      
      console.log(`✅ Data authenticity validation completed. Valid: ${isValid}, Issues: ${issues.length}`);
      
      return {
        isValid,
        issues,
        metrics
      };
      
    } catch (error) {
      console.error('❌ Error during data authenticity validation:', error);
      return {
        isValid: false,
        issues: [`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
        metrics: { totalUsers: 0, activeQASessions: 0, forumPosts: 0, bookClubs: 0, realDataPercentage: 0 }
      };
    }
  }
  
  /**
   * Validate user data for authenticity and consistency
   */
  private async validateUserData(): Promise<{ isValid: boolean; issues: string[] }> {
    const issues: string[] = [];
    
    // Check for placeholder/test users
    const [testUsers] = await db
      .select({ count: count() })
      .from(users)
      .where(sql`LOWER(${users.email}) LIKE '%test%' OR LOWER(${users.email}) LIKE '%example%' OR LOWER(${users.email}) LIKE '%placeholder%'`);
    
    if (testUsers.count > 0) {
      issues.push(`Found ${testUsers.count} test/placeholder user accounts`);
    }
    
    // Check for users without proper subscription data
    const [usersWithoutSub] = await db
      .select({ count: count() })
      .from(users)
      .where(sql`${users.subscriptionTier} IS NULL OR ${users.subscriptionTier} = ''`);
    
    if (usersWithoutSub.count > 0) {
      issues.push(`Found ${usersWithoutSub.count} users without subscription tier data`);
    }
    
    return { isValid: issues.length === 0, issues };
  }
  
  /**
   * Validate Q&A sessions for real community engagement
   */
  private async validateQASessionsData(): Promise<{ isValid: boolean; issues: string[] }> {
    const issues: string[] = [];
    
    // Check for sessions with placeholder content
    const placeholderSessions = await db
      .select({ id: qaSessions.id, title: qaSessions.title })
      .from(qaSessions)
      .where(sql`LOWER(${qaSessions.title}) LIKE '%sample%' OR LOWER(${qaSessions.title}) LIKE '%test%' OR LOWER(${qaSessions.description}) LIKE '%placeholder%'`);
    
    if (placeholderSessions.length > 0) {
      issues.push(`Found ${placeholderSessions.length} Q&A sessions with placeholder content`);
    }
    
    // Check for sessions without real questions
    const [sessionsWithoutQuestions] = await db
      .select({ count: count() })
      .from(qaSessions)
      .where(sql`${qaSessions.status} = 'ended' AND ${qaSessions.id} NOT IN (SELECT DISTINCT ${qaQuestions.sessionId} FROM ${qaQuestions})`);
    
    if (sessionsWithoutQuestions.count > 0) {
      issues.push(`Found ${sessionsWithoutQuestions.count} ended sessions without community questions`);
    }
    
    // Validate real-time message authenticity
    const suspiciousMessages = await db
      .select({ count: count() })
      .from(qaMessages)
      .where(sql`LOWER(${qaMessages.content}) LIKE '%lorem%' OR LOWER(${qaMessages.content}) LIKE '%test message%' OR ${qaMessages.content} = ''`);
    
    if (suspiciousMessages[0].count > 0) {
      issues.push(`Found ${suspiciousMessages[0].count} suspicious/placeholder Q&A messages`);
    }
    
    return { isValid: issues.length === 0, issues };
  }
  
  /**
   * Validate forum data for authentic community discussions
   */
  private async validateForumData(): Promise<{ isValid: boolean; issues: string[] }> {
    const issues: string[] = [];
    
    // Check for placeholder forum posts
    const placeholderPosts = await db
      .select({ count: count() })
      .from(forumPosts)
      .where(sql`LOWER(${forumPosts.title}) LIKE '%sample%' OR LOWER(${forumPosts.title}) LIKE '%test%' OR LOWER(${forumPosts.content}) LIKE '%lorem%'`);
    
    if (placeholderPosts[0].count > 0) {
      issues.push(`Found ${placeholderPosts[0].count} forum posts with placeholder content`);
    }
    
    // Check for posts without community engagement
    const [postsWithoutReplies] = await db
      .select({ count: count() })
      .from(forumPosts)
      .where(sql`${forumPosts.replyCount} = 0 AND ${forumPosts.createdAt} < NOW() - INTERVAL '7 days'`);
    
    if (postsWithoutReplies.count > 5) {
      issues.push(`Found ${postsWithoutReplies.count} old posts without community replies (low engagement indicator)`);
    }
    
    return { isValid: issues.length === 0, issues };
  }
  
  /**
   * Validate book content for authenticity
   */
  private async validateBookData(): Promise<{ isValid: boolean; issues: string[] }> {
    const issues: string[] = [];
    
    // Check for books with placeholder titles or content
    const placeholderBooks = await db
      .select({ count: count() })
      .from(books)
      .where(sql`LOWER(${books.title}) LIKE '%sample%' OR LOWER(${books.title}) LIKE '%test%' OR LOWER(${books.description}) LIKE '%lorem%'`);
    
    if (placeholderBooks[0].count > 0) {
      issues.push(`Found ${placeholderBooks[0].count} books with placeholder content`);
    }
    
    return { isValid: issues.length === 0, issues };
  }
  
  /**
   * Validate book clubs for real community activity
   */
  private async validateBookClubsData(): Promise<{ isValid: boolean; issues: string[] }> {
    const issues: string[] = [];
    
    // Check for clubs without real activity
    const [inactiveClubs] = await db
      .select({ count: count() })
      .from(bookClubs)
      .where(sql`NOT EXISTS(SELECT 1 FROM ${bookClubMemberships} WHERE club_id = ${bookClubs.id} AND is_active = true) OR ${bookClubs.status} = 'inactive'`);
    
    if (inactiveClubs.count > 0) {
      issues.push(`Found ${inactiveClubs.count} inactive book clubs (need community engagement)`);
    }
    
    return { isValid: issues.length === 0, issues };
  }
  
  /**
   * Calculate comprehensive platform metrics
   */
  private async calculatePlatformMetrics() {
    const [totalUsers] = await db.select({ count: count() }).from(users);
    const [activeQASessions] = await db.select({ count: count() }).from(qaSessions)
      .where(sql`${qaSessions.status} IN ('scheduled', 'live')`);
    const [forumPostsCount] = await db.select({ count: count() }).from(forumPosts);
    const [bookClubsCount] = await db.select({ count: count() }).from(bookClubs)
      .where(sql`${bookClubs.status} = 'active'`);
    
    // Calculate real data percentage (estimate based on content analysis)
    const [realQASessions] = await db.select({ count: count() }).from(qaSessions)
      .where(sql`NOT (LOWER(${qaSessions.title}) LIKE '%sample%' OR LOWER(${qaSessions.title}) LIKE '%test%')`);
    const [realForumPosts] = await db.select({ count: count() }).from(forumPosts)
      .where(sql`NOT (LOWER(${forumPosts.title}) LIKE '%sample%' OR LOWER(${forumPosts.content}) LIKE '%lorem%')`);
    
    const totalContent = activeQASessions.count + forumPostsCount.count;
    const realContent = realQASessions.count + realForumPosts.count;
    const realDataPercentage = totalContent > 0 ? Math.round((realContent / totalContent) * 100) : 100;
    
    return {
      totalUsers: totalUsers.count,
      activeQASessions: activeQASessions.count,
      forumPosts: forumPostsCount.count,
      bookClubs: bookClubsCount.count,
      realDataPercentage
    };
  }
  
  /**
   * Generate detailed platform health report
   */
  async generatePlatformHealthReport(): Promise<{
    status: 'excellent' | 'good' | 'needs_attention' | 'critical';
    score: number;
    summary: string;
    recommendations: string[];
  }> {
    const validation = await this.validatePlatformDataAuthenticity();
    
    let score = 100;
    const recommendations: string[] = [];
    
    // Deduct points for issues
    score -= validation.issues.length * 10;
    
    // Adjust score based on real data percentage
    if (validation.metrics.realDataPercentage < 80) {
      score -= (80 - validation.metrics.realDataPercentage);
      recommendations.push('Increase authentic community content to improve platform credibility');
    }
    
    // Check community engagement levels
    if (validation.metrics.forumPosts < 10) {
      score -= 10;
      recommendations.push('Promote more community forum discussions');
    }
    
    if (validation.metrics.activeQASessions < 3) {
      score -= 10;
      recommendations.push('Schedule more author Q&A sessions to increase engagement');
    }
    
    // Determine status
    let status: 'excellent' | 'good' | 'needs_attention' | 'critical';
    if (score >= 90) status = 'excellent';
    else if (score >= 75) status = 'good';
    else if (score >= 50) status = 'needs_attention';
    else status = 'critical';
    
    const summary = `Platform data authenticity score: ${score}/100. ${validation.metrics.realDataPercentage}% authentic content with ${validation.metrics.totalUsers} users and ${validation.metrics.activeQASessions} active Q&A sessions.`;
    
    return { status, score, summary, recommendations };
  }
}

// Export singleton instance
export const dataValidator = new DataAuthenticityValidator();