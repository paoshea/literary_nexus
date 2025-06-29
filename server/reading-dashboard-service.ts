import { db } from "./db";
import { sql } from "drizzle-orm";
import { eq, desc, and, gte, lte, count, sum, avg } from "drizzle-orm";
import { 
  userReadingStats, 
  readingGoals, 
  readingMoodEntries, 
  bookReadingProgress,
  readingAchievements,
  type UserReadingStats,
  type ReadingGoal as SchemaReadingGoal,
  type ReadingMoodEntry as SchemaReadingMoodEntry,
  type BookReadingProgress as SchemaBookReadingProgress
} from "../shared/schema";

export interface ReadingStats {
  totalBooksRead: number;
  totalPagesRead: number;
  totalReadingTime: number;
  currentStreak: number;
  longestStreak: number;
  averageReadingSpeed: number;
  favoriteGenres: string[];
}

export interface ReadingGoal {
  id: number;
  userId: number;
  title: string;
  description?: string;
  goalType: string;
  targetValue: number;
  currentProgress: number;
  deadline?: Date;
  status: string;
  priority: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReadingAchievement {
  id: number;
  userId: number;
  achievementType: string;
  title: string;
  description?: string;
  tier: string;
  pointsValue: number;
  earnedAt: Date;
  celebrationShown: boolean;
}

// ReadingMoodEntry type now imported from schema

export interface ReadingSession {
  id: number;
  userId: number;
  bookTitle: string;
  pagesRead: number;
  timeSpent: number;
  sessionDate: Date;
}

export interface ReadingTrend {
  date: string;
  pagesRead: number;
  timeSpent: number;
}

export class ReadingDashboardService {
  async getUserReadingStats(userId: string): Promise<ReadingStats | null> {
    const userIdInt = parseInt(userId);
    
    const [stats] = await db.execute(
      sql`SELECT * FROM reading_stats WHERE user_id = ${userIdInt}`
    );

    if (!stats) {
      // Initialize stats if they don't exist
      await this.initializeUserReadingStats(userId);
      return {
        totalBooksRead: 0,
        totalPagesRead: 0,
        totalReadingTime: 0,
        currentStreak: 0,
        longestStreak: 0,
        averageReadingSpeed: 0,
        favoriteGenres: [],
      };
    }

    const userStats = stats as UserReadingStats;
    return {
      totalBooksRead: userStats.totalBooksRead ?? 0,
      totalPagesRead: userStats.totalPagesRead ?? 0,
      totalReadingTime: userStats.totalReadingTime ?? 0,
      currentStreak: userStats.currentStreak ?? 0,
      longestStreak: userStats.longestStreak ?? 0,
      averageReadingSpeed: userStats.averageReadingSpeed ?? 0,
      favoriteGenres: userStats.favoriteGenres ?? [],
    };
  }

  async initializeUserReadingStats(userId: string): Promise<void> {
    const userIdInt = parseInt(userId);
    
    await db.execute(
      sql`INSERT INTO reading_stats (user_id, total_books_read, total_pages_read, total_reading_time, current_streak, longest_streak, average_reading_speed, created_at, updated_at)
          VALUES (${userIdInt}, 0, 0, 0, 0, 0, 0, NOW(), NOW())
          ON CONFLICT (user_id) DO NOTHING`
    );
  }

  async getUserReadingGoals(userId: string): Promise<ReadingGoal[]> {
    const goals = await db.select()
      .from(readingGoals)
      .where(eq(readingGoals.userId, userId))
      .orderBy(desc(readingGoals.createdAt));

    return goals.map((goal: SchemaReadingGoal) => ({
      id: goal.id,
      userId: parseInt(goal.userId),
      title: goal.title,
      description: goal.description ?? undefined,
      goalType: goal.goalType,
      targetValue: goal.targetValue,
      currentProgress: goal.currentProgress ?? 0,
      deadline: goal.deadline ?? undefined,
      status: goal.status ?? 'active',
      priority: goal.priority ?? 'medium',
      createdAt: goal.createdAt ?? new Date(),
      updatedAt: goal.updatedAt ?? new Date(),
    }));
  }

  async createReadingGoal(userId: string, goalData: {
    title: string;
    description?: string;
    type: string;
    targetValue: number;
    deadline?: Date;
    priority?: string;
  }): Promise<ReadingGoal> {
    const [goal] = await db.insert(readingGoals).values({
      userId,
      title: goalData.title,
      description: goalData.description,
      goalType: goalData.type,
      targetValue: goalData.targetValue,
      currentProgress: 0,
      deadline: goalData.deadline,
      status: 'active',
      priority: goalData.priority ?? 'medium'
    }).returning();

    return {
      id: goal.id,
      userId: parseInt(goal.userId),
      title: goal.title,
      description: goal.description ?? undefined,
      goalType: goal.goalType,
      targetValue: goal.targetValue,
      currentProgress: goal.currentProgress ?? 0,
      deadline: goal.deadline ?? undefined,
      status: goal.status ?? 'active',
      priority: goal.priority ?? 'medium',
      createdAt: goal.createdAt ?? new Date(),
      updatedAt: goal.updatedAt ?? new Date(),
    };
  }

  async recordReadingSession(userId: string, sessionData: any): Promise<ReadingSession> {
    const userIdInt = parseInt(userId);
    
    const [session] = await db.execute(
      sql`INSERT INTO reading_sessions (user_id, book_title, pages_read, time_spent, session_date, created_at, updated_at)
          VALUES (${userIdInt}, ${sessionData.bookTitle}, ${sessionData.pagesRead}, ${sessionData.timeSpent}, ${sessionData.sessionDate || 'NOW()'}, NOW(), NOW())
          RETURNING *`
    );

    // Update reading stats
    await this.updateReadingStatsFromSession(userId, sessionData);

    return {
      id: (session as any).id,
      userId: (session as any).user_id,
      bookTitle: (session as any).book_title,
      pagesRead: (session as any).pages_read,
      timeSpent: (session as any).time_spent,
      sessionDate: (session as any).session_date,
    };
  }

