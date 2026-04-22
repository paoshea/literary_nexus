import { db } from "./db";
import {
  readingGoals,
  readingAchievements,
  userReadingStats,
  readingMoodEntries,
  bookReadingProgress,
  readingSessions,
  userReadingChallenges,
  readingChallenges,
  userAchievements,
  achievements,
  type ReadingGoal,
  type ReadingAchievement,
  type UserReadingStats,
  type ReadingMoodEntry,
  type BookReadingProgress,
  type ReadingSession,
  type InsertReadingGoal,
  type InsertReadingAchievement,
  type InsertUserReadingStats,
  type InsertReadingMoodEntry,
  type InsertBookReadingProgress,
} from "../shared/schema";
import { eq, and, desc, gte, lte, count, sum, avg } from "drizzle-orm";

// Reading Achievement Service
export class ReadingAchievementService {
  // Get user reading stats
  async getUserReadingStats(userId: string): Promise<UserReadingStats | null> {
    const [stats] = await db
      .select()
      .from(userReadingStats)
      .where(eq(userReadingStats.userId, userId));

    return stats || null;
  }

  // Initialize user reading stats
  async initializeUserReadingStats(userId: string): Promise<UserReadingStats> {
    const existingStats = await this.getUserReadingStats(userId);
    if (existingStats) return existingStats;

    const [newStats] = await db
      .insert(userReadingStats)
      .values({
        userId,
        totalBooksRead: 0,
        totalPagesRead: 0,
        totalReadingTime: 0,
        currentStreak: 0,
        longestStreak: 0,
        averageReadingSpeed: 0,
        favoriteGenres: [],
      })
      .returning();

    return newStats;
  }

  // Update reading stats
  async updateReadingStats(
    userId: string,
    updates: Partial<InsertUserReadingStats>
  ): Promise<UserReadingStats> {
    const [updatedStats] = await db
      .update(userReadingStats)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(userReadingStats.userId, userId))
      .returning();

