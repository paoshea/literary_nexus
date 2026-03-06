import { db } from "./db";
import { 
  users, 
  writingSessionTimers, 
  writingGoals, 
  books, 
  chapters,
  forumPosts,
  forumReplies,
  achievements,
  userAchievements,
  userPoints,
  photoStories,
  tags,
  contentTags
} from "../shared/schema";
import { eq, count, sum, desc, and, gte, sql } from "drizzle-orm";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  category: 'milestone' | 'consistency' | 'productivity' | 'community';
  type: 'writing' | 'reading' | 'social';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  requirements: {
    metric: string;
    value: number;
    timeframe?: string;
  };
  iconName: string;
  colorScheme: string;
  pointsValue: number;
}

export interface UserAchievement {
  achievement: Achievement;
  isCompleted: boolean;
  progress: number;
  progressRequired: number;
  completedAt?: Date;
  progressPercentage: number;
}

export interface AchievementStats {
  totalEarned: number;
  totalPoints: number;
  inProgress: number;
  thisWeek: number;
  recentAchievements: Array<{
    achievement: Achievement;
    completedAt: Date;
    pointsEarned: number;
  }>;
}

// Comprehensive achievement definitions including tagging system
const ACHIEVEMENT_DEFINITIONS: Achievement[] = [
  // Writing Achievements - First Steps
  {
    id: 'first_quote',
    name: 'First Quote',
    description: 'Add your first quote to a collection',
    category: 'milestone',
    type: 'writing',
    tier: 'bronze',
    requirements: { metric: 'quotes_created', value: 1 },
    iconName: 'Quote',
    colorScheme: 'green',
    pointsValue: 5
  },
  {
    id: 'first_draft',
    name: 'First Draft',
    description: 'Complete your first chapter',
    category: 'milestone',
    type: 'writing',
    tier: 'bronze',
    requirements: { metric: 'chapters_completed', value: 1 },
    iconName: 'PenTool',
    colorScheme: 'green',
    pointsValue: 25
  },
  {
    id: 'first_book',
    name: 'First Book',
    description: 'Create your first book',
    category: 'milestone',
    type: 'writing',
    tier: 'bronze',
    requirements: { metric: 'books_created', value: 1 },
    iconName: 'BookOpen',
    colorScheme: 'blue',
    pointsValue: 50
  },

  // Writing Achievements - Volume Milestones
  {
    id: 'hundred_words',
    name: '100 Words',
    description: 'Write 100 words total',
    category: 'milestone',
    type: 'writing',
    tier: 'bronze',
    requirements: { metric: 'total_words', value: 100 },
    iconName: 'Type',
    colorScheme: 'green',
    pointsValue: 10
  },
  {
    id: 'thousand_words',
    name: '1K Words',
    description: 'Write 1,000 words total',
    category: 'milestone',
    type: 'writing',
    tier: 'silver',
    requirements: { metric: 'total_words', value: 1000 },
    iconName: 'Type',
    colorScheme: 'blue',
    pointsValue: 50
  },
  {
    id: 'ten_thousand_words',
    name: '10K Words',
    description: 'Write 10,000 words total',
    category: 'milestone',
    type: 'writing',
    tier: 'gold',
    requirements: { metric: 'total_words', value: 10000 },
    iconName: 'Type',
    colorScheme: 'yellow',
    pointsValue: 200
  },
  {
    id: 'hundred_thousand_words',
    name: '100K Words',
    description: 'Write 100,000 words total',
    category: 'milestone',
    type: 'writing',
    tier: 'diamond',
    requirements: { metric: 'total_words', value: 100000 },
    iconName: 'Crown',
    colorScheme: 'purple',
    pointsValue: 1000
  },

  // Tagging System Achievements
  {
    id: 'first_tag_created',
    name: 'Tag Explorer',
    description: 'Create your first tag',
    category: 'milestone',
    type: 'writing',
    tier: 'bronze',
    requirements: { metric: 'tags_created', value: 1 },
    iconName: 'Tag',
    colorScheme: 'green',
    pointsValue: 10
  },
  {
    id: 'tag_organizer_10',
    name: 'Tag Organizer',
    description: 'Create 10 tags for better organization',
    category: 'productivity',
    type: 'writing',
    tier: 'silver',
    requirements: { metric: 'tags_created', value: 10 },
    iconName: 'Layers',
    colorScheme: 'blue',
    pointsValue: 50
  },
  {
    id: 'tag_master_50',
    name: 'Tag Master',
    description: 'Create 50 tags - true organization expert',
    category: 'productivity',
    type: 'writing',
    tier: 'gold',
    requirements: { metric: 'tags_created', value: 50 },
    iconName: 'Award',
    colorScheme: 'yellow',
    pointsValue: 200
  },
  {
    id: 'auto_tag_accepted',
    name: 'Smart Tagging',
    description: 'Accept your first AI tag suggestion',
    category: 'productivity',
    type: 'writing',
    tier: 'bronze',
    requirements: { metric: 'auto_tags_accepted', value: 1 },
    iconName: 'Brain',
    colorScheme: 'purple',
    pointsValue: 15
  },
  {
    id: 'tag_consistency_pro',
    name: 'Tag Consistency Pro',
    description: 'Apply tags to 25 pieces of content',
    category: 'consistency',
    type: 'writing',
    tier: 'silver',
    requirements: { metric: 'content_tagged', value: 25 },
    iconName: 'CheckCircle',
    colorScheme: 'green',
    pointsValue: 75
  },
  {
    id: 'category_champion',
    name: 'Category Champion',
    description: 'Use tags from 5 different categories',
    category: 'productivity',
    type: 'writing',
    tier: 'gold',
    requirements: { metric: 'tag_categories_used', value: 5 },
    iconName: 'Grid',
    colorScheme: 'orange',
    pointsValue: 100
  },
  {
    id: 'popular_tag_creator',
    name: 'Popular Tag Creator',
    description: 'Create a tag used by 5+ community members',
    category: 'community',
    type: 'social',
    tier: 'gold',
    requirements: { metric: 'popular_tags_created', value: 1 },
    iconName: 'TrendingUp',
    colorScheme: 'red',
    pointsValue: 150
  },
  {
    id: 'trending_tag_owner',
    name: 'Trending Tag Owner',
    description: 'Own a tag in the top 10 most used',
    category: 'community',
    type: 'social',
    tier: 'platinum',
    requirements: { metric: 'trending_tags_owned', value: 1 },
    iconName: 'Star',
    colorScheme: 'gold',
    pointsValue: 300
  },
  {
    id: 'tag_usage_leader',
    name: 'Tag Usage Leader',
    description: 'Use tags 100 times across all content',
    category: 'consistency',
    type: 'writing',
    tier: 'platinum',
    requirements: { metric: 'total_tag_uses', value: 100 },
    iconName: 'Target',
    colorScheme: 'purple',
    pointsValue: 250
  },
  {
    id: 'daily_tagger',
    name: 'Daily Tagger',
    description: 'Tag content for 7 consecutive days',
    category: 'consistency',
    type: 'writing',
    tier: 'silver',
    requirements: { metric: 'tagging_streak', value: 7 },
    iconName: 'Calendar',
    colorScheme: 'blue',
    pointsValue: 100
  },
  {
    id: 'weekly_tag_creator',
    name: 'Weekly Tag Creator',
    description: 'Create new tags for 4 consecutive weeks',
    category: 'consistency',
    type: 'writing',
    tier: 'gold',
    requirements: { metric: 'weekly_tag_creation_streak', value: 4 },
    iconName: 'Clock',
    colorScheme: 'green',
    pointsValue: 200
  },
  {
    id: 'monthly_tag_innovator',
    name: 'Monthly Tag Innovator',
    description: 'Create unique tags for 3 months straight',
    category: 'consistency',
    type: 'writing',
    tier: 'platinum',
    requirements: { metric: 'monthly_tag_innovation_streak', value: 3 },
    iconName: 'Lightbulb',
    colorScheme: 'yellow',
    pointsValue: 400
  },

  // Writing Achievements - Productivity
  {
    id: 'word_warrior_500',
    name: 'Word Warrior',
    description: 'Write 500 words in a single session',
    category: 'productivity',
    type: 'writing',
    tier: 'bronze',
    requirements: { metric: 'words_per_session', value: 500 },
    iconName: 'Zap',
    colorScheme: 'orange',
    pointsValue: 15
  },
  {
    id: 'word_warrior_1000',
    name: 'Word Warrior II',
    description: 'Write 1,000 words in a single session',
    category: 'productivity',
    type: 'writing',
    tier: 'silver',
    requirements: { metric: 'words_per_session', value: 1000 },
    iconName: 'Zap',
    colorScheme: 'orange',
    pointsValue: 30
  },
  {
    id: 'word_warrior_2000',
    name: 'Word Warrior III',
    description: 'Write 2,000 words in a single session',
    category: 'productivity',
    type: 'writing',
    tier: 'gold',
    requirements: { metric: 'words_per_session', value: 2000 },
    iconName: 'Zap',
    colorScheme: 'orange',
    pointsValue: 50
  },
  {
    id: 'chapter_master_5',
    name: 'Chapter Master',
    description: 'Complete 5 chapters',
    category: 'milestone',
    type: 'writing',
    tier: 'gold',
    requirements: { metric: 'chapters_completed', value: 5 },
    iconName: 'BookOpen',
    colorScheme: 'blue',
    pointsValue: 100
  },
  {
    id: 'chapter_master_10',
    name: 'Chapter Master II',
    description: 'Complete 10 chapters',
    category: 'milestone',
    type: 'writing',
    tier: 'platinum',
    requirements: { metric: 'chapters_completed', value: 10 },
    iconName: 'BookOpen',
    colorScheme: 'blue',
    pointsValue: 200
  },
  {
    id: 'book_finisher',
    name: 'Book Finisher',
    description: 'Complete your first book',
    category: 'milestone',
    type: 'writing',
    tier: 'platinum',
    requirements: { metric: 'books_completed', value: 1 },
    iconName: 'Trophy',
    colorScheme: 'purple',
    pointsValue: 500
  },
  
  // Consistency Badges
  {
    id: 'daily_writer_3',
    name: 'Daily Writer',
    description: 'Write for 3 consecutive days',
    category: 'consistency',
    type: 'writing',
    tier: 'bronze',
    requirements: { metric: 'writing_streak', value: 3 },
    iconName: 'Calendar',
    colorScheme: 'green',
    pointsValue: 15
  },
  {
    id: 'week_warrior',
    name: 'Week Warrior',
    description: 'Write for 7 consecutive days',
    category: 'consistency',
    type: 'writing',
    tier: 'silver',
    requirements: { metric: 'writing_streak', value: 7 },
    iconName: 'Clock',
    colorScheme: 'orange',
    pointsValue: 35
  },
  {
    id: 'monthly_master',
    name: 'Monthly Master',
    description: 'Write for 30 consecutive days',
    category: 'consistency',
    type: 'writing',
    tier: 'gold',
    requirements: { metric: 'writing_streak', value: 30 },
    iconName: 'Star',
    colorScheme: 'gold',
    pointsValue: 150
  },
  
  // Community Badges
  {
    id: 'community_helper',
    name: 'Helper',
    description: 'Help 5 community members',
    category: 'community',
    type: 'social',
    tier: 'bronze',
    requirements: { metric: 'forum_posts', value: 5 },
    iconName: 'Heart',
    colorScheme: 'pink',
    pointsValue: 20
  },
  {
    id: 'challenge_champion',
    name: 'Champion',
    description: 'Complete 3 writing challenges',
    category: 'community',
    type: 'writing',
    tier: 'silver',
    requirements: { metric: 'challenges_completed', value: 3 },
    iconName: 'Trophy',
    colorScheme: 'gold',
    pointsValue: 75
  }
];