  async recordReadingMood(userId: string, moodData: any): Promise<SchemaReadingMoodEntry> {
    const userIdInt = parseInt(userId);
    
    const [mood] = await db.execute(
      sql`INSERT INTO reading_mood_tracking (user_id, mood_level, energy_level, focus_level, reading_context, date, created_at, updated_at)
          VALUES (${userIdInt}, ${moodData.moodLevel}, ${moodData.energyLevel}, ${moodData.focusLevel}, ${moodData.readingContext || ''}, ${moodData.date || 'NOW()'}, NOW(), NOW())
          RETURNING *`
    );

    return {
      id: (mood as any).id,
      userId: (mood as any).user_id,
      moodLevel: (mood as any).mood_level,
      energyLevel: (mood as any).energy_level,
      focusLevel: (mood as any).focus_level,
      readingContext: (mood as any).reading_context,
      date: (mood as any).date,
    };
  }

  async getUserAchievements(userId: string): Promise<ReadingAchievement[]> {
    const userIdInt = parseInt(userId);
    
    const achievements = await db.execute(
      sql`SELECT * FROM reading_achievements WHERE user_id = ${userIdInt} ORDER BY earned_at DESC`
    );

    return (achievements as any[]).map(achievement => ({
      id: achievement.id,
      userId: achievement.user_id,
      achievementType: achievement.achievement_type,
      title: achievement.title,
      description: achievement.description,
      tier: achievement.tier,
      pointsValue: achievement.points_value,
      earnedAt: achievement.earned_at,
      celebrationShown: achievement.celebration_shown || false,
    }));
  }

  async getReadingTrends(userId: string, days: number = 30): Promise<ReadingTrend[]> {
    const userIdInt = parseInt(userId);
    
    const trends = await db.execute(
      sql`SELECT 
            DATE(session_date) as date,
            SUM(pages_read) as pages_read,
            SUM(time_spent) as time_spent
          FROM reading_sessions 
          WHERE user_id = ${userIdInt} 
            AND session_date >= NOW() - INTERVAL ${days} DAY
          GROUP BY DATE(session_date)
          ORDER BY date ASC`
    );

    return (trends as any[]).map(trend => ({
      date: trend.date,
      pagesRead: parseInt(trend.pages_read) || 0,
      timeSpent: parseInt(trend.time_spent) || 0,
    }));
  }

  async getAchievementStats(userId: string): Promise<any> {
    const userIdInt = parseInt(userId);
    
    const [stats] = await db.execute(
      sql`SELECT 
            COUNT(*) as total_earned,
            COALESCE(SUM(points_value), 0) as total_points
          FROM reading_achievements 
          WHERE user_id = ${userIdInt}`
    );

    return {
      totalEarned: parseInt((stats as any)?.total_earned || '0'),
      totalPoints: parseInt((stats as any)?.total_points || '0'),
      inProgress: 0,
      thisWeek: 0,
    };
  }

  async getReadingAnalytics(userId: string): Promise<any> {
    const stats = await this.getUserReadingStats(userId);
    const achievements = await this.getUserAchievements(userId);
    const achievementStats = await this.getAchievementStats(userId);
    
    return {
      stats,
      achievements,
      achievementStats,
      recentAchievements: achievements.slice(0, 3),
    };
  }

  private async updateReadingStatsFromSession(userId: string, sessionData: any): Promise<void> {
    const userIdInt = parseInt(userId);
    
    await db.execute(
      sql`UPDATE reading_stats 
          SET 
            total_pages_read = total_pages_read + ${sessionData.pagesRead || 0},
            total_reading_time = total_reading_time + ${sessionData.timeSpent || 0},
            updated_at = NOW()
          WHERE user_id = ${userIdInt}`
    );

    // Check for achievements
    await this.checkForAchievements(userId);
  }

  private async checkForAchievements(userId: string): Promise<ReadingAchievement[]> {
    const userIdInt = parseInt(userId);
    const stats = await this.getUserReadingStats(userId);
    const newAchievements: ReadingAchievement[] = [];

    if (!stats) return newAchievements;

    // Check for page milestones
    if (stats.totalPagesRead >= 100) {
      const exists = await db.execute(
        sql`SELECT id FROM reading_achievements WHERE user_id = ${userIdInt} AND achievement_type = 'pages_100'`
      );
      
      if ((exists as any[]).length === 0) {
        const [achievement] = await db.execute(
          sql`INSERT INTO reading_achievements (user_id, achievement_type, title, description, tier, points_value, earned_at, created_at, updated_at)
              VALUES (${userIdInt}, 'pages_100', 'Page Turner', 'Read 100 pages', 'bronze', 100, NOW(), NOW(), NOW())
              RETURNING *`
        );
        
        newAchievements.push({
          id: (achievement as any).id,
          userId: (achievement as any).user_id,
          achievementType: (achievement as any).achievement_type,
          title: (achievement as any).title,
          description: (achievement as any).description,
          tier: (achievement as any).tier,
          pointsValue: (achievement as any).points_value,
          earnedAt: (achievement as any).earned_at,
          celebrationShown: false,
        });
      }
    }

    return newAchievements;
  }
}

export const readingDashboardService = new ReadingDashboardService();