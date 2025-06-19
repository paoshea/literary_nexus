import { db } from './db';
import { emailService } from './email-service';
import { storage } from './storage';
import { 
  notificationTemplates, 
  userAnalytics, 
  writingGoals,
  notificationDelivery,
  users,
  notifications,
  type NotificationTemplate,
  type UserAnalytics,
  type WritingGoal,
  type User,
  type InsertUserAnalytics,
  type InsertNotificationTemplate,
  type InsertNotificationDelivery,
  type InsertWritingGoal
} from '@shared/schema';
import { eq, and, gte, lte, desc, sum, count } from 'drizzle-orm';

interface NotificationTrigger {
  userId: string;
  templateKey: string;
  personalizedData: Record<string, any>;
  metadata?: Record<string, any>;
}

interface WritingProgressData {
  wordsWritten: number;
  chaptersCompleted: number;
  currentStreak: number;
  goalProgress: number;
  weeklyAverage: number;
}

interface ReaderEngagementData {
  readingTime: number;
  booksCompleted: number;
  commentsReceived: number;
  averageRating: number;
  readerRetention: number;
}

interface SalesAnalyticsData {
  dailyRevenue: number;
  weeklySales: number;
  monthlyGrowth: number;
  topPerformingBook: string;
  revenueGoalProgress: number;
}

class EnhancedNotificationService {
  
