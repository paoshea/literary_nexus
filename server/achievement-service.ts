import { db } from "./db";
import { 
  users, 
  writingSessionTimers, 
  writingGoals, 
  books, 
  chapters,
  forumPosts,
  forumReplies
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

// Predefined achievement definitions
const ACHIEVEMENT_DEFINITIONS: Achievement[] = [
  // Milestone Badges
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