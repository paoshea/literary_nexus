import { writeNotification } from "./notification-writer";
import { db } from './db';
import { 
  userAnalytics, 
  writingSessions,
  userWritingStats,
  writingGoals,
  users,
  type InsertUserAnalytics,
  type InsertUserWritingStats,
  type InsertWritingGoal
} from '@shared/schema';
import { eq, sql } from 'drizzle-orm';

/**
 * Comprehensive Writing Analytics Data Seeding Script
 * Generates realistic historical writing data for meaningful analytics visualization
 */

interface WritingPattern {
  baseWordsPerDay: number;
  consistency: number; // 0-1, how consistent the writer is
  weekendBoost: number; // multiplier for weekend writing
  seasonality: number; // 0-1, how much seasonal variation
  streakProne: boolean; // whether this writer tends to have streaks
}

interface DayEntry {
  date: Date;
  wordsWritten: number;
  sessionsCount: number;
  averageSessionLength: number;
  chaptersCompleted: number;
  readingTime: number;
  booksCompleted: number;
  engagementScore: number;
  revenue: number;
  salesCount: number;
}

class WritingAnalyticsSeeder {
  
  private readonly WRITING_PATTERNS: WritingPattern[] = [
    {
      baseWordsPerDay: 800,
      consistency: 0.9,
      weekendBoost: 1.5,
      seasonality: 0.3,
      streakProne: true
    },
    {
      baseWordsPerDay: 1200,
      consistency: 0.7,
      weekendBoost: 0.8,
      seasonality: 0.5,
      streakProne: false
    },
    {
      baseWordsPerDay: 500,
      consistency: 0.6,
      weekendBoost: 2.0,
      seasonality: 0.2,
      streakProne: true
    }
  ];

  private readonly PROJECT_TYPES = [
    'Novel Chapter 1', 'Short Story Draft', 'Blog Post', 'Research Notes',
    'Character Development', 'Plot Outline', 'Poetry Collection', 'Memoir Chapter',
    'Technical Article', 'Creative Writing Exercise', 'Journal Entry', 'Book Review',
    'Fantasy Epic - Chapter 5', 'Romance Novel - Chapter 3', 'Sci-Fi Thriller - Opening',
    'Mystery Novel - Chapter 7', 'Historical Fiction - Research', 'Young Adult - Character Arc',
    'Non-Fiction Guide - Chapter 2', 'Biography - Timeline', 'Self-Help Book - Draft',
    'Children\'s Story - Illustrations', 'Cookbook - Recipe Testing', 'Travel Guide - Locations'
  ];

  private readonly SESSION_TYPES = ['draft', 'edit', 'research', 'outline', 'review'];

  /**
   * Generate realistic writing data for a user over the past 120 days
   */
  async seedUserWritingData(userId: string): Promise<void> {
    console.log(`Seeding writing analytics data for user ${userId}...`);
    
    // Select a random writing pattern for this user
    const pattern = this.WRITING_PATTERNS[Math.floor(Math.random() * this.WRITING_PATTERNS.length)];
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 120); // 4 months of data
    
    const dailyEntries: DayEntry[] = [];
    let currentStreak = 0;
    let totalWords = 0;
    let totalSessions = 0;
    let totalChapters = 0;
    
    // Generate daily writing data with comprehensive metrics
    for (let day = 0; day < 120; day++) {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + day);
      
      const dayEntry = this.generateDayData(currentDate, pattern, currentStreak);
      