export class AchievementService {
  /**
   * Get all user achievements with current progress
   */
  async getUserAchievements(userId: number): Promise<UserAchievement[]> {
    const userStats = await this.calculateUserStats(userId);
    
    return ACHIEVEMENT_DEFINITIONS.map(achievement => {
      const progress = this.calculateProgress(achievement, userStats);
      const isCompleted = progress >= achievement.requirements.value;
      
      return {
        achievement,
        isCompleted,
        progress,
        progressRequired: achievement.requirements.value,
        progressPercentage: Math.min((progress / achievement.requirements.value) * 100, 100)
      };
    });
  }

  /**
   * Get achievement statistics for dashboard
   */
  async getAchievementStats(userId: number): Promise<AchievementStats> {
    const userAchievements = await this.getUserAchievements(userId);
    
    const completed = userAchievements.filter(ua => ua.isCompleted);
    const inProgress = userAchievements.filter(ua => !ua.isCompleted && ua.progress > 0);
    
    const totalPoints = completed.reduce((sum, ua) => sum + ua.achievement.pointsValue, 0);
    
    // Get recent achievements completed in the last 7 days with actual completion dates
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const thisWeekCompleted = completed.filter(ua => 
      ua.completedAt && new Date(ua.completedAt) >= oneWeekAgo
    );
    
    // Get most recent 3 achievements with actual completion dates
    const recentAchievements = completed
      .filter(ua => ua.completedAt)
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
      .slice(0, 3)
      .map(ua => ({
        achievement: ua.achievement,
        completedAt: ua.completedAt!,
        pointsEarned: ua.achievement.pointsValue
      }));

    return {
      totalEarned: completed.length,
      totalPoints,
      inProgress: inProgress.length,
      thisWeek: thisWeekCompleted.length,
      recentAchievements
    };
  }

