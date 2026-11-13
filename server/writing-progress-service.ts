import { writeNotification } from "./notification-writer";
import { db } from './db';
import { storage } from './storage';
import { 
  userAnalytics, 
  writingGoals,
  writingProgressSessions,
  notifications,
  users,
  type InsertUserAnalytics,
  type InsertWritingGoal,
  type InsertWritingProgressSession,
  type InsertNotification,
  type UserAnalytics,
  type WritingGoal,
  type Notification
} from '@shared/schema';
import { eq, and, gte, lte, desc, sum, count, avg, sql } from 'drizzle-orm';
import { enhancedNotificationService } from './enhanced-notification-service';
import { emailService } from './email-service';
import { buildAppUrl } from './config/app-url';

interface WritingProgressData {
  wordsWritten: number;
  chaptersCompleted: number;
  sessionDuration: number;
  currentStreak: number;
  goalProgress: number;
  weeklyAverage: number;
  totalLifetimeWords: number;
}

interface WritingMilestone {
  type: 'daily_goal' | 'word_milestone' | 'chapter_milestone' | 'streak_milestone';
  threshold: number;
  title: string;
  description: string;
  celebrationMessage: string;
}

interface WritingAnalytics {
  totalWords: number;
  totalChapters: number;
  totalSessions: number;
  averageSessionLength: number;
  writingDaysThisWeek: number;
  currentStreak: number;
  longestStreak: number;
  averageWordsPerDay: number;
  productivityTrend: 'increasing' | 'stable' | 'decreasing';
}

class WritingProgressService {
  
  private readonly WRITING_MILESTONES: WritingMilestone[] = [
    {
      type: 'word_milestone',
      threshold: 1000,
      title: 'First Thousand!',
      description: 'You\'ve written your first 1,000 words!',
      celebrationMessage: 'Every great journey begins with a single step. You\'ve taken yours!'
    },
    {
      type: 'word_milestone',
      threshold: 5000,
      title: 'Short Story Master',
      description: '5,000 words - that\'s a complete short story!',
      celebrationMessage: 'You\'ve crossed into serious writer territory. Keep the momentum!'
    },
    {
      type: 'word_milestone',
      threshold: 10000,
      title: 'Novella Territory',
      description: '10,000 words - you\'re entering novella length!',
      celebrationMessage: 'Your dedication is showing real results. This is substantial progress!'
    },
    {
      type: 'word_milestone',
      threshold: 25000,
      title: 'Quarter Century',
      description: '25,000 words - a quarter of a novel!',
      celebrationMessage: 'You\'re proving you have what it takes to complete a full book!'
    },
    {
      type: 'word_milestone',
      threshold: 50000,
      title: 'NaNoWriMo Champion',
      description: '50,000 words - National Novel Writing Month goal achieved!',
      celebrationMessage: 'This is novel-length territory! You\'re officially a novelist!'
    },
    {
      type: 'word_milestone',
      threshold: 100000,
      title: 'Century Milestone',
      description: '100,000 words - that\'s a full-length novel!',
      celebrationMessage: 'You\'ve achieved something most people only dream of. Incredible work!'
    },
    {
      type: 'streak_milestone',
      threshold: 7,
      title: 'Week Warrior',
      description: '7 consecutive days of writing!',
      celebrationMessage: 'Consistency is the key to success, and you\'re proving it!'
    },
    {
      type: 'streak_milestone',
      threshold: 30,
      title: 'Monthly Master',
      description: '30 days of consecutive writing!',
      celebrationMessage: 'You\'ve built a true writing habit. This is life-changing!'
    },
    {
      type: 'streak_milestone',
      threshold: 90,
      title: 'Quarterly Champion',
      description: '90 days of writing - a full quarter of dedication!',
      celebrationMessage: 'Your commitment is extraordinary. You\'re inspiring!'
    }
  ];