  /**
   * Initialize notification templates for all subscription tiers
   */
  async initializeNotificationTemplates(): Promise<void> {
    const templates = [
      // Author Tier Templates (High Priority)
      {
        templateKey: 'author_daily_writing_goal_achieved',
        templateName: 'Daily Writing Goal Achieved',
        subscriptionTier: 'author',
        category: 'progress',
        triggerType: 'milestone',
        emailSubject: '🎉 Daily Writing Goal Achieved - {{wordsWritten}} words!',
        emailBody: this.getAuthorDailyGoalEmailTemplate(),
        inAppTitle: 'Daily Writing Goal Achieved!',
        inAppContent: 'Congratulations! You wrote {{wordsWritten}} words today and achieved your daily goal.',
        actionUrl: '/writing-dashboard',
        personalizationTokens: {
          wordsWritten: 'number',
          goalTarget: 'number',
          currentStreak: 'number',
          encouragement: 'string'
        }
      },
      {
        templateKey: 'author_weekly_progress_summary',
        templateName: 'Weekly Writing Progress Summary',
        subscriptionTier: 'author',
        category: 'analytics',
        triggerType: 'scheduled',
        emailSubject: 'Your Weekly Writing Summary - {{chaptersCompleted}} chapters completed',
        emailBody: this.getAuthorWeeklyProgressEmailTemplate(),
        inAppTitle: 'Weekly Progress Summary',
        inAppContent: 'Your writing progress this week: {{wordsWritten}} words, {{chaptersCompleted}} chapters.',
        actionUrl: '/analytics/author',
        personalizationTokens: {
          wordsWritten: 'number',
          chaptersCompleted: 'number',
          weeklyGoalProgress: 'number',
          nextWeekGoal: 'string'
        }
      },
      {
        templateKey: 'author_milestone_1k_words',
        templateName: '1K Words Milestone Achievement',
        subscriptionTier: 'author',
        category: 'milestone',
        triggerType: 'achievement',
        emailSubject: '🎉 Milestone Achieved: 1,000 Words Written!',
        emailBody: this.getAuthorMilestoneEmailTemplate('1K'),
        inAppTitle: '1K Words Milestone!',
        inAppContent: 'Congratulations! You\'ve reached the 1,000 words milestone. Keep up the great work!',
        actionUrl: '/writing-dashboard',
        personalizationTokens: {
          milestone: 'string',
          totalWords: 'number',
          encouragement: 'string',
          nextMilestone: 'string'
        }
      },
      {
        templateKey: 'author_milestone_5k_words',
        templateName: '5K Words Milestone Achievement',
        subscriptionTier: 'author',
        category: 'milestone',
        triggerType: 'achievement',
        emailSubject: '🚀 Amazing Progress: 5,000 Words Milestone!',
        emailBody: this.getAuthorMilestoneEmailTemplate('5K'),
        inAppTitle: '5K Words Milestone!',
        inAppContent: 'Outstanding! You\'ve written 5,000 words. Your dedication is paying off!',
        actionUrl: '/writing-dashboard',
        personalizationTokens: {
          milestone: 'string',
          totalWords: 'number',
          encouragement: 'string',
          nextMilestone: 'string'
        }
      },
      {
        templateKey: 'author_milestone_10k_words',
        templateName: '10K Words Milestone Achievement',
        subscriptionTier: 'author',
        category: 'milestone',
        triggerType: 'achievement',
        emailSubject: '🏆 Incredible Achievement: 10,000 Words Milestone!',
        emailBody: this.getAuthorMilestoneEmailTemplate('10K'),
        inAppTitle: '10K Words Milestone!',
        inAppContent: 'Extraordinary! You\'ve reached 10,000 words. You\'re well on your way to completing your masterpiece!',
        actionUrl: '/writing-dashboard',
        personalizationTokens: {
          milestone: 'string',
          totalWords: 'number',
          encouragement: 'string',
          nextMilestone: 'string'
        }
      },
      {
        templateKey: 'author_reader_engagement_alert',
        templateName: 'Reader Engagement Alert',
        subscriptionTier: 'author',
        category: 'analytics',
        triggerType: 'event_based',
        emailSubject: 'Great news! {{readersCount}} readers engaged with your latest chapter',
        emailBody: this.getAuthorEngagementEmailTemplate(),
        inAppTitle: 'New Reader Engagement',
        inAppContent: '{{readersCount}} readers have engaged with your latest chapter.',
        actionUrl: '/books/{{bookId}}/analytics',
        personalizationTokens: {
          readersCount: 'number',
          engagementType: 'string',
          bookTitle: 'string',
          chapterTitle: 'string'
        }
      },
      
      // Self-Publishing Author Templates (High Priority)
      {
        templateKey: 'self_publisher_sales_milestone',
        templateName: 'Sales Milestone Achievement',
        subscriptionTier: 'self_publisher',
        category: 'achievement',
        triggerType: 'milestone',
        emailSubject: '🚀 Sales Milestone: ${{revenue}} earned this month!',
        emailBody: this.getSelfPublisherSalesEmailTemplate(),
        inAppTitle: 'Sales Milestone Achieved!',
        inAppContent: 'Congratulations! You\'ve earned ${{revenue}} this month.',
        actionUrl: '/analytics/sales',
        personalizationTokens: {
          revenue: 'number',
          salesCount: 'number',
          growthPercentage: 'number',
          nextMilestone: 'number'
        }
      },
      {
        templateKey: 'self_publisher_market_opportunity',
        templateName: 'Market Opportunity Alert',
        subscriptionTier: 'self_publisher',
        category: 'business_intelligence',
        triggerType: 'real_time',
        emailSubject: 'Market Opportunity: {{genre}} books trending up {{percentage}}%',
        emailBody: this.getMarketOpportunityEmailTemplate(),
        inAppTitle: 'Market Opportunity Detected',
        inAppContent: '{{genre}} books are trending up {{percentage}}% - consider your next publication.',
        actionUrl: '/market-insights',
        personalizationTokens: {
          genre: 'string',
          percentage: 'number',
          opportunity: 'string',
          recommendation: 'string'
        }
      },
      
      // Reader Tier Templates (Medium Priority)
      {
        templateKey: 'reader_book_recommendation',
        templateName: 'Personalized Book Recommendation',
        subscriptionTier: 'reader',
        category: 'discovery',
        triggerType: 'scheduled',
        emailSubject: 'New books you\'ll love - curated for you',
        emailBody: this.getReaderRecommendationEmailTemplate(),
        inAppTitle: 'New Book Recommendations',
        inAppContent: 'We found {{bookCount}} new books matching your interests.',
        actionUrl: '/discover/recommendations',
        personalizationTokens: {
          bookCount: 'number',
          genres: 'array',
          recommendations: 'array'
        }
      }
    ];

    for (const template of templates) {
      await db
        .insert(notificationTemplates)
        .values(template)
        .onConflictDoUpdate({
          target: notificationTemplates.templateKey,
          set: {
            emailSubject: template.emailSubject,
            emailBody: template.emailBody,
            inAppTitle: template.inAppTitle,
            inAppContent: template.inAppContent,
            updatedAt: new Date()
          }
        });
    }
    
    console.log('Notification templates initialized successfully');
  }