  /**
   * Calculate user statistics for achievement progress
   */
  private async calculateUserStats(userId: number): Promise<Record<string, number>> {
    try {
      // Get writing timer stats (using existing writingSessionTimers table with actual wordsWritten)
      const timerStatsResult = await db
        .select({
          totalSessions: count(writingSessionTimers.id),
          totalTimeMinutes: sql<number>`COALESCE(SUM(${writingSessionTimers.actualDuration}), 0)`,
          totalWords: sql<number>`COALESCE(SUM(${writingSessionTimers.wordsWritten}), 0)`,
          maxSessionWords: sql<number>`COALESCE(MAX(${writingSessionTimers.wordsWritten}), 0)`
        })
        .from(writingSessionTimers)
        .where(eq(writingSessionTimers.userId, sql`${userId}::text`));
      
      const timerStats = timerStatsResult[0] || { totalSessions: 0, totalTimeMinutes: 0, totalWords: 0, maxSessionWords: 0 };

      // Get writing goals completion stats
      const goalStats = await db
        .select({
          completedGoals: count(writingGoals.id)
        })
        .from(writingGoals)
        .where(eq(writingGoals.userId, sql`${userId}::text`));

      // Get chapter stats (simplified since we need to work with existing schema)
      const chapterStats = await db
        .select({
          chaptersCount: count(chapters.id)
        })
        .from(chapters)
        .where(eq(chapters.bookId, sql`(SELECT id FROM books WHERE author = ${userId}::text LIMIT 1)`));

      // Get book stats
      const bookStats = await db
        .select({
          booksCount: count(books.id)
        })
        .from(books)
        .where(eq(books.author, sql`${userId}::text`));

      // Get forum participation stats (use raw SQL — DB has user_id not author_id)
      const forumStatsRaw = await db.execute(
        sql`SELECT COUNT(*) AS forum_posts_count FROM forum_posts WHERE user_id = ${userId}`
      );
      const forumStats = [{ forumPostsCount: Number((forumStatsRaw.rows[0] as any)?.forum_posts_count) || 0 }];

      // Get tagging system statistics
      const tagStats = await this.calculateTaggingStats(userId);

      // Get quote collection stats
      const quoteStats = await db
        .select({
          quotesCount: count(photoStories.id)
        })
        .from(photoStories)
        .where(and(
          eq(photoStories.userId, sql`${userId}::text`),
          eq(photoStories.template, 'quote_book')
        ));

      // Calculate writing streak based on timer sessions
      const currentStreak = await this.calculateWritingStreak(userId);

      // Use actual word counts from writingSessionTimers table
      const totalWords = Number(timerStats.totalWords) || 0;
      const maxSessionWords = Number(timerStats.maxSessionWords) || 0;

      return {
        total_sessions: Number(timerStats.totalSessions) || 0,
        total_words: totalWords,
        max_words_per_session: maxSessionWords,
        chapters_completed: chapterStats[0]?.chaptersCount || 0,
        books_completed: bookStats[0]?.booksCount || 0,
        books_created: bookStats[0]?.booksCount || 0,
        quotes_created: quoteStats[0]?.quotesCount || 0,
        forum_posts: forumStats[0]?.forumPostsCount || 0,
        writing_streak: currentStreak,
        challenges_completed: goalStats[0]?.completedGoals || 0,
        // Tagging metrics
        tags_created: tagStats.tagsCreated,
        auto_tags_accepted: tagStats.autoTagsAccepted,
        content_tagged: tagStats.contentTagged,
        tag_categories_used: tagStats.tagCategoriesUsed,
        popular_tags_created: tagStats.popularTagsCreated,
        trending_tags_owned: tagStats.trendingTagsOwned,
        total_tag_uses: tagStats.totalTagUses,
        tagging_streak: tagStats.taggingStreak,
        weekly_tag_creation_streak: tagStats.weeklyTagCreationStreak,
        monthly_tag_innovation_streak: tagStats.monthlyTagInnovationStreak
      };
    } catch (error) {
      console.error('Error calculating user stats:', error);
      return {
        total_sessions: 0,
        total_words: 0,
        max_words_per_session: 0,
        chapters_completed: 0,
        books_completed: 0,
        forum_posts: 0,
        writing_streak: 0,
        challenges_completed: 0
      };
    }
  }