  /**
   * Track daily writing progress and trigger appropriate notifications
   */
  async trackWritingProgress(userId: string, data: {
    wordsWritten: number;
    chaptersCompleted: number;
    sessionDuration: number;
    bookId?: string;
    chapterTitle?: string;
  }): Promise<WritingProgressData> {
    try {
      const user = await storage.getUser(userId);
      if (!user || !user.subscriptionTier || !['author', 'self_publisher', 'publisher'].includes(user.subscriptionTier || '')) {
        throw new Error('User not authorized for writing progress tracking');
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Record writing session
      await db.insert(writingProgressSessions).values({
        userId,
        sessionDate: new Date(),
        wordsWritten: data.wordsWritten,
        sessionDuration: data.sessionDuration,
        bookId: data.bookId,
        chapterTitle: data.chapterTitle || 'Untitled Chapter',
        metadata: {
          timestamp: new Date().toISOString(),
          chaptersCompleted: data.chaptersCompleted
        }
      });

      // Update or create today's analytics
      const todayStr = today.toISOString().split('T')[0];
      const [existingAnalytics] = await db
        .select()
        .from(userAnalytics)
        .where(
          and(
            eq(userAnalytics.userId, userId),
            eq(userAnalytics.date, todayStr)
          )
        );

      const analyticsData: InsertUserAnalytics = {
        userId,
        date: today.toISOString().split('T')[0],
        wordsWritten: (existingAnalytics?.wordsWritten || 0) + data.wordsWritten,
        chaptersCompleted: (existingAnalytics?.chaptersCompleted || 0) + data.chaptersCompleted,
        readingTime: existingAnalytics?.readingTime || 0,
        booksCompleted: existingAnalytics?.booksCompleted || 0,
        metadata: {
          ...existingAnalytics?.metadata,
          lastSession: new Date().toISOString(),
          totalSessionTime: (existingAnalytics?.metadata?.totalSessionTime || 0) + data.sessionDuration
        }
      };

      if (existingAnalytics) {
        await db
          .update(userAnalytics)
          .set(analyticsData)
          .where(eq(userAnalytics.id, existingAnalytics.id));
      } else {
        await db.insert(userAnalytics).values(analyticsData);
      }

      // Calculate comprehensive progress data
      const progressData = await this.calculateWritingProgress(userId);

      // Check for milestone achievements
      await this.checkMilestoneAchievements(userId, progressData);

      // Check daily goal completion
      await this.checkDailyGoalCompletion(userId, progressData);

      // Send encouragement if struggling
      await this.checkForEncouragementNeeds(userId, progressData);

      return progressData;

    } catch (error) {
      console.error('Error tracking writing progress:', error);
      throw error;
    }
  }

  /**
   * Calculate comprehensive writing progress data
   */
  private async calculateWritingProgress(userId: string): Promise<WritingProgressData> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get lifetime totals
    const [lifetimeStats] = await db
      .select({
        totalWords: sum(userAnalytics.wordsWritten),
        totalChapters: sum(userAnalytics.chaptersCompleted),
        totalRecords: count(userAnalytics.id)
      })
      .from(userAnalytics)
      .where(eq(userAnalytics.userId, userId));

    // Get today's progress
    const todayString = today.toISOString().split('T')[0];
    const [todayStats] = await db
      .select()
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          eq(userAnalytics.date, todayString)
        )
      );

    // Calculate weekly average
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const [weeklyStats] = await db
      .select({
        avgWords: avg(userAnalytics.wordsWritten),
        days: count(userAnalytics.id)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, weekAgo.toISOString().split('T')[0])
        )
      );

    // Calculate current writing streak
    const currentStreak = await this.calculateWritingStreak(userId);
    
    // Get active daily goal
    const [activeGoal] = await db
      .select()
      .from(writingGoals)
      .where(
        and(
          eq(writingGoals.userId, userId),
          eq(writingGoals.goalType, 'daily_words')
        )
      );

    const todayWords = todayStats?.wordsWritten || 0;
    const goalTarget = activeGoal?.targetValue || 500; // Default 500 words
    const goalProgress = Math.min((todayWords / goalTarget) * 100, 100);

    return {
      wordsWritten: todayWords,
      chaptersCompleted: todayStats?.chaptersCompleted || 0,
      sessionDuration: todayStats?.metadata?.totalSessionTime || 0,
      currentStreak,
      goalProgress,
      weeklyAverage: Number(weeklyStats?.avgWords) || 0,
      totalLifetimeWords: Number(lifetimeStats?.totalWords) || 0
    };
  }

  /**
   * Calculate current writing streak
   */
  private async calculateWritingStreak(userId: string): Promise<number> {
    const analytics = await db
      .select()
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.wordsWritten, 1) // Only count days with actual writing
        )
      )
      .orderBy(desc(userAnalytics.date));

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (const day of analytics) {
      const dayDate = new Date(day.date);
      dayDate.setHours(0, 0, 0, 0);
      
      if (dayDate.getTime() === currentDate.getTime()) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (dayDate.getTime() < currentDate.getTime()) {
        break;
      }
    }

    return streak;
  }

  /**
   * Check for milestone achievements and trigger celebrations
   */
  private async checkMilestoneAchievements(userId: string, progressData: WritingProgressData): Promise<void> {
    for (const milestone of this.WRITING_MILESTONES) {
      let achieved = false;
      let currentValue = 0;

      switch (milestone.type) {
        case 'word_milestone':
          currentValue = progressData.totalLifetimeWords;
          achieved = currentValue >= milestone.threshold;
          break;
        case 'streak_milestone':
          currentValue = progressData.currentStreak;
          achieved = currentValue >= milestone.threshold;
          break;
      }

      if (achieved) {
        // Check if we've already celebrated this milestone
        const existingCelebration = await db
          .select()
          .from(notifications)
          .where(
            and(
              eq(notifications.userId, userId),
              eq(notifications.type, `milestone_${milestone.type}_${milestone.threshold}`)
            )
          );

        if (existingCelebration.length === 0) {
          await this.triggerMilestoneCelebration(userId, milestone, currentValue);
        }
      }
    }
  }

  /**
   * Trigger milestone celebration notification
   */
  private async triggerMilestoneCelebration(userId: string, milestone: WritingMilestone, currentValue: number): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) return;

    // Create in-app notification
    await writeNotification(db, {
      userId,
      type: `milestone_${milestone.type}_${milestone.threshold}`,
      title: `🎉 ${milestone.title}`,
      content: milestone.celebrationMessage,
      priority: 'high',
      isRead: false,
      metadata: {
        milestoneType: milestone.type,
        threshold: milestone.threshold,
        currentValue,
        celebrationLevel: 'major'
      }
    });

    // Send celebratory email if enabled
    if (user.emailNotifications) {
      const emailSubject = `🎉 ${milestone.title} - ${currentValue.toLocaleString()} ${milestone.type.includes('word') ? 'words' : 'days'}!`;
      const emailBody = this.createMilestoneEmailTemplate(user, milestone, currentValue);
      
      await emailService.sendEmail({
        to: user.email!,
        subject: emailSubject,
        html: emailBody
      });
    }

    console.log(`Milestone celebration triggered for user ${userId}: ${milestone.title}`);
  }

  /**
   * Check daily goal completion and send notifications
   */
  private async checkDailyGoalCompletion(userId: string, progressData: WritingProgressData): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) return;

    // Get daily goal
    const [dailyGoal] = await db
      .select()
      .from(writingGoals)
      .where(
        and(
          eq(writingGoals.userId, userId),
          eq(writingGoals.goalType, 'daily_words')
        )
      );

    if (!dailyGoal) return;

    const goalAchieved = progressData.wordsWritten >= dailyGoal.targetValue;
    
    if (goalAchieved) {
      // Check if we already sent today's goal achievement notification
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const existingNotification = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, userId),
            eq(notifications.type, 'daily_goal_achieved'),
            gte(notifications.createdAt, today)
          )
        );

      if (existingNotification.length === 0) {
        await this.triggerDailyGoalNotification(userId, progressData, dailyGoal.targetValue);
      }
    }
  }

  /**
   * Trigger daily goal achievement notification
   */
  private async triggerDailyGoalNotification(userId: string, progressData: WritingProgressData, goalTarget: number): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) return;

    const encouragementMessage = this.getEncouragementMessage(progressData.wordsWritten, goalTarget);
    
    // Create in-app notification
    await writeNotification(db, {
      userId,
      type: 'daily_goal_achieved',
      title: '🎯 Daily Writing Goal Achieved!',
      content: `Congratulations! You wrote ${progressData.wordsWritten} words today and achieved your daily goal.`,
      priority: 'medium',
      isRead: false,
      metadata: {
        wordsWritten: progressData.wordsWritten,
        goalTarget,
        currentStreak: progressData.currentStreak,
        encouragement: encouragementMessage
      }
    });

    // Send email notification if enabled
    if (user.emailNotifications) {
      const emailSubject = `🎯 Daily Writing Goal Achieved - ${progressData.wordsWritten} words!`;
      const emailBody = this.createDailyGoalEmailTemplate(user, progressData, goalTarget, encouragementMessage);
      
      await emailService.sendEmail({
        to: user.email!,
        subject: emailSubject,
        html: emailBody
      });
    }

    console.log(`Daily goal notification sent to user ${userId}: ${progressData.wordsWritten} words`);
  }

  /**
   * Check if user needs encouragement and send supportive messages
   */
  private async checkForEncouragementNeeds(userId: string, progressData: WritingProgressData): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) return;

    // Check if user hasn't written in 3 days
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    
    const [recentActivity] = await db
      .select()
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, threeDaysAgo.toISOString().split('T')[0]),
          gte(userAnalytics.wordsWritten, 1)
        )
      );

    if (!recentActivity && progressData.currentStreak === 0) {
      await this.sendEncouragementNotification(userId, 'comeback');
    } else if (progressData.weeklyAverage < 100) {
      // Low writing activity this week
      await this.sendEncouragementNotification(userId, 'motivation');
    }
  }

  /**
   * Send encouragement notification
   */
  private async sendEncouragementNotification(userId: string, type: 'comeback' | 'motivation'): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) return;

    const messages = {
      comeback: {
        title: '✍️ Ready to Write Again?',
        content: 'Your stories are waiting for you! Even a few words can reignite your creative spark.',
        encouragement: 'Every writer faces breaks. What matters is coming back stronger.'
      },
      motivation: {
        title: '🌟 Small Steps, Big Dreams',
        content: 'Writing consistently, even just a little each day, builds momentum toward your goals.',
        encouragement: 'Remember: you don\'t have to be perfect, you just have to begin.'
      }
    };

    const message = messages[type];
    
    // Only send if we haven't sent an encouragement in the last 2 days
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    
    const recentEncouragement = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.type, 'encouragement'),
          gte(notifications.createdAt, twoDaysAgo)
        )
      );

    if (recentEncouragement.length === 0) {
      await writeNotification(db, {
        userId,
        type: 'encouragement',
        title: message.title,
        content: message.content,
        priority: 'low',
        isRead: false,
        metadata: {
          encouragementType: type,
          personalMessage: message.encouragement
        }
      });
    }
  }

  /**
   * Generate weekly progress summary and send notification
   */
  async generateWeeklyProgressSummary(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !user.subscriptionTier || !['author', 'self_publisher', 'publisher'].includes(user.subscriptionTier || '')) {
      return;
    }

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyStats = await db
      .select({
        totalWords: sum(userAnalytics.wordsWritten),
        totalChapters: sum(userAnalytics.chaptersCompleted),
        writingDays: count(userAnalytics.id),
        avgEngagement: avg(userAnalytics.engagementScore)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, weekAgo.toISOString().split('T')[0]),
          gte(userAnalytics.wordsWritten, 1)
        )
      );

    const stats = weeklyStats[0];
    if (!stats || !stats.totalWords) return;

    const writingStreak = await this.calculateWritingStreak(userId);
    const weeklyInsight = this.generateWeeklyInsight(Number(stats.totalWords), Number(stats.totalChapters));
    const nextWeekGoal = Math.ceil(Number(stats.totalWords) * 1.1); // 10% increase

    // Create comprehensive weekly summary notification
    await writeNotification(db, {
      userId,
      type: 'weekly_summary',
      title: '📊 Your Weekly Writing Summary',
      content: `This week: ${stats.totalWords} words across ${stats.writingDays} days. ${weeklyInsight}`,
      priority: 'medium',
      isRead: false,
      metadata: {
        weeklyWords: Number(stats.totalWords),
        chaptersCompleted: Number(stats.totalChapters),
        writingDays: Number(stats.writingDays),
        currentStreak: writingStreak,
        averageDaily: Math.round(Number(stats.totalWords) / 7),
        nextWeekGoal,
        insight: weeklyInsight
      }
    });

    // Send detailed email summary if enabled
    if (user.emailNotifications) {
      const emailSubject = `📊 Your Weekly Writing Summary - ${stats.totalWords} words completed`;
      const emailBody = this.createWeeklyEmailTemplate(user, {
        totalWords: Number(stats.totalWords),
        totalChapters: Number(stats.totalChapters),
        writingDays: Number(stats.writingDays),
        currentStreak: writingStreak,
        averageDaily: Math.round(Number(stats.totalWords) / 7),
        nextWeekGoal,
        insight: weeklyInsight
      });
      
      await emailService.sendEmail({
        to: user.email!,
        subject: emailSubject,
        html: emailBody
      });
    }

    console.log(`Weekly summary sent to user ${userId}: ${stats.totalWords} words`);
  }

  /**
   * Get personalized encouragement message
   */
  private getEncouragementMessage(wordsWritten: number, goalTarget: number): string {
    const ratio = wordsWritten / goalTarget;
    
    if (ratio >= 2) {
      return "You're absolutely crushing it! This kind of productivity will take you places.";
    } else if (ratio >= 1.5) {
      return "Outstanding work! You're building serious momentum with your writing.";
    } else if (ratio >= 1.2) {
      return "Excellent job exceeding your goal! Consistency like this builds success.";
    } else if (ratio >= 1) {
      return "Perfect! You hit your goal and maintained your writing discipline.";
    } else if (ratio >= 0.8) {
      return "Great progress! You're so close to your goal - every word counts.";
    } else {
      return "Every word you write is progress. Keep building your story, one sentence at a time.";
    }
  }

  /**
   * Generate weekly insight message
   */
  private generateWeeklyInsight(totalWords: number, totalChapters: number): string {
    const dailyAverage = Math.round(totalWords / 7);
    
    if (totalWords > 5000) {
      return `Your ${dailyAverage} daily average shows serious dedication to your craft!`;
    } else if (totalWords > 2000) {
      return `Steady progress with ${dailyAverage} words per day. Consistency is key!`;
    } else if (totalWords > 500) {
      return `You're building a writing habit - ${dailyAverage} words daily adds up quickly!`;
    } else {
      return `Every writer starts somewhere. Your commitment to writing regularly is what matters most.`;
    }
  }

  /**
   * Create milestone celebration email template
   */
  private createMilestoneEmailTemplate(user: { firstName?: string | null; email?: string | null }, milestone: WritingMilestone, currentValue: number): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .milestone-badge { background: #ffd700; color: #333; padding: 10px 20px; border-radius: 25px; display: inline-block; font-weight: bold; margin: 20px 0; }
        .stats { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .cta { background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎉 ${milestone.title}</h1>
            <p>Congratulations, ${user.firstName || 'Writer'}!</p>
        </div>
        <div class="content">
            <div class="milestone-badge">
                ${currentValue.toLocaleString()} ${milestone.type.includes('word') ? 'Words' : 'Days'} Achieved!
            </div>
            
            <p>${milestone.celebrationMessage}</p>
            
            <div class="stats">
                <h3>Your Achievement</h3>
                <p><strong>${milestone.description}</strong></p>
                <p>This milestone puts you ahead of 95% of aspiring writers. Your dedication is truly inspiring!</p>
            </div>
            
            <p>Keep up the fantastic work! Your stories matter, and your commitment to writing them consistently is what separates dreamers from published authors.</p>
            
            <a href="${buildAppUrl('/writing-dashboard')}" class="cta">Continue Writing</a>
            
            <p style="margin-top: 30px; font-size: 14px; color: #666;">
                Keep writing, keep growing!<br>
                The BookBridge Team
            </p>
        </div>
    </div>
</body>
</html>
    `;
  }

  /**
   * Create daily goal achievement email template
   */
  private createDailyGoalEmailTemplate(user: any, progressData: WritingProgressData, goalTarget: number, encouragement: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .progress-bar { background: #e0e0e0; border-radius: 10px; height: 20px; margin: 20px 0; }
        .progress-fill { background: #4CAF50; height: 100%; border-radius: 10px; transition: width 0.3s ease; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin: 20px 0; }
        .stat-card { background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center; }
        .cta { background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎯 Goal Achieved!</h1>
            <p>Daily writing goal completed, ${user.firstName || 'Writer'}!</p>
        </div>
        <div class="content">
            <h2>${progressData.wordsWritten} words written today</h2>
            
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${Math.min(progressData.goalProgress, 100)}%"></div>
            </div>
            <p style="text-align: center; margin: 10px 0;">${progressData.goalProgress.toFixed(1)}% of daily goal (${goalTarget} words)</p>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>${progressData.currentStreak}</h3>
                    <p>Day Writing Streak</p>
                </div>
                <div class="stat-card">
                    <h3>${progressData.chaptersCompleted}</h3>
                    <p>Chapters Today</p>
                </div>
                <div class="stat-card">
                    <h3>${Math.round(progressData.weeklyAverage)}</h3>
                    <p>Weekly Average</p>
                </div>
                <div class="stat-card">
                    <h3>${progressData.totalLifetimeWords.toLocaleString()}</h3>
                    <p>Total Words</p>
                </div>
            </div>
            
            <blockquote style="border-left: 4px solid #4CAF50; padding-left: 20px; margin: 20px 0; font-style: italic;">
                "${encouragement}"
            </blockquote>
            
            <p>Your consistency is building something remarkable. Every day you write, you're one step closer to completing your book and sharing your unique voice with the world.</p>
            
            <a href="${buildAppUrl('/writing-dashboard')}" class="cta">Continue Writing</a>
            
            <p style="margin-top: 30px; font-size: 14px; color: #666;">
                Tomorrow is another opportunity to create!<br>
                The BookBridge Team
            </p>
        </div>
    </div>
</body>
</html>
    `;
  }

  /**
   * Create weekly progress email template
   */
  private createWeeklyEmailTemplate(user: any, weeklyData: any): string {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .weekly-stats { background: #f8f9fa; padding: 25px; border-radius: 10px; margin: 20px 0; }
        .stats-row { display: flex; justify-content: space-between; margin: 15px 0; padding: 10px 0; border-bottom: 1px solid #eee; }
        .next-week-goal { background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2196F3; }
        .cta { background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 Your Weekly Writing Summary</h1>
            <p>Week of ${new Date().toLocaleDateString()}</p>
        </div>
        <div class="content">
            <h2>Hello ${user.firstName || 'Writer'}!</h2>
            
            <p>Here's how your writing went this week:</p>
            
            <div class="weekly-stats">
                <h3>This Week's Achievements</h3>
                <div class="stats-row">
                    <span><strong>Words Written:</strong></span>
                    <span>${weeklyData.totalWords.toLocaleString()}</span>
                </div>
                <div class="stats-row">
                    <span><strong>Chapters Completed:</strong></span>
                    <span>${weeklyData.totalChapters}</span>
                </div>
                <div class="stats-row">
                    <span><strong>Writing Days:</strong></span>
                    <span>${weeklyData.writingDays} out of 7</span>
                </div>
                <div class="stats-row">
                    <span><strong>Daily Average:</strong></span>
                    <span>${weeklyData.averageDaily} words</span>
                </div>
                <div class="stats-row">
                    <span><strong>Current Streak:</strong></span>
                    <span>${weeklyData.currentStreak} days</span>
                </div>
            </div>
            
            <blockquote style="border-left: 4px solid #667eea; padding-left: 20px; margin: 20px 0; font-style: italic;">
                "${weeklyData.insight}"
            </blockquote>
            
            <div class="next-week-goal">
                <h3>📈 Next Week's Challenge</h3>
                <p>Based on your progress, we suggest aiming for <strong>${weeklyData.nextWeekGoal.toLocaleString()} words</strong> next week. This represents a 10% increase and will help maintain your growth momentum!</p>
            </div>
            
            <p>Remember: every professional writer started exactly where you are now. Your consistency and dedication are the foundation of your future success.</p>
            
            <a href="${buildAppUrl('/writing-dashboard')}" class="cta">Plan Next Week</a>
            
            <p style="margin-top: 30px; font-size: 14px; color: #666;">
                Keep building your writing legacy!<br>
                The BookBridge Team
            </p>
        </div>
    </div>
</body>
</html>
    `;
  }

  /**
   * Get comprehensive writing analytics for a user
   */
  async getWritingAnalytics(userId: string, days: number = 30): Promise<WritingAnalytics> {
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - days);

    const [stats] = await db
      .select({
        totalWords: sum(userAnalytics.wordsWritten),
        totalChapters: sum(userAnalytics.chaptersCompleted),
        totalRecords: count(userAnalytics.id),
        avgEngagement: avg(userAnalytics.engagementScore),
        writingDays: count(userAnalytics.id)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, dateFrom.toISOString().split('T')[0]),
          gte(userAnalytics.wordsWritten, 1)
        )
      );

    const currentStreak = await this.calculateWritingStreak(userId);
    
    // Calculate longest streak from historical data
    let longestStreak = currentStreak;
    try {
      // Get all writing days for this user
      const writingDays = await db
        .select({ date: userAnalytics.date })
        .from(userAnalytics)
        .where(and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.wordsWritten, 1)
        ))
        .orderBy(userAnalytics.date);
      
      if (writingDays.length > 0) {
        let maxStreak = 1;
        let tempStreak = 1;
        
        for (let i = 1; i < writingDays.length; i++) {
          const prevDate = new Date(writingDays[i - 1].date || '');
          const currDate = new Date(writingDays[i].date || '');
          const dayDiff = Math.abs(currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);
          
          if (dayDiff === 1) {
            tempStreak++;
            maxStreak = Math.max(maxStreak, tempStreak);
          } else {
            tempStreak = 1;
          }
        }
        longestStreak = Math.max(currentStreak, maxStreak);
      }
    } catch (streakError) {
      console.error('Error calculating longest streak:', streakError);
    }
    
    // Calculate productivity trend from recent sessions
    let productivityTrend: 'increasing' | 'stable' | 'decreasing' = 'stable';
    try {
      const recentWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const previousWeek = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      
      const [recentWords] = await db
        .select({ total: sql<number>`COALESCE(SUM(${userAnalytics.wordsWritten}), 0)` })
        .from(userAnalytics)
        .where(and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, recentWeek.toISOString().split('T')[0])
        ));
      
      const [previousWords] = await db
        .select({ total: sql<number>`COALESCE(SUM(${userAnalytics.wordsWritten}), 0)` })
        .from(userAnalytics)
        .where(and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, previousWeek.toISOString().split('T')[0]),
          sql`${userAnalytics.date} < ${recentWeek.toISOString().split('T')[0]}`
        ));
      
      const recentTotal = Number(recentWords?.total) || 0;
      const previousTotal = Number(previousWords?.total) || 0;
      
      if (previousTotal > 0) {
        const growthRate = (recentTotal - previousTotal) / previousTotal;
        if (growthRate > 0.1) productivityTrend = 'increasing';
        else if (growthRate < -0.1) productivityTrend = 'decreasing';
      }
    } catch (trendError) {
      console.error('Error calculating productivity trend:', trendError);
    }
    
    return {
      totalWords: Number(stats?.totalWords) || 0,
      totalChapters: Number(stats?.totalChapters) || 0,
      totalSessions: Number(stats?.totalSessions) || 0,
      averageSessionLength: Number(stats?.avgSessionLength) || 0,
      writingDaysThisWeek: Number(stats?.writingDays) || 0,
      currentStreak,
      longestStreak,
      averageWordsPerDay: Math.round((Number(stats?.totalWords) || 0) / days),
      productivityTrend
    };
  }

  /**
   * Set or update a writing goal
   */
  async setWritingGoal(userId: string, goalType: string, targetValue: number, deadline?: Date): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !user.subscriptionTier || !['author', 'self_publisher', 'publisher'].includes(user.subscriptionTier || '')) {
      throw new Error('User not authorized for writing goals');
    }

    // Check if goal already exists
    const [existingGoal] = await db
      .select()
      .from(writingGoals)
      .where(
        and(
          eq(writingGoals.userId, userId),
          eq(writingGoals.goalType, goalType)
        )
      );

    const goalData: InsertWritingGoal = {
      userId,
      goalType,
      targetValue,
      deadline,
      isActive: true,
      metadata: {
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      }
    };

    if (existingGoal) {
      await db
        .update(writingGoals)
        .set(goalData)
        .where(eq(writingGoals.id, existingGoal.id));
    } else {
      await db.insert(writingGoals).values(goalData);
    }

    console.log(`Writing goal set for user ${userId}: ${goalType} = ${targetValue}`);
  }
}

export const writingProgressService = new WritingProgressService();