    return updatedStats;
  }

  // Record reading session
  async recordReadingSession(
    userId: string,
    bookId: number,
    pagesRead: number,
    timeSpent: number
  ): Promise<void> {
    // Update reading progress
    await this.updateBookProgress(userId, bookId, pagesRead);

    // Update user stats
    const currentStats = await this.getUserReadingStats(userId);
    if (currentStats) {
      await this.updateReadingStats(userId, {
        totalPagesRead: (currentStats.totalPagesRead ?? 0) + pagesRead,
        totalReadingTime: (currentStats.totalReadingTime ?? 0) + timeSpent,
        lastReadingSession: new Date(),
      });
    }

    // Update streak
    await this.updateReadingStreak(userId);

    // Check for achievements
    await this.checkForAchievements(userId);
  }

  // Update book reading progress
  async updateBookProgress(
    userId: string,
    bookId: number,
    pagesRead: number
  ): Promise<BookReadingProgress> {
    const [existingProgress] = await db
      .select()
      .from(bookReadingProgress)
      .where(
        and(
          eq(bookReadingProgress.userId, userId),
          eq(bookReadingProgress.bookId, bookId)
        )
      );

    if (existingProgress) {
      const newCurrentPage = existingProgress.currentPage + pagesRead;
      const percentageComplete = Math.min(
        (newCurrentPage / existingProgress.totalPages) * 100,
        100
      );

      const [updated] = await db
        .update(bookReadingProgress)
        .set({
          currentPage: newCurrentPage,
          percentageComplete: percentageComplete.toString(),
          lastReadAt: new Date(),
          isCompleted: percentageComplete >= 100,
          completedAt: percentageComplete >= 100 ? new Date() : null,
        })
        .where(eq(bookReadingProgress.id, existingProgress.id))
        .returning();

      return updated;
    } else {
      // Create new progress entry - assuming 200 pages as default if not specified
      const totalPages = 200;
      const percentageComplete = Math.min((pagesRead / totalPages) * 100, 100);

      const [newProgress] = await db
        .insert(bookReadingProgress)
        .values({
          userId,
          bookId,
          currentPage: pagesRead,
          totalPages,
          percentageComplete: percentageComplete.toString(),
          lastReadAt: new Date(),
          isCompleted: percentageComplete >= 100,
          completedAt: percentageComplete >= 100 ? new Date() : null,
        })
        .returning();

      return newProgress;
    }
  }

  // Update reading streak
  async updateReadingStreak(userId: string): Promise<void> {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Get reading sessions from yesterday and today
    const recentSessions = await db
      .select()
      .from(readingSessions)
      .where(
        and(
          eq(readingSessions.userId, userId),
          gte(readingSessions.sessionStart, yesterday)
        )
      );

    const todaySessions = recentSessions.filter(
      (s: ReadingSession) => s.sessionStart && s.sessionStart.toDateString() === today.toDateString()
    );

    const yesterdaySessions = recentSessions.filter(
      (s: ReadingSession) => s.sessionStart && s.sessionStart.toDateString() === yesterday.toDateString()
    );

    const currentStats = await this.getUserReadingStats(userId);
    if (!currentStats) return;

    let newStreak = currentStats.currentStreak ?? 0;

    if (todaySessions.length > 0) {
      // User read today
      if (yesterdaySessions.length > 0 || (currentStats.currentStreak ?? 0) === 0) {
        // Continue or start streak
        newStreak = (currentStats.currentStreak ?? 0) + 1;
      }
    } else if (yesterdaySessions.length === 0 && (currentStats.currentStreak ?? 0) > 0) {
      // Break streak if no reading yesterday or today
      newStreak = 0;
    }

    const longestStreak = Math.max(currentStats.longestStreak ?? 0, newStreak);

    await this.updateReadingStats(userId, {
      currentStreak: newStreak,
      longestStreak,
    });
  }

  // Create reading goal
  async createReadingGoal(goalData: InsertReadingGoal): Promise<ReadingGoal> {
    const [goal] = await db.insert(readingGoals).values(goalData).returning();
    return goal;
  }

  // Get user reading goals
  async getUserReadingGoals(userId: string): Promise<ReadingGoal[]> {
    return db
      .select()
      .from(readingGoals)
      .where(eq(readingGoals.userId, userId))
      .orderBy(desc(readingGoals.createdAt));
  }

  // Update reading goal progress
  async updateGoalProgress(goalId: number, progress: number): Promise<void> {
    const [goal] = await db
      .select()
      .from(readingGoals)
      .where(eq(readingGoals.id, goalId));

    if (goal) {
      const status = progress >= goal.targetValue ? "completed" : "active";
      await db
        .update(readingGoals)
        .set({
          currentProgress: progress,
          status,
          updatedAt: new Date(),
        })
        .where(eq(readingGoals.id, goalId));
    }
  }

  // Record reading mood
  async recordReadingMood(moodData: InsertReadingMoodEntry): Promise<ReadingMoodEntry> {
    const [mood] = await db.insert(readingMoodEntries).values(moodData).returning();
    return mood;
  }

  // Get reading mood history
  async getReadingMoodHistory(userId: string, days: number = 30): Promise<ReadingMoodEntry[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return db
      .select()
      .from(readingMoodEntries)
      .where(
        and(
          eq(readingMoodEntries.userId, userId),
          gte(readingMoodEntries.date, startDate)
        )
      )
      .orderBy(desc(readingMoodEntries.date));
  }

  // Check for achievements
  async checkForAchievements(userId: string): Promise<ReadingAchievement[]> {
    const stats = await this.getUserReadingStats(userId);
    if (!stats) return [];

    const newAchievements: ReadingAchievement[] = [];

    // First book achievement
    if ((stats.totalBooksRead ?? 0) >= 1) {
      const hasAchievement = await this.hasAchievement(userId, "first_book");
      if (!hasAchievement) {
        const achievement = await this.createAchievement(userId, {
          achievementId: "first_book",
          achievementType: "first_book",
          title: "First Book Complete",
          description: "Congratulations on finishing your first book!",
          tier: "bronze",
          pointsValue: 50,
        });
        newAchievements.push(achievement);
      }
    }

    // Bookworm achievements (multiple tiers)
    const bookwormTiers = [
      { books: 5, tier: "bronze", title: "Bookworm", points: 100 },
      { books: 10, tier: "silver", title: "Avid Reader", points: 200 },
      { books: 25, tier: "gold", title: "Literary Scholar", points: 500 },
      { books: 50, tier: "platinum", title: "Reading Master", points: 1000 },
      { books: 100, tier: "diamond", title: "Bibliophile Legend", points: 2000 },
    ];

    for (const tier of bookwormTiers) {
      if ((stats.totalBooksRead ?? 0) >= tier.books) {
        const hasAchievement = await this.hasAchievement(userId, `bookworm_${tier.tier}`);
        if (!hasAchievement) {
          const achievement = await this.createAchievement(userId, {
            achievementId: `bookworm_${tier.tier}`,
            achievementType: `bookworm_${tier.tier}`,
            title: tier.title,
            description: `Read ${tier.books} books`,
            tier: tier.tier as "bronze" | "silver" | "gold" | "platinum" | "diamond",
            pointsValue: tier.points,
          });
          newAchievements.push(achievement);
        }
      }
    }

    // Streak achievements
    const streakTiers = [
      { days: 7, tier: "bronze", title: "Week Warrior", points: 75 },
      { days: 30, tier: "silver", title: "Monthly Master", points: 150 },
      { days: 100, tier: "gold", title: "Consistency Champion", points: 300 },
      { days: 365, tier: "platinum", title: "Year-Round Reader", points: 1000 },
    ];

    for (const tier of streakTiers) {
      if ((stats.longestStreak ?? 0) >= tier.days) {
        const hasAchievement = await this.hasAchievement(userId, `streak_${tier.days}`);
        if (!hasAchievement) {
          const achievement = await this.createAchievement(userId, {
            achievementId: `streak_${tier.days}`,
            achievementType: `streak_${tier.days}`,
            title: tier.title,
            description: `Maintain a ${tier.days}-day reading streak`,
            tier: tier.tier as "bronze" | "silver" | "gold" | "platinum",
            pointsValue: tier.points,
          });
          newAchievements.push(achievement);
        }
      }
    }

    return newAchievements;
  }

  // Check if user has specific achievement
  private async hasAchievement(userId: string, achievementType: string): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(readingAchievements)
      .where(
        and(
          eq(readingAchievements.userId, userId),
          eq(readingAchievements.achievementType, achievementType)
        )
      );

    return !!existing;
  }

  // Create achievement
  private async createAchievement(
    userId: string,
    achievementData: Omit<InsertReadingAchievement, "userId">
  ): Promise<ReadingAchievement> {
    const [achievement] = await db
      .insert(readingAchievements)
      .values({
        ...achievementData,
        userId,
      })
      .returning();

    return achievement;
  }

  // Get user achievements
  async getUserAchievements(userId: string): Promise<ReadingAchievement[]> {
    return db
      .select()
      .from(readingAchievements)
      .where(eq(readingAchievements.userId, userId))
      .orderBy(desc(readingAchievements.earnedAt));
  }

  // Get reading analytics
  async getReadingAnalytics(userId: string) {
    const stats = await this.getUserReadingStats(userId);
    const goals = await this.getUserReadingGoals(userId);
    const achievements = await this.getUserAchievements(userId);
    const moodHistory = await this.getReadingMoodHistory(userId, 30);

    // Calculate reading trends
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const recentSessions = await db
      .select()
      .from(readingSessions)
      .where(
        and(
          eq(readingSessions.userId, userId),
          gte(readingSessions.sessionStart, last7Days)
        )
      );

    const readingTrends = this.calculateReadingTrends(recentSessions);

    return {
      stats,
      goals,
      achievements,
      moodHistory,
      readingTrends,
      totalPoints: achievements.reduce((sum, a) => sum + (a.pointsValue || 0), 0),
    };
  }

  // Calculate reading trends
  private calculateReadingTrends(sessions: ReadingSession[]) {
    const dailyData = new Map();

    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dailyData.set(dateStr, {
        date: dateStr,
        pagesRead: 0,
        timeSpent: 0,
        sessions: 0,
      });
    }

    // Populate with actual data
    sessions.forEach(session => {
      if (session.sessionStart) {
        const dateStr = session.sessionStart.toISOString().split('T')[0];
        if (dailyData.has(dateStr)) {
          const data = dailyData.get(dateStr);
          data.pagesRead += session.pagesRead || 0;
          data.timeSpent += session.duration || 0;
          data.sessions += 1;
        }
      }
    });

    return Array.from(dailyData.values());
  }

  // Get achievement stats
  async getAchievementStats(userId: number): Promise<{
    totalEarned: number;
    totalPoints: number;
    inProgress: number;
    thisWeek: number;
    recentAchievements: Array<{
      achievement: ReadingAchievement;
      completedAt: Date;
      pointsEarned: number;
    }>;
  }> {
    const achievements = await this.getUserAchievements(userId.toString());
    const stats = await this.getUserReadingStats(userId.toString());
    
    // Calculate achievement statistics
    const totalEarned = achievements.length;
    const totalPoints = achievements.reduce((sum, a) => sum + (a.pointsValue || 0), 0);
    
    // Get recent achievements (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentAchievements = achievements.filter(a => 
      a.earnedAt && a.earnedAt >= weekAgo
    ).map(a => ({
      achievement: a,
      completedAt: a.earnedAt!,
      pointsEarned: a.pointsValue
    }));

    // Real in-progress count: rows in user_achievements for this user that
    // exist (progress > 0) but aren't yet completed. Plus achievements the
    // user has never started, surfaced as the gap between defined achievements
    // and the user's started/completed set.
    const userIdStr = userId.toString();
    let inProgressCount = 0;
    try {
      const [startedNotDone] = await db
        .select({ cnt: count() })
        .from(userAchievements)
        .where(and(
          eq(userAchievements.userId, userIdStr),
          eq(userAchievements.isCompleted, false),
        ));

      const [definedTotal] = await db.select({ cnt: count() }).from(achievements);
      const [touchedRows] = await db
        .select({ cnt: count() })
        .from(userAchievements)
        .where(eq(userAchievements.userId, userIdStr));

      const started = Number(startedNotDone?.cnt) || 0;
      const defined = Number(definedTotal?.cnt) || 0;
      const touched = Number(touchedRows?.cnt) || 0;
      const untouched = Math.max(0, defined - touched);
      inProgressCount = started + untouched;
    } catch (err) {
      console.error('Failed to compute in-progress achievement count:', err);
    }

    return {
      totalEarned,
      totalPoints,
      inProgress: inProgressCount,
      thisWeek: recentAchievements.length,
      recentAchievements
    };
  }

  // Get reading trends
  async getReadingTrends(userId: number): Promise<any[]> {
    const userIdStr = userId.toString();
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const sessions = await db
      .select()
      .from(readingSessions)
      .where(
        and(
          eq(readingSessions.userId, userIdStr),
          gte(readingSessions.sessionStart, last7Days)
        )
      );

    return this.calculateReadingTrends(sessions);
  }





  // Update reading stats from session
  private async updateReadingStatsFromSession(userId: string, sessionData: any): Promise<void> {
    const stats = await this.getUserReadingStats(userId) || await this.initializeUserReadingStats(userId);
    
    const newTotalPages = stats.totalPagesRead + (sessionData.pagesRead || 0);
    const newTotalTime = stats.totalReadingTime + (sessionData.timeSpent || 0);
    
    await this.updateReadingStats(userId, {
      totalPagesRead: newTotalPages,
      totalReadingTime: newTotalTime,
      lastReadingSession: new Date()
    });
  }

  // Get active reading challenges
  async getActiveReadingChallenges(): Promise<any[]> {
    const today = new Date();
    return db
      .select()
      .from(readingChallenges)
      .where(
        and(
          eq(readingChallenges.isActive, true),
          lte(readingChallenges.startDate, today),
          gte(readingChallenges.endDate, today)
        )
      );
  }

  // Join reading challenge
  async joinReadingChallenge(userId: string, challengeId: number): Promise<void> {
    await db.insert(userReadingChallenges).values({
      userId,
      challengeId,
      progress: 0,
    });
  }

  // Update challenge progress
  async updateChallengeProgress(userId: string, challengeId: number, progress: number): Promise<void> {
    const [challenge] = await db
      .select()
      .from(readingChallenges)
      .where(eq(readingChallenges.id, challengeId));

    if (challenge) {
      const isCompleted = progress >= challenge.targetValue;
      await db
        .update(userReadingChallenges)
        .set({
          progress,
          isCompleted,
          completedAt: isCompleted ? new Date() : null,
        })
        .where(
          and(
            eq(userReadingChallenges.userId, userId),
            eq(userReadingChallenges.challengeId, challengeId)
          )
        );
    }
  }
}

export const readingAchievementService = new ReadingAchievementService();