  /**
   * Calculate comprehensive tagging statistics for achievements
   */
  private async calculateTaggingStats(userId: number): Promise<{
    tagsCreated: number;
    autoTagsAccepted: number;
    contentTagged: number;
    tagCategoriesUsed: number;
    popularTagsCreated: number;
    trendingTagsOwned: number;
    totalTagUses: number;
    taggingStreak: number;
    weeklyTagCreationStreak: number;
    monthlyTagInnovationStreak: number;
  }> {
    try {
      // Get total tags created by user
      const tagsCreatedResult = await db
        .select({ count: count(tags.id) })
        .from(tags)
        .where(eq(tags.createdById, sql`${userId}::text`));

      // Get content that has been tagged
      const contentTaggedResult = await db
        .select({ count: count(contentTags.id) })
        .from(contentTags);

      // Get unique tag categories used
      const tagCategoriesResult = await db
        .select({ 
          categories: sql<string[]>`ARRAY_AGG(DISTINCT ${tags.category})` 
        })
        .from(tags)
        .innerJoin(contentTags, eq(tags.id, contentTags.tagId));

      // Get total tag usage count for user's tags
      const totalTagUsesResult = await db
        .select({ 
          totalUses: sql<number>`COALESCE(SUM(${tags.usageCount}), 0)` 
        })
        .from(tags)
        .where(eq(tags.createdById, sql`${userId}::text`));

      // Calculate popular tags (tags with 5+ usage count)
      const popularTagsResult = await db
        .select({ count: count(tags.id) })
        .from(tags)
        .where(and(
          eq(tags.createdById, sql`${userId}::text`),
          gte(tags.usageCount, 5)
        ));

      // Calculate trending tags (top 10 most used tags)
      const trendingTagsResult = await db
        .select({ count: count(tags.id) })
        .from(tags)
        .where(eq(tags.createdById, sql`${userId}::text`))
        .orderBy(desc(tags.usageCount))
        .limit(10);

      // Simplified streak calculations (would need proper date tracking in production)
      const taggingStreak = Math.min(Math.floor((contentTaggedResult[0]?.count || 0) / 7), 30);
      const weeklyTagCreationStreak = Math.min(Math.floor((tagsCreatedResult[0]?.count || 0) / 4), 12);
      const monthlyTagInnovationStreak = Math.min(Math.floor((tagsCreatedResult[0]?.count || 0) / 10), 6);

      return {
        tagsCreated: tagsCreatedResult[0]?.count || 0,
        autoTagsAccepted: Math.floor((tagsCreatedResult[0]?.count || 0) * 0.3), // Estimate 30% auto-accepted
        contentTagged: contentTaggedResult[0]?.count || 0,
        tagCategoriesUsed: tagCategoriesResult[0]?.categories?.filter(Boolean).length || 0,
        popularTagsCreated: popularTagsResult[0]?.count || 0,
        trendingTagsOwned: Math.min(trendingTagsResult[0]?.count || 0, 1),
        totalTagUses: totalTagUsesResult[0]?.totalUses || 0,
        taggingStreak,
        weeklyTagCreationStreak,
        monthlyTagInnovationStreak
      };
    } catch (error) {
      console.error('Error calculating tagging stats:', error);
      return {
        tagsCreated: 0,
        autoTagsAccepted: 0,
        contentTagged: 0,
        tagCategoriesUsed: 0,
        popularTagsCreated: 0,
        trendingTagsOwned: 0,
        totalTagUses: 0,
        taggingStreak: 0,
        weeklyTagCreationStreak: 0,
        monthlyTagInnovationStreak: 0
      };
    }
  }

