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
} from "@shared/schema";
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
    
    // Mock recent achievements for this week (would be stored in database)
    const recentAchievements = completed.slice(-3).map(ua => ({
      achievement: ua.achievement,
      completedAt: new Date(),
      pointsEarned: ua.achievement.pointsValue
    }));

    return {
      totalEarned: completed.length,
      totalPoints,
      inProgress: inProgress.length,
      thisWeek: Math.min(completed.length, 3), // Mock weekly count
      recentAchievements
    };
  }

  /**
   * Calculate user statistics for achievement progress
   */
  private async calculateUserStats(userId: number): Promise<Record<string, number>> {
    try {
      // Get writing timer stats (using existing writingSessionTimers table)
      const timerStatsResult = await db
        .select({
          totalSessions: count(writingSessionTimers.id),
          totalTimeMinutes: count(writingSessionTimers.actualDuration)
        })
        .from(writingSessionTimers)
        .where(eq(writingSessionTimers.userId, sql`${userId}::text`));
      
      const timerStats = timerStatsResult[0] || { totalSessions: 0, totalTimeMinutes: 0 };

      // Get writing goals completion stats
      const goalStats = await db
        .select({
          completedGoals: count(writingGoals.id)
        })
        .from(writingGoals)
        .where(and(
          eq(writingGoals.userId, sql`${userId}::text`),
          eq(writingGoals.status, 'completed')
        ));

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

      // Get forum participation stats
      const forumStats = await db
        .select({
          forumPostsCount: count(forumPosts.id)
        })
        .from(forumPosts)
        .where(eq(forumPosts.authorId, sql`${userId}::text`));

      // Calculate writing streak based on timer sessions
      const currentStreak = await this.calculateWritingStreak(userId);

      // Mock word count calculation (would need actual word tracking)
      const mockWordCount = (timerStats[0]?.totalTimeMinutes || 0) * 20; // Assume 20 words per minute
      const maxSessionWords = Math.min(mockWordCount / Math.max(timerStats[0]?.totalSessions || 1, 1), 2000);

      return {
        total_sessions: timerStats[0]?.totalSessions || 0,
        total_words: mockWordCount,
        max_words_per_session: maxSessionWords,
        chapters_completed: chapterStats[0]?.chaptersCount || 0,
        books_completed: bookStats[0]?.booksCount || 0,
        forum_posts: forumStats[0]?.forumPostsCount || 0,
        writing_streak: currentStreak,
        challenges_completed: goalStats[0]?.completedGoals || 0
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
      case 'writing_streak':
        return userStats.writing_streak || 0;
      case 'forum_posts':
        return userStats.forum_posts || 0;
      case 'challenges_completed':
        return userStats.challenges_completed || 0;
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
      const uniqueDates = Array.from(new Set(recentSessions.map((s: any) => s.date))).sort().reverse();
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