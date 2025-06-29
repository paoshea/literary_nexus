import { db } from "./db";
import { sql } from "drizzle-orm";
import { eq, desc, and, gte, lte, count, sum, avg } from "drizzle-orm";
import { 
  userReadingStats, 
  readingGoals, 
  readingMoodEntries, 
  bookReadingProgress,
  readingAchievements,
  readingSessions,
  type UserReadingStats,
  type ReadingGoal as SchemaReadingGoal,
  type ReadingMoodEntry as SchemaReadingMoodEntry,
  type BookReadingProgress as SchemaBookReadingProgress,
  type ReadingSession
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
    const [stats] = await db
      .select()
      .from(userReadingStats)
      .where(eq(userReadingStats.userId, userId));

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

    return {
      totalBooksRead: stats.totalBooksRead ?? 0,
      totalPagesRead: stats.totalPagesRead ?? 0,
      totalReadingTime: stats.totalReadingTime ?? 0,
      currentStreak: stats.currentStreak ?? 0,
      longestStreak: stats.longestStreak ?? 0,
      averageReadingSpeed: stats.averageReadingSpeed ?? 0,
      favoriteGenres: stats.favoriteGenres ?? [],
    };
  }

  async initializeUserReadingStats(userId: string): Promise<void> {
    await db
      .insert(userReadingStats)
      .values({
        userId,
        totalBooksRead: 0,
        totalPagesRead: 0,
        totalReadingTime: 0,
        currentStreak: 0,
        longestStreak: 0,
        averageReadingSpeed: 0,
        favoriteGenres: []
      })
      .onConflictDoNothing();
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
    const [session] = await db
      .insert(readingSessions)
      .values({
        userId,
        bookTitle: sessionData.bookTitle,
        pagesRead: sessionData.pagesRead || 0,
        timeSpent: sessionData.timeSpent || 0,
        sessionStart: sessionData.sessionDate || new Date(),
        sessionEnd: sessionData.sessionEnd || new Date()
      })
      .returning();

    // Update reading stats
    await this.updateReadingStatsFromSession(userId, sessionData);

    return session;
  }

  async recordReadingMood(userId: string, moodData: any): Promise<SchemaReadingMoodEntry> {
    const [mood] = await db
      .insert(readingMoodEntries)
      .values({
        userId,
        moodLevel: moodData.moodLevel || 5,
        energyLevel: moodData.energyLevel || 5,
        focusLevel: moodData.focusLevel || 5,
        readingContext: moodData.readingContext || '',
        date: moodData.date || new Date()
      })
      .returning();

    return mood;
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