      if (dayEntry.wordsWritten > 0) {
        currentStreak++;
        dailyEntries.push(dayEntry);
        totalWords += dayEntry.wordsWritten;
        totalSessions += dayEntry.sessionsCount;
        totalChapters += dayEntry.chaptersCompleted;
      } else {
        // Add some reading-only days
        if (Math.random() > 0.7) {
          dailyEntries.push({
            ...dayEntry,
            wordsWritten: 0,
            sessionsCount: 0,
            readingTime: Math.round(15 + Math.random() * 45), // 15-60 minutes reading
            booksCompleted: Math.random() > 0.95 ? 1 : 0,
            engagementScore: Math.round(Math.random() * 20)
          });
        }
        currentStreak = 0;
      }
    }

    // Clear existing data for this user
    await db.delete(userAnalytics).where(eq(userAnalytics.userId, userId));
    await db.delete(writingSessions).where(eq(writingSessions.userId, userId));
    await db.delete(userWritingStats).where(eq(userWritingStats.userId, userId));
    await db.delete(writingGoals).where(eq(writingGoals.userId, userId));

    // Insert comprehensive user analytics entries
    const analyticsEntries: InsertUserAnalytics[] = dailyEntries.map(entry => ({
      userId,
      date: entry.date.toISOString().split('T')[0], // Convert Date to YYYY-MM-DD string
      wordsWritten: entry.wordsWritten,
      chaptersCompleted: entry.chaptersCompleted,
      readingTime: entry.readingTime,
      booksCompleted: entry.booksCompleted,
      commentsReceived: Math.floor(Math.random() * 5),
      averageRating: entry.wordsWritten > 0 ? (Math.round((4.0 + Math.random() * 1.0) * 10) / 10).toString() : '0',
      readerRetention: entry.wordsWritten > 0 ? (Math.round(75 + Math.random() * 20)).toString() : '0',
      revenue: entry.revenue.toString(),
      salesCount: entry.salesCount,
      salesRevenue: entry.revenue.toString(),
      booksSold: entry.salesCount,
      engagementScore: entry.engagementScore.toString(),
      sessionDuration: entry.averageSessionLength,
      metadata: JSON.stringify({
        sessionsCount: entry.sessionsCount,
        averageSessionLength: entry.averageSessionLength,
        dayOfWeek: entry.date.getDay(),
        monthOfYear: entry.date.getMonth(),
        seasonalFactor: this.getSeasonalFactor(entry.date)
      })
    }));

    if (analyticsEntries.length > 0) {
      await db.insert(userAnalytics).values(analyticsEntries);
    }

    // Generate writing sessions using direct SQL to match actual table structure
    const sessions = [];

    for (const dayEntry of dailyEntries) {
      for (let session = 0; session < dayEntry.sessionsCount; session++) {
        const wordsPerSession = Math.round(dayEntry.wordsWritten / dayEntry.sessionsCount);
        const sessionDuration = Math.round(dayEntry.averageSessionLength + (Math.random() - 0.5) * 20);
        
        sessions.push({
          user_id: userId,
          project_name: this.PROJECT_TYPES[Math.floor(Math.random() * this.PROJECT_TYPES.length)],
          session_type: this.SESSION_TYPES[Math.floor(Math.random() * this.SESSION_TYPES.length)],
          target_word_count: Math.round(wordsPerSession * (1 + Math.random() * 0.3)),
          actual_word_count: wordsPerSession,
          duration_minutes: sessionDuration,
          status: Math.random() > 0.1 ? 'completed' : 'active',
          notes: this.generateSessionNotes(),
          created_at: dayEntry.date,
          updated_at: dayEntry.date
        });
      }
    }

    // Insert sessions using raw SQL to match actual table structure
    if (sessions.length > 0) {
      for (const session of sessions) {
        await db.execute(sql`
          INSERT INTO writing_sessions (
            user_id, project_name, session_type, target_word_count, 
            actual_word_count, duration_minutes, status, notes, created_at, updated_at
          ) VALUES (
            ${session.user_id}, ${session.project_name}, ${session.session_type}, 
            ${session.target_word_count}, ${session.actual_word_count}, ${session.duration_minutes}, 
            ${session.status}, ${session.notes}, ${session.created_at}, ${session.updated_at}
          )
        `);
      }
    }

    // Calculate comprehensive user writing stats
    const longestStreak = this.calculateLongestStreak(dailyEntries);
    const averageSessionLength = dailyEntries.reduce((sum, entry) => sum + entry.averageSessionLength, 0) / dailyEntries.length;
    const totalWritingTime = totalSessions * averageSessionLength;
    
    // Insert user writing stats
    const userStats: InsertUserWritingStats = {
      userId,
      totalWritingTime: Math.round(totalWritingTime),
      totalWordsWritten: totalWords,
      totalSessions,
      longestSession: Math.max(...dailyEntries.map(e => e.averageSessionLength)),
      currentStreak,
      longestStreak,
      totalPoints: Math.round(totalWords * 0.1 + totalSessions * 10 + totalChapters * 50),
      level: Math.min(Math.floor(totalWords / 5000) + 1, 20),
      experiencePoints: Math.round(totalWords * 0.05),
      achievementsUnlocked: this.generateAchievements(totalWords, currentStreak, longestStreak),
      lastWritingDate: dailyEntries[dailyEntries.length - 1]?.date || new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.insert(userWritingStats).values(userStats);

    // Insert realistic writing goals
    const goals: InsertWritingGoal[] = [
      {
        userId,
        goalType: 'daily_words',
        targetValue: pattern.baseWordsPerDay,
        currentProgress: Math.round(totalWords / dailyEntries.length),
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: true,
        metadata: { description: 'Daily writing target' },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        userId,
        goalType: 'weekly_sessions',
        targetValue: 5,
        currentProgress: Math.round(totalSessions / 17), // ~17 weeks of data
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        isActive: true,
        metadata: { description: 'Weekly writing sessions' },
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        userId,
        goalType: 'monthly_chapters',
        targetValue: 4,
        currentProgress: Math.round(totalChapters / 4), // 4 months of data
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: totalChapters < 16,
        metadata: { description: 'Monthly chapter completion goal', isCompleted: totalChapters >= 16 },
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    await db.insert(writingGoals).values(goals);

    // Generate additional analytics data for comprehensive dashboard support
    await this.generateMoodEntries(userId, dailyEntries);
    await this.generateReadingHeatmap(userId, dailyEntries);
    await this.generateNotificationHistory(userId, dailyEntries);
    await this.generatePerformanceMetrics(userId, dailyEntries);
    
    console.log(`✅ Comprehensive writing analytics seeded for user ${userId}:`);
    console.log(`   📝 ${dailyEntries.length} activity days`);
    console.log(`   📊 ${totalWords.toLocaleString()} total words`);
    console.log(`   🎯 ${totalSessions} writing sessions`);
    console.log(`   📚 ${totalChapters} chapters completed`);
    console.log(`   🔥 ${currentStreak} day current streak`);
    console.log(`   🏆 ${longestStreak} day longest streak`);
    console.log(`   💰 ${dailyEntries.reduce((sum, entry) => sum + entry.revenue, 0).toFixed(2)} total revenue`);
    console.log(`   📈 Complete dashboard analytics data generated`);
  }

  /**
   * Get seasonal writing factor (more writing in winter, less in summer)
   */
  private getSeasonalFactor(date: Date): number {
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    return 1 + 0.3 * Math.sin((dayOfYear / 365) * 2 * Math.PI + Math.PI);
  }

  /**
   * Generate comprehensive writing data for a specific day based on patterns
   */
  private generateDayData(date: Date, pattern: WritingPattern, currentStreak: number): DayEntry {
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    
    // Base probability of writing on this day
    let writeProbability = pattern.consistency;
    
    // Weekend boost/penalty
    if (isWeekend) {
      writeProbability *= pattern.weekendBoost;
    }
    
    // Seasonal variation (more writing in winter months)
    const seasonalFactor = 1 + pattern.seasonality * Math.sin((dayOfYear / 365) * 2 * Math.PI + Math.PI);
    writeProbability *= seasonalFactor;
    
    // Streak momentum
    if (pattern.streakProne && currentStreak > 0) {
      writeProbability *= (1 + Math.min(currentStreak * 0.05, 0.3));
    }
    
    // Random variation
    writeProbability *= (0.7 + Math.random() * 0.6);
    
    // Decide if writing happens this day
    if (Math.random() > writeProbability) {
      return {
        date,
        wordsWritten: 0,
        sessionsCount: 0,
        averageSessionLength: 0,
        chaptersCompleted: 0,
        readingTime: Math.round(15 + Math.random() * 45), // Still might read
        booksCompleted: Math.random() > 0.99 ? 1 : 0, // Rare book completion
        engagementScore: Math.round(Math.random() * 10), // Low engagement
        revenue: 0,
        salesCount: 0
      };
    }
    
    // Calculate writing metrics for this day
    const baseWords = pattern.baseWordsPerDay * seasonalFactor;
    const wordVariation = baseWords * 0.4 * (Math.random() - 0.5);
    const wordsWritten = Math.max(50, Math.round(baseWords + wordVariation));
    
    const sessionsCount = Math.max(1, Math.round(1 + Math.random() * 2)); // 1-3 sessions
    const averageSessionLength = Math.round(30 + Math.random() * 60); // 30-90 minutes
    
    // Chapter completion (roughly every 2000-3000 words)
    const chaptersCompleted = wordsWritten > 2000 && Math.random() > 0.6 ? 1 : 0;
    
    // Generate reading and engagement metrics
    const readingTime = Math.round(15 + Math.random() * 45); // 15-60 minutes
    const booksCompleted = Math.random() > 0.98 ? 1 : 0; // Rare book completion
    const engagementScore = Math.round((wordsWritten / 10) + (sessionsCount * 5) + Math.random() * 20);
    
    // Generate revenue metrics (some days have sales)
    const hasSales = Math.random() > 0.85; // 15% chance of sales
    const salesCount = hasSales ? Math.floor(Math.random() * 3) + 1 : 0;
    const revenue = salesCount * (9.99 + Math.random() * 20); // $9.99-$29.99 per sale
    
    return {
      date,
      wordsWritten,
      sessionsCount,
      averageSessionLength,
      chaptersCompleted,
      readingTime,
      booksCompleted,
      engagementScore,
      revenue,
      salesCount
    };
  }

  /**
   * Calculate the longest writing streak from daily entries
   */
  private calculateLongestStreak(dailyEntries: DayEntry[]): number {
    let longestStreak = 0;
    let currentStreak = 0;
    
    // Sort entries by date
    const sortedEntries = [...dailyEntries].sort((a, b) => a.date.getTime() - b.date.getTime());
    
    for (let i = 0; i < sortedEntries.length; i++) {
      if (sortedEntries[i].wordsWritten > 0) {
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }
    
    return longestStreak;
  }

  /**
   * Generate realistic session notes
   */
  private generateSessionNotes(): string {
    const notes = [
      'Good flow today, characters coming together',
      'Struggled with dialogue but made progress',
      'Research heavy session, lots of worldbuilding',
      'Edited previous chapter, improved pacing',
      'New plot twist came to me mid-session',
      'Character development breakthrough',
      'Tough writing day but pushed through',
      'Exceeded word count goal today',
      'Great writing momentum, ideas flowing',
      'Revised opening paragraph multiple times',
      'Strong ending to this chapter',
      'Need to research historical details tomorrow'
    ];
    
    return Math.random() > 0.3 ? notes[Math.floor(Math.random() * notes.length)] : '';
  }

  /**
   * Generate achievement IDs based on writing progress
   */
  private generateAchievements(totalWords: number, currentStreak: number, longestStreak: number): number[] {
    const achievements: number[] = [];
    
    // Word count achievements
    if (totalWords >= 1000) achievements.push(1);
    if (totalWords >= 5000) achievements.push(2);
    if (totalWords >= 10000) achievements.push(3);
    if (totalWords >= 25000) achievements.push(4);
    if (totalWords >= 50000) achievements.push(5);
    
    // Streak achievements
    if (longestStreak >= 7) achievements.push(6);
    if (longestStreak >= 14) achievements.push(7);
    if (longestStreak >= 30) achievements.push(8);
    
    // Current streak achievement
    if (currentStreak >= 5) achievements.push(9);
    if (currentStreak >= 10) achievements.push(10);
    
    return achievements;
  }

  /**
   * Generate writing mood entries for dashboard mood tracking
   */
  private async generateMoodEntries(userId: string, dailyEntries: DayEntry[]): Promise<void> {
    const moodEntries = dailyEntries
      .filter(entry => entry.wordsWritten > 0)
      .map(entry => ({
        userId,
        date: entry.date.toISOString().split('T')[0],
        mood: this.getRandomMood(),
        energy: Math.floor(Math.random() * 5) + 1,
        motivation: Math.floor(Math.random() * 5) + 1,
        notes: this.getRandomMoodNote()
      }));

    for (const moodEntry of moodEntries) {
      await db.execute(sql`
        INSERT INTO writing_mood_entries (user_id, date, mood, energy, motivation, notes)
        VALUES (${moodEntry.userId}, ${moodEntry.date}, ${moodEntry.mood}, ${moodEntry.energy}, ${moodEntry.motivation}, ${moodEntry.notes})
        ON CONFLICT (user_id, date) DO UPDATE SET
          mood = EXCLUDED.mood,
          energy = EXCLUDED.energy,
          motivation = EXCLUDED.motivation,
          notes = EXCLUDED.notes
      `);
    }
  }

  /**
   * Generate reading heatmap data for analytics
   */
  private async generateReadingHeatmap(userId: string, dailyEntries: DayEntry[]): Promise<void> {
    const heatmapEntries = dailyEntries
      .filter(entry => entry.readingTime > 0)
      .map(entry => ({
        userId,
        date: entry.date,
        readingTime: entry.readingTime,
        wordsRead: Math.round(entry.readingTime * (200 + Math.random() * 100)), // 200-300 wpm
        chaptersRead: Math.floor(entry.readingTime / 20), // ~20 min per chapter
        bookProgress: Math.random() * 0.15, // 0-15% progress per session
        focusLevel: Math.floor(Math.random() * 5) + 1,
        comprehension: Math.floor(Math.random() * 5) + 1
      }));

    // Insert reading heatmap data if table exists
    for (const heatmapEntry of heatmapEntries) {
      try {
        await db.execute(sql`
          INSERT INTO reading_heatmap (user_id, date, reading_time, words_read, chapters_read, book_progress, focus_level, comprehension, created_at)
          VALUES (${heatmapEntry.userId}, ${heatmapEntry.date}, ${heatmapEntry.readingTime}, ${heatmapEntry.wordsRead}, ${heatmapEntry.chaptersRead}, ${heatmapEntry.bookProgress}, ${heatmapEntry.focusLevel}, ${heatmapEntry.comprehension}, NOW())
          ON CONFLICT DO NOTHING
        `);
      } catch (error) {
        // Table might not exist, continue silently
      }
    }
  }

  /**
   * Generate notification history for analytics
   */
  private async generateNotificationHistory(userId: string, dailyEntries: DayEntry[]): Promise<void> {
    const notifications = [];
    let notificationId = 1;

    for (const entry of dailyEntries) {
      // Generate achievement notifications
      if (entry.chaptersCompleted > 0) {
        notifications.push({
          id: notificationId++,
          userId,
          type: 'achievement',
          title: 'Chapter Completed!',
          message: `Great work completing a chapter! You're making excellent progress.`,
          metadata: JSON.stringify({ 
            achievementType: 'chapter_completion', 
            date: entry.date.toISOString().split('T')[0],
            wordCount: entry.wordsWritten 
          }),
          createdAt: entry.date,
          readAt: Math.random() > 0.3 ? entry.date : null
        });
      }

      // Generate milestone notifications
      if (entry.wordsWritten > 1000) {
        notifications.push({
          id: notificationId++,
          userId,
          type: 'milestone',
          title: 'Word Count Milestone!',
          message: `Fantastic! You've written ${entry.wordsWritten} words today.`,
          metadata: JSON.stringify({ 
            milestoneType: 'daily_words', 
            value: entry.wordsWritten,
            date: entry.date.toISOString().split('T')[0]
          }),
          createdAt: entry.date,
          readAt: Math.random() > 0.2 ? entry.date : null
        });
      }

      // Generate sales notifications
      if (entry.salesCount > 0) {
        notifications.push({
          id: notificationId++,
          userId,
          type: 'sales',
          title: 'New Book Sale!',
          message: `Congratulations! Someone just purchased your book.`,
          metadata: JSON.stringify({ 
            salesCount: entry.salesCount,
            revenue: entry.revenue,
            date: entry.date.toISOString().split('T')[0]
          }),
          createdAt: entry.date,
          readAt: Math.random() > 0.1 ? entry.date : null
        });
      }
    }

    // Insert notifications in batches
    const batchSize = 50;
    for (let i = 0; i < notifications.length; i += batchSize) {
      const batch = notifications.slice(i, i + batchSize);
      for (const notification of batch) {
        try {
          await writeNotification(db, {
            userId: notification.userId,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            metadata: typeof notification.metadata === "string" ? JSON.parse(notification.metadata) : notification.metadata,
            createdAt: notification.createdAt,
            isRead: !!notification.readAt,
          });
        } catch (error) {
          // Continue if insert fails
        }
      }
    }
  }

  /**
   * Generate performance metrics for analytics dashboard
   */
  private async generatePerformanceMetrics(userId: string, dailyEntries: DayEntry[]): Promise<void> {
    const totalWords = dailyEntries.reduce((sum, entry) => sum + entry.wordsWritten, 0);
    const totalRevenue = dailyEntries.reduce((sum, entry) => sum + entry.revenue, 0);
    const activeDays = dailyEntries.filter(entry => entry.wordsWritten > 0).length;
    const averageWordsPerDay = totalWords / Math.max(activeDays, 1);
    const totalSales = dailyEntries.reduce((sum, entry) => sum + entry.salesCount, 0);
    
    // Calculate productivity trends
    const weeklyTrends = this.calculateWeeklyTrends(dailyEntries);
    const monthlyTrends = this.calculateMonthlyTrends(dailyEntries);
    
    // Store aggregated performance metrics
    try {
      await db.execute(sql`
        INSERT INTO performance_metrics (
          user_id, metric_type, metric_value, period_start, period_end, 
          metadata, created_at, updated_at
        ) VALUES 
        (${userId}, 'total_words', ${totalWords}, ${dailyEntries[0]?.date || new Date()}, ${dailyEntries[dailyEntries.length - 1]?.date || new Date()}, ${JSON.stringify({averagePerDay: averageWordsPerDay})}, NOW(), NOW()),
        (${userId}, 'total_revenue', ${totalRevenue}, ${dailyEntries[0]?.date || new Date()}, ${dailyEntries[dailyEntries.length - 1]?.date || new Date()}, ${JSON.stringify({totalSales, averagePerSale: totalRevenue / Math.max(totalSales, 1)})}, NOW(), NOW()),
        (${userId}, 'productivity_score', ${Math.round(averageWordsPerDay / 10)}, ${dailyEntries[0]?.date || new Date()}, ${dailyEntries[dailyEntries.length - 1]?.date || new Date()}, ${JSON.stringify({activeDays, totalDays: dailyEntries.length})}, NOW(), NOW())
        ON CONFLICT DO NOTHING
      `);
    } catch (error) {
      // Performance metrics table might not exist
    }
  }

  /**
   * Calculate weekly trends for dashboard filters
   */
  private calculateWeeklyTrends(dailyEntries: DayEntry[]): any[] {
    const weeklyData = new Map();
    
    dailyEntries.forEach(entry => {
      const weekStart = new Date(entry.date);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      
      if (!weeklyData.has(weekKey)) {
        weeklyData.set(weekKey, {
          week: weekKey,
          totalWords: 0,
          totalSessions: 0,
          totalRevenue: 0,
          activeDays: 0,
          averageRating: 0
        });
      }
      
      const weekData = weeklyData.get(weekKey);
      weekData.totalWords += entry.wordsWritten;
      weekData.totalSessions += entry.sessionsCount;
      weekData.totalRevenue += entry.revenue;
      if (entry.wordsWritten > 0) weekData.activeDays++;
    });
    
    return Array.from(weeklyData.values());
  }

  /**
   * Calculate monthly trends for dashboard filters
   */
  private calculateMonthlyTrends(dailyEntries: DayEntry[]): any[] {
    const monthlyData = new Map();
    
    dailyEntries.forEach(entry => {
      const monthKey = entry.date.toISOString().slice(0, 7); // YYYY-MM
      
      if (!monthlyData.has(monthKey)) {
        monthlyData.set(monthKey, {
          month: monthKey,
          totalWords: 0,
          totalSessions: 0,
          totalRevenue: 0,
          activeDays: 0,
          chaptersCompleted: 0
        });
      }
      
      const monthData = monthlyData.get(monthKey);
      monthData.totalWords += entry.wordsWritten;
      monthData.totalSessions += entry.sessionsCount;
      monthData.totalRevenue += entry.revenue;
      monthData.chaptersCompleted += entry.chaptersCompleted;
      if (entry.wordsWritten > 0) monthData.activeDays++;
    });
    
    return Array.from(monthlyData.values());
  }

  /**
   * Get random mood for mood tracking
   */
  private getRandomMood(): string {
    const moods = ['excited', 'focused', 'creative', 'motivated', 'peaceful', 'energetic', 'inspired', 'productive', 'optimistic', 'determined'];
    return moods[Math.floor(Math.random() * moods.length)];
  }

  /**
   * Get random mood note
   */
  private getRandomMoodNote(): string {
    const notes = [
      'Great writing flow today',
      'Feeling inspired by new ideas',
      'Characters really coming to life',
      'Plot breakthrough moment',
      'Struggled with dialogue but pushed through',
      'Research phase paying off',
      'Excited about story direction',
      'Good writing rhythm established',
      'Creative energy high today',
      'Making solid progress on goals'
    ];
    return Math.random() > 0.4 ? notes[Math.floor(Math.random() * notes.length)] : '';
  }

  /**
   * Seed data for all existing users
   */
  async seedAllUsers(): Promise<void> {
    console.log('🌱 Starting comprehensive writing analytics seeding...');
    
    // Get all user IDs
    const allUsers = await db.select({ id: users.id }).from(users);
    
    for (const user of allUsers) {
      await this.seedUserWritingData(user.id);
    }
    
    console.log(`🎉 Successfully seeded writing analytics for ${allUsers.length} users!`);
    console.log('📈 Analytics dashboards now have meaningful historical data for trend visualization');
  }

  /**
   * Seed data for a specific user
   */
  async seedSingleUser(userId: string): Promise<void> {
    console.log(`🌱 Seeding writing analytics for user ${userId}...`);
    await this.seedUserWritingData(userId);
    console.log('✅ Single user seeding completed!');
  }
}

// Export seeding functions
export const writingAnalyticsSeeder = new WritingAnalyticsSeeder();

// CLI interface for running seeding (ES module compatible)
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const command = args[0];
  
  if (command === 'all') {
    writingAnalyticsSeeder.seedAllUsers()
      .then(() => console.log('✅ All users seeded successfully'))
      .catch((error) => console.error('❌ Seeding failed:', error))
      .finally(() => process.exit(0));
  } else if (command === 'user' && args[1]) {
    writingAnalyticsSeeder.seedSingleUser(args[1])
      .then(() => console.log(`✅ User ${args[1]} seeded successfully`))
      .catch((error) => console.error('❌ Seeding failed:', error))
      .finally(() => process.exit(0));
  } else {
    console.log('Usage:');
    console.log('  tsx server/seed-writing-analytics.ts all              # Seed all users');
    console.log('  tsx server/seed-writing-analytics.ts user <userId>    # Seed specific user');
    process.exit(1);
  }
}