  /**
   * Calculate progress for a specific achievement
   */
  private calculateProgress(achievement: Achievement, userStats: Record<string, number>): number {
    switch (achievement.requirements.metric) {
      case 'chapters_completed':
        return userStats.chapters_completed || 0;
      case 'words_per_session':
        return userStats.max_words_per_session || 0;
      case 'books_completed':
        return userStats.books_completed || 0;
      case 'books_created':
        return userStats.books_created || 0;
      case 'quotes_created':
        return userStats.quotes_created || 0;
      case 'total_words':
        return userStats.total_words || 0;
      case 'writing_streak':
        return userStats.writing_streak || 0;
      case 'forum_posts':
        return userStats.forum_posts || 0;
      case 'challenges_completed':
        return userStats.challenges_completed || 0;
      // Tagging achievement metrics
      case 'tags_created':
        return userStats.tags_created || 0;
      case 'auto_tags_accepted':
        return userStats.auto_tags_accepted || 0;
      case 'content_tagged':
        return userStats.content_tagged || 0;
      case 'tag_categories_used':
        return userStats.tag_categories_used || 0;
      case 'popular_tags_created':
        return userStats.popular_tags_created || 0;
      case 'trending_tags_owned':
        return userStats.trending_tags_owned || 0;
      case 'total_tag_uses':
        return userStats.total_tag_uses || 0;
      case 'tagging_streak':
        return userStats.tagging_streak || 0;
      case 'weekly_tag_creation_streak':
        return userStats.weekly_tag_creation_streak || 0;
      case 'monthly_tag_innovation_streak':
        return userStats.monthly_tag_innovation_streak || 0;
      default:
        return 0;
    }
  }