  /**
   * Check and trigger Author tier writing progress notifications
   */
  async checkAuthorWritingProgress(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !['author', 'self_publisher', 'publisher'].includes(user.subscriptionTier)) {
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get today's analytics
    const [todaysAnalytics] = await db
      .select()
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, today),
          lte(userAnalytics.date, tomorrow)
        )
      );

    // Get total word count for milestone checking
    const [totalStats] = await db
      .select({
        totalWords: sum(userAnalytics.wordsWritten),
        totalChapters: sum(userAnalytics.chaptersCompleted)
      })
      .from(userAnalytics)
      .where(eq(userAnalytics.userId, userId));

    const totalWords = totalStats?.totalWords || 0;

    // Check for milestone achievements
    await this.checkWordCountMilestones(userId, totalWords);

    // Get active writing goals
    const activeGoals = await db
      .select()
      .from(writingGoals)
      .where(
        eq(writingGoals.userId, userId)
      );

    if (todaysAnalytics && activeGoals.length > 0) {
      for (const goal of activeGoals) {
        if (goal.goalType === 'daily_words' && todaysAnalytics.wordsWritten >= goal.targetValue) {
          await this.triggerNotification({
            userId,
            templateKey: 'author_daily_writing_goal_achieved',
            personalizedData: {
              wordsWritten: todaysAnalytics.wordsWritten,
              goalTarget: goal.targetValue,
              currentStreak: await this.calculateWritingStreak(userId),
              encouragement: this.getEncouragementMessage(todaysAnalytics.wordsWritten, goal.targetValue)
            }
          });
        }
      }
    }
  }

  /**
   * Check for word count milestones and trigger celebrations
   */
  async checkWordCountMilestones(userId: string, totalWords: number): Promise<void> {
    console.log(`Checking milestones for user ${userId} with ${totalWords} total words`);
    const milestones = [
      { threshold: 1000, key: 'author_milestone_1k_words', name: '1K' },
      { threshold: 5000, key: 'author_milestone_5k_words', name: '5K' },
      { threshold: 10000, key: 'author_milestone_10k_words', name: '10K' },
      { threshold: 25000, key: 'author_milestone_25k_words', name: '25K' },
      { threshold: 50000, key: 'author_milestone_50k_words', name: '50K' },
      { threshold: 100000, key: 'author_milestone_100k_words', name: '100K' }
    ];

    for (const milestone of milestones) {
      if (totalWords >= milestone.threshold) {
        // Check if we've already sent this milestone notification
        const existingNotification = await db
          .select()
          .from(notificationDelivery)
          .where(
            and(
              eq(notificationDelivery.userId, userId),
              eq(notificationDelivery.templateKey, milestone.key)
            )
          )
          .limit(1);

        if (existingNotification.length === 0) {
          const nextMilestone = milestones.find(m => m.threshold > totalWords);
          
          await this.triggerNotification({
            userId,
            templateKey: milestone.key,
            personalizedData: {
              milestone: milestone.name,
              totalWords,
              encouragement: this.getMilestoneEncouragement(milestone.name),
              nextMilestone: nextMilestone ? `${nextMilestone.name} words` : 'Keep writing amazing content!'
            }
          });

          console.log(`Triggered ${milestone.name} words milestone for user ${userId}`);
        }
      }
    }
  }

  /**
   * Get milestone-specific encouragement messages
   */
  private getMilestoneEncouragement(milestone: string): string {
    const messages: Record<string, string> = {
      '1K': 'You\'ve taken the first major step on your writing journey! Every great book starts with the first thousand words.',
      '5K': 'You\'re building real momentum! Your story is taking shape and your dedication is showing.',
      '10K': 'Outstanding progress! You\'ve written enough for a short story or several chapters. Keep the creative energy flowing!',
      '25K': 'You\'re officially in novel territory! Your commitment to your craft is truly inspiring.',
      '50K': 'Incredible achievement! You\'ve written a full-length novel. Your perseverance is remarkable.',
      '100K': 'Legendary status achieved! You\'ve created an epic work. Your dedication to storytelling is extraordinary.'
    };
    return messages[milestone] || 'Amazing work on reaching this writing milestone!';
  }

  /**
   * Generate weekly progress summary for authors
   */
  async sendWeeklyProgressSummary(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !['author', 'self_publisher', 'publisher'].includes(user.subscriptionTier)) {
      return;
    }

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyStats = await db
      .select({
        totalWords: sum(userAnalytics.wordsWritten),
        totalChapters: sum(userAnalytics.chaptersCompleted),
        days: count(userAnalytics.id)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, weekAgo)
        )
      );

    const stats = weeklyStats[0];
    if (stats && (stats.totalWords > 0 || stats.totalChapters > 0)) {
      const weeklyGoalProgress = await this.calculateWeeklyGoalProgress(userId);
      const nextWeekGoal = await this.generateNextWeekGoal(userId, stats.totalWords || 0);
      const writingStreak = await this.calculateWritingStreak(userId);
      
      await this.triggerNotification({
        userId,
        templateKey: 'author_weekly_progress_summary',
        personalizedData: {
          wordsWritten: stats.totalWords || 0,
          chaptersCompleted: stats.totalChapters || 0,
          weeklyGoalProgress,
          nextWeekGoal,
          writingStreak,
          averageDaily: Math.round((stats.totalWords || 0) / 7),
          weeklyInsight: this.generateWeeklyInsight(stats.totalWords || 0, stats.totalChapters || 0)
        }
      });
    }
  }

  /**
   * Generate personalized weekly insights
   */
  private generateWeeklyInsight(wordsWritten: number, chaptersCompleted: number): string {
    if (wordsWritten >= 7000) {
      return 'Exceptional productivity! You\'re averaging over 1,000 words per day - you\'re on track for remarkable achievements.';
    } else if (wordsWritten >= 3500) {
      return 'Great consistency! You\'re maintaining a solid writing pace that will lead to significant progress.';
    } else if (wordsWritten >= 1750) {
      return 'Good progress! Keep building your writing habit - every word brings you closer to your goals.';
    } else {
      return 'Every word counts! Consider setting small daily goals to build momentum for next week.';
    }
  }

  /**
   * Calculate writing streak in days
   */
  private async calculateWritingStreak(userId: string): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentAnalytics = await db
      .select()
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, thirtyDaysAgo)
        )
      )
      .orderBy(desc(userAnalytics.date));

    let streak = 0;
    const today = new Date();
    let currentDate = new Date(today);
    currentDate.setHours(0, 0, 0, 0);

    for (const analytics of recentAnalytics) {
      const analyticsDate = new Date(analytics.date);
      analyticsDate.setHours(0, 0, 0, 0);
      
      if (analyticsDate.getTime() === currentDate.getTime() && analytics.wordsWritten > 0) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  /**
   * Calculate weekly goal progress percentage
   */
  private async calculateWeeklyGoalProgress(userId: string): Promise<number> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [weeklyStats] = await db
      .select({
        totalWords: sum(userAnalytics.wordsWritten)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, weekAgo)
        )
      );

    const wordsThisWeek = weeklyStats?.totalWords || 0;
    const weeklyGoal = 7000; // Default weekly goal of 1000 words per day
    
    return Math.min(100, Math.round((wordsThisWeek / weeklyGoal) * 100));
  }

  /**
   * Generate next week's recommended goal
   */
  private async generateNextWeekGoal(userId: string, thisWeekWords: number): Promise<string> {
    if (thisWeekWords >= 7000) {
      return 'Challenge yourself with 8,000+ words next week!';
    } else if (thisWeekWords >= 3500) {
      return 'Aim for 5,000-6,000 words to build on this week\'s progress.';
    } else if (thisWeekWords >= 1750) {
      return 'Set a goal of 3,000-4,000 words to maintain momentum.';
    } else {
      return 'Start with a modest goal of 1,500-2,000 words to build consistency.';
    }
  }

  /**
   * Get milestone email template
   */
  private getAuthorMilestoneEmailTemplate(milestone: string): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">🏆</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Milestone Achieved!</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 24px; color: #FFD700;">${milestone} Words Written!</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">{{totalWords}} total words and counting</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 15px 0; font-size: 16px; line-height: 1.6;">{{encouragement}}</p>
            <p style="margin: 0; font-size: 14px; opacity: 0.8;">Next milestone: {{nextMilestone}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Progress Dashboard</a>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Track reader engagement and notify authors
   */
  async notifyReaderEngagement(authorId: string, engagementData: ReaderEngagementData): Promise<void> {
    const user = await storage.getUser(authorId);
    if (!user || !['author', 'self_publisher', 'publisher'].includes(user.subscriptionTier)) {
      return;
    }

    if (engagementData.commentsReceived > 0 || engagementData.readingTime > 30) {
      await this.triggerNotification({
        userId: authorId,
        templateKey: 'author_reader_engagement_alert',
        personalizedData: {
          readersCount: engagementData.commentsReceived,
          engagementType: engagementData.commentsReceived > 0 ? 'comments' : 'reading time',
          readingTime: engagementData.readingTime,
          averageRating: engagementData.averageRating
        }
      });
    }
  }

  /**
   * Check sales milestones for self-publishing authors
   */
  async checkSalesMilestones(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !['self_publisher', 'publisher'].includes(user.subscriptionTier)) {
      return;
    }

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthlyStats = await db
      .select({
        totalRevenue: sum(userAnalytics.revenue),
        totalSales: sum(userAnalytics.salesCount)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, monthStart)
        )
      );

    const stats = monthlyStats[0];
    const revenue = parseFloat(stats.totalRevenue?.toString() || '0');
    
    // Check for milestone achievements ($100, $500, $1000)
    const milestones = [100, 500, 1000];
    for (const milestone of milestones) {
      if (revenue >= milestone) {
        // Check if we already notified for this milestone this month
        const existingNotification = await this.checkExistingMilestoneNotification(userId, milestone, monthStart);
        if (!existingNotification) {
          await this.triggerNotification({
            userId,
            templateKey: 'self_publisher_sales_milestone',
            personalizedData: {
              revenue: revenue,
              salesCount: stats.totalSales || 0,
              growthPercentage: await this.calculateMonthlyGrowth(userId),
              nextMilestone: milestones.find(m => m > revenue) || (milestone * 2)
            },
            metadata: { milestone, month: monthStart.toISOString() }
          });
        }
      }
    }
  }

  /**
   * Core notification triggering method
   */
  private async triggerNotification(trigger: NotificationTrigger): Promise<void> {
    const template = await db
      .select()
      .from(notificationTemplates)
      .where(eq(notificationTemplates.templateKey, trigger.templateKey))
      .limit(1);

    if (!template[0]) {
      console.error(`Template not found: ${trigger.templateKey}`);
      return;
    }

    const user = await storage.getUser(trigger.userId);
    if (!user || !user.email) {
      console.error(`User not found or no email: ${trigger.userId}`);
      return;
    }

    const templateData = template[0];
    
    // Personalize content
    const personalizedEmailSubject = this.personalizeContent(templateData.emailSubject, trigger.personalizedData);
    const personalizedEmailBody = this.personalizeContent(templateData.emailBody, trigger.personalizedData);
    const personalizedInAppTitle = this.personalizeContent(templateData.inAppTitle, trigger.personalizedData);
    const personalizedInAppContent = this.personalizeContent(templateData.inAppContent, trigger.personalizedData);

    // Create in-app notification
    const notification = await storage.createNotification({
      userId: trigger.userId,
      type: templateData.category,
      title: personalizedInAppTitle,
      content: personalizedInAppContent,
      metadata: {
        templateKey: trigger.templateKey,
        personalizedData: trigger.personalizedData,
        ...trigger.metadata
      },
      actionUrl: templateData.actionUrl,
      isRead: false
    });

    // Send email if user has email notifications enabled
    if (user.emailNotifications && user.email) {
      const emailSent = await emailService.sendEmail({
        to: user.email,
        subject: personalizedEmailSubject,
        html: personalizedEmailBody
      });

      // Track delivery
      await db.insert(notificationDelivery).values({
        notificationId: notification.id,
        userId: trigger.userId,
        templateId: templateData.id,
        deliveryMethod: emailSent ? 'both' : 'in_app',
        emailDelivered: emailSent,
        inAppViewed: false,
        deliveredAt: new Date()
      });
    }
  }

  /**
   * Helper methods for content personalization and data calculation
   */
  private personalizeContent(content: string, data: Record<string, any>): string {
    let personalizedContent = content;
    for (const [key, value] of Object.entries(data)) {
      const placeholder = `{{${key}}}`;
      personalizedContent = personalizedContent.replace(new RegExp(placeholder, 'g'), String(value));
    }
    return personalizedContent;
  }

  private async calculateWritingStreak(userId: string): Promise<number> {
    const today = new Date();
    let streak = 0;
    let currentDate = new Date(today);

    while (true) {
      const dayStart = new Date(currentDate);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const [dayAnalytics] = await db
        .select()
        .from(userAnalytics)
        .where(
          and(
            eq(userAnalytics.userId, userId),
            gte(userAnalytics.date, dayStart),
            lte(userAnalytics.date, dayEnd)
          )
        );

      if (dayAnalytics && dayAnalytics.wordsWritten > 0) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  private async calculateWeeklyGoalProgress(userId: string): Promise<number> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyGoals = await db
      .select()
      .from(writingGoals)
      .where(
        and(
          eq(writingGoals.userId, userId),
          eq(writingGoals.goalType, 'weekly_words')
        )
      );

    if (weeklyGoals.length === 0) return 0;

    const weeklyStats = await db
      .select({ totalWords: sum(userAnalytics.wordsWritten) })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, weekAgo)
        )
      );

    const wordsWritten = weeklyStats[0]?.totalWords || 0;
    const goal = weeklyGoals[0].targetValue;
    
    return Math.round((Number(wordsWritten) / goal) * 100);
  }

  /**
   * Check revenue milestones for self-publishing authors
   */
  async checkRevenueMilestones(userId: string, newRevenue: number): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !['self_publisher', 'publisher'].includes(user.subscriptionTier)) {
      return;
    }

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthlyStats = await db
      .select({
        totalRevenue: sum(userAnalytics.revenue)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          sql`${userAnalytics.date} >= ${monthStart.toISOString().split('T')[0]}`
        )
      );

    const totalMonthlyRevenue = monthlyStats[0]?.totalRevenue || 0;
    const milestones = [100, 500, 1000, 2500, 5000, 10000];

    for (const milestone of milestones) {
      const previousTotal = totalMonthlyRevenue - newRevenue;
      if (previousTotal < milestone && totalMonthlyRevenue >= milestone) {
        await this.triggerNotification({
          userId,
          templateKey: 'self_publisher_revenue_milestone',
          personalizedData: {
            firstName: user.firstName || 'Author',
            milestone,
            totalRevenue: totalMonthlyRevenue,
            nextMilestone: milestones.find(m => m > milestone) || 25000,
            achievement: this.getRevenueMilestoneAchievement(milestone),
            baseUrl: process.env.BASE_URL || 'https://bookbridge.app'
          }
        });
      }
    }
  }

  /**
   * Check daily sales goals for self-publishing authors
   */
  async checkDailySalesGoals(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !['self_publisher', 'publisher'].includes(user.subscriptionTier)) {
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaysSales = await db
      .select()
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          sql`${userAnalytics.date} = ${today.toISOString().split('T')[0]}`
        )
      )
      .limit(1);

    if (todaysSales.length > 0) {
      const sales = todaysSales[0];
      
      if ((sales.salesCount || 0) === 1) {
        await this.triggerNotification({
          userId,
          templateKey: 'self_publisher_daily_sale_notification',
          personalizedData: {
            firstName: user.firstName || 'Author',
            saleAmount: sales.revenue || 0,
            booksSold: sales.salesCount || 0,
            baseUrl: process.env.BASE_URL || 'https://bookbridge.app'
          }
        });
      }

      if ((sales.salesCount || 0) >= 5 && (sales.salesCount || 0) % 5 === 0) {
        await this.triggerNotification({
          userId,
          templateKey: 'self_publisher_daily_sales_milestone',
          personalizedData: {
            booksSold: sales.salesCount || 0,
            dailyRevenue: sales.revenue || 0,
            milestone: `${sales.salesCount} books`,
            baseUrl: process.env.BASE_URL || 'https://bookbridge.app'
          }
        });
      }
    }
  }

  /**
   * Send weekly sales report for self-publishing authors
   */
  async sendWeeklySalesReport(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !['self_publisher', 'publisher'].includes(user.subscriptionTier)) {
      return;
    }

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyStats = await db
      .select({
        totalRevenue: sum(userAnalytics.revenue),
        totalBooksSold: sum(userAnalytics.salesCount),
        activeDays: count(userAnalytics.id)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          sql`${userAnalytics.date} >= ${weekAgo.toISOString().split('T')[0]}`,
          sql`${userAnalytics.revenue} > 0`
        )
      );

    const stats = weeklyStats[0];
    if (stats && (stats.totalRevenue > 0 || stats.totalBooksSold > 0)) {
      await this.triggerNotification({
        userId,
        templateKey: 'self_publisher_weekly_sales_report',
        personalizedData: {
          firstName: user.firstName || 'Author',
          weeklyRevenue: stats.totalRevenue || 0,
          booksSold: stats.totalBooksSold || 0,
          activeSalesDays: stats.activeDays || 0,
          weeklyInsights: await this.generateWeeklySalesInsights(userId, stats),
          baseUrl: process.env.BASE_URL || 'https://bookbridge.app'
        }
      });
    }
  }

  private getRevenueMilestoneAchievement(milestone: number): string {
    const achievements = {
      100: "First Century - You've earned your first $100!",
      500: "Strong Foundation - Building sustainable income!",
      1000: "Four Figures - You've reached $1,000 monthly!",
      2500: "Growing Business - Significant revenue stream!",
      5000: "Successful Author - $5,000 monthly achievement!",
      10000: "Professional Publisher - Five-figure monthly income!"
    };
    return achievements[milestone] || "Outstanding revenue milestone reached!";
  }

  private async generateWeeklySalesInsights(userId: string, stats: any): Promise<string[]> {
    const insights = [];
    const averageDailyRevenue = (stats.totalRevenue || 0) / 7;
    const conversionRate = (stats.totalBooksSold || 0) / (stats.activeDays || 1);

    if (averageDailyRevenue > 50) {
      insights.push("Excellent daily revenue average - you're building strong momentum!");
    } else if (averageDailyRevenue > 20) {
      insights.push("Good daily revenue trend - consider increasing marketing efforts.");
    } else {
      insights.push("Focus on marketing and reader engagement to boost daily sales.");
    }

    if (conversionRate > 3) {
      insights.push("Strong sales conversion - your books are resonating with readers!");
    } else {
      insights.push("Consider optimizing book descriptions and pricing for better conversion.");
    }

    if ((stats.activeDays || 0) >= 5) {
      insights.push("Consistent sales activity throughout the week shows market traction.");
    }

    return insights;
  }

  private async generateNextWeekGoal(userId: string, currentWeekWords: number): Promise<string> {
    const avgWeekly = currentWeekWords;
    const suggested = Math.round(avgWeekly * 1.1); // 10% increase
    return `Aim for ${suggested} words next week to maintain your growth momentum!`;
  }

  private async calculateMonthlyGrowth(userId: string): Promise<number> {
    const thisMonth = new Date();
    thisMonth.setDate(1);
    
    const lastMonth = new Date(thisMonth);
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    
    const thisMonthEnd = new Date(thisMonth);
    thisMonthEnd.setMonth(thisMonthEnd.getMonth() + 1);

    const [thisMonthStats, lastMonthStats] = await Promise.all([
      db.select({ revenue: sum(userAnalytics.revenue) })
        .from(userAnalytics)
        .where(and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, thisMonth),
          lte(userAnalytics.date, thisMonthEnd)
        )),
      db.select({ revenue: sum(userAnalytics.revenue) })
        .from(userAnalytics)
        .where(and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, lastMonth),
          lte(userAnalytics.date, thisMonth)
        ))
    ]);

    const thisRevenue = parseFloat(thisMonthStats[0]?.revenue?.toString() || '0');
    const lastRevenue = parseFloat(lastMonthStats[0]?.revenue?.toString() || '0');
    
    if (lastRevenue === 0) return 0;
    return Math.round(((thisRevenue - lastRevenue) / lastRevenue) * 100);
  }

  private async checkExistingMilestoneNotification(userId: string, milestone: number, monthStart: Date): Promise<boolean> {
    const existing = await db
      .select()
      .from(notificationDelivery)
      .innerJoin(notifications, eq(notificationDelivery.notificationId, notifications.id))
      .where(
        and(
          eq(notificationDelivery.userId, userId),
          gte(notificationDelivery.deliveredAt, monthStart)
        )
      );

    return existing.some((record: any) => 
      record.notifications.metadata?.milestone === milestone
    );
  }

  private getEncouragementMessage(wordsWritten: number, goalTarget: number): string {
    const overAchievement = ((wordsWritten - goalTarget) / goalTarget) * 100;
    
    if (overAchievement > 50) return "Outstanding! You're on fire today!";
    if (overAchievement > 20) return "Excellent work! You've exceeded your goal!";
    if (overAchievement > 0) return "Great job reaching your daily target!";
    return "Congratulations on achieving your goal!";
  }

  /**
   * Email Templates
   */
  private getAuthorDailyGoalEmailTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background: #f8f9fa; }
          .stats { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .cta { background: #28a745; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Daily Goal Achieved!</h1>
            <p>{{encouragement}}</p>
          </div>
          <div class="content">
            <div class="stats">
              <h3>Today's Writing Progress</h3>
              <p><strong>Words Written:</strong> {{wordsWritten}}</p>
              <p><strong>Goal Target:</strong> {{goalTarget}}</p>
              <p><strong>Current Streak:</strong> {{currentStreak}} days</p>
            </div>
            <p>Keep up the momentum! Consistent daily writing is the key to completing your book.</p>
            <a href="{{baseUrl}}/writing-dashboard" class="cta">View Writing Dashboard</a>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private getAuthorWeeklyProgressEmailTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
          .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; }
          .content { padding: 30px; background: #f8f9fa; }
          .progress-bar { background: #e9ecef; height: 20px; border-radius: 10px; overflow: hidden; margin: 10px 0; }
          .progress-fill { background: linear-gradient(90deg, #28a745, #20c997); height: 100%; transition: width 0.3s ease; }
          .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
          .stat-card { background: white; padding: 20px; border-radius: 8px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📊 Your Weekly Writing Summary</h1>
            <p>Here's how your writing progressed this week</p>
          </div>
          <div class="content">
            <div class="stats-grid">
              <div class="stat-card">
                <h3>{{wordsWritten}}</h3>
                <p>Words Written</p>
              </div>
              <div class="stat-card">
                <h3>{{chaptersCompleted}}</h3>
                <p>Chapters Completed</p>
              </div>
            </div>
            <div>
              <h4>Weekly Goal Progress</h4>
              <div class="progress-bar">
                <div class="progress-fill" style="width: {{weeklyGoalProgress}}%"></div>
              </div>
              <p>{{weeklyGoalProgress}}% of weekly goal achieved</p>
            </div>
            <p><strong>Next Week:</strong> {{nextWeekGoal}}</p>
            <a href="{{baseUrl}}/analytics/author" class="cta">View Detailed Analytics</a>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private getAuthorEngagementEmailTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
          .header { background: linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%); color: #2c3e50; padding: 30px; text-align: center; }
          .engagement-highlight { background: #fff3cd; border: 1px solid #ffeaa7; padding: 20px; border-radius: 8px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📚 Reader Engagement Alert</h1>
            <p>Your content is resonating with readers!</p>
          </div>
          <div class="content">
            <div class="engagement-highlight">
              <h3>{{readersCount}} readers engaged with your latest content</h3>
              <p>Engagement type: {{engagementType}}</p>
              <p>This shows your writing is connecting with your audience!</p>
            </div>
            <a href="{{baseUrl}}/books/analytics" class="cta">View Reader Analytics</a>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private getSelfPublisherSalesEmailTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
          .header { background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%); color: #2c3e50; padding: 30px; text-align: center; }
          .milestone { background: #d4edda; border: 1px solid #c3e6cb; padding: 25px; border-radius: 8px; text-align: center; margin: 20px 0; }
          .revenue { font-size: 2.5em; font-weight: bold; color: #28a745; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚀 Sales Milestone Achieved!</h1>
            <p>Your publishing business is growing!</p>
          </div>
          <div class="content">
            <div class="milestone">
              <div class="revenue">${{revenue}}</div>
              <p>Earned this month</p>
              <p><strong>{{salesCount}}</strong> sales • <strong>{{growthPercentage}}%</strong> growth</p>
            </div>
            <p>Next milestone: ${{nextMilestone}} - You're on track to achieve it!</p>
            <a href="{{baseUrl}}/analytics/sales" class="cta">View Sales Dashboard</a>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private getMarketOpportunityEmailTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
          .header { background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%); color: #2c3e50; padding: 30px; text-align: center; }
          .opportunity { background: #e3f2fd; border-left: 4px solid #2196f3; padding: 20px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📈 Market Opportunity Alert</h1>
            <p>Time to capitalize on market trends!</p>
          </div>
          <div class="content">
            <div class="opportunity">
              <h3>{{genre}} books are trending up {{percentage}}%</h3>
              <p><strong>Opportunity:</strong> {{opportunity}}</p>
              <p><strong>Recommendation:</strong> {{recommendation}}</p>
            </div>
            <a href="{{baseUrl}}/market-insights" class="cta">Explore Market Data</a>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  private getReaderRecommendationEmailTemplate(): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
          .book-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
          .book-card { background: white; padding: 15px; border-radius: 8px; border: 1px solid #dee2e6; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📖 Books You'll Love</h1>
            <p>Curated recommendations just for you</p>
          </div>
          <div class="content">
            <p>We found {{bookCount}} new books matching your reading preferences!</p>
            <a href="{{baseUrl}}/discover/recommendations" class="cta">Explore Recommendations</a>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

export const enhancedNotificationService = new EnhancedNotificationService();