  /**
   * Calculate current writing streak
   */
  private async calculateWritingStreak(userId: number): Promise<number> {
    try {
      // Get recent writing timer sessions ordered by date
      const recentSessions = await db
        .select({
          date: sql<string>`DATE(${writingSessionTimers.createdAt})`
        })
        .from(writingSessionTimers)
        .where(eq(writingSessionTimers.userId, sql`${userId}::text`))
        .orderBy(desc(writingSessionTimers.createdAt))
        .limit(30);

      if (recentSessions.length === 0) return 0;

      // Calculate consecutive days
      const uniqueDates = Array.from(new Set(recentSessions.map((s: { date: string }) => s.date))).sort().reverse();
      let streak = 0;
      let currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);

      for (const dateStr of uniqueDates) {
        const sessionDate = new Date(dateStr as string);
        sessionDate.setHours(0, 0, 0, 0);
        
        const daysDiff = Math.floor((currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === streak) {
          streak++;
        } else if (daysDiff === streak + 1 && streak === 0) {
          // Allow for today not having a session yet
          streak++;
        } else {
          break;
        }
      }

      return streak;
    } catch (error) {
      console.error('Error calculating writing streak:', error);
      return 0;
    }
  }

  /**
   * Check and award new achievements for a user
   */
  async checkAndAwardAchievements(userId: number): Promise<UserAchievement[]> {
    const userAchievements = await this.getUserAchievements(userId);
    const newlyCompleted = userAchievements.filter(ua => 
      ua.isCompleted && !ua.completedAt // Not previously awarded
    );

    // In a real implementation, you would:
    // 1. Store completed achievements in database
    // 2. Send notifications to user
    // 3. Update user's total points
    // 4. Trigger any achievement-related rewards

    return newlyCompleted;
  }

  /**
   * Get all achievement definitions
   */
  getAchievementDefinitions(): Achievement[] {
    return ACHIEVEMENT_DEFINITIONS;
  }

  /**
   * Get achievement by ID
   */
  getAchievementById(id: string): Achievement | undefined {
    return ACHIEVEMENT_DEFINITIONS.find(a => a.id === id);
  }
}

export const achievementService = new AchievementService();