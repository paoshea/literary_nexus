import { DatabaseStorage } from './storage';
import { db } from './db'; // Import database connection directly
import { users, notifications, userNotificationSettings } from '../shared/schema';
import { eq, and, desc, gte, lte } from 'drizzle-orm';

export interface NotificationData {
  id: string;
  userId: number;
  type: 'achievement' | 'level_up' | 'milestone' | 'daily_summary' | 'weekly_highlight' | 'monthly_report';
  title: string;
  message: string;
  data?: any;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  isRead: boolean;
  createdAt: Date;
  scheduledFor?: Date;
}

export interface NotificationSettings {
  userId: number;
  enableRealTime: boolean;
  enableDailySummary: boolean;
  enableWeeklyHighlights: boolean;
  enableMonthlyReports: boolean;
  enableAchievements: boolean;
  enableMilestones: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
  preferredTime?: string;
}

export interface DailySummaryData {
  date: string;
  totalPoints: number;
  newAchievements: number;
  milestonesReached: number;
  writingTime: number;
  wordsWritten: number;
  booksRead: number;
  communityActions: number;
  streakStatus: {
    current: number;
    type: string;
    isActive: boolean;
  };
  encouragement: string;
  nextGoals: string[];
}

export interface WeeklyHighlightData {
  weekStart: string;
  weekEnd: string;
  topAchievements: Array<{
    name: string;
    tier: string;
    points: number;
  }>;
  totalProgress: {
    points: number;
    achievements: number;
    milestones: number;
  };
  bestStreak: {
    type: string;
    length: number;
  };
  weeklyGoals: string[];
  motivationalMessage: string;
}

export interface MonthlyReportData {
  month: string;
  year: number;
  totalStats: {
    points: number;
    achievements: number;
    milestones: number;
    level: number;
    levelName: string;
  };
  categoryBreakdown: {
    writing: number;
    reading: number;
    community: number;
    platform: number;
  };
  topMoments: Array<{
    date: string;
    title: string;
    description: string;
    type: string;
  }>;
  monthlyInsights: string[];
  nextMonthGoals: string[];
}

class NotificationService {
  constructor(private storage: DatabaseStorage) {}

  /**
   * Create a new notification
   */
  async createNotification(notification: Omit<NotificationData, 'id' | 'createdAt'>): Promise<NotificationData> {
    const newNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...notification,
      createdAt: new Date()
    };

    // Store in database
    await db.insert(notifications).values({
      id: newNotification.id,
      userId: newNotification.userId,
      type: newNotification.type,
      title: newNotification.title,
      message: newNotification.message,
      data: JSON.stringify(newNotification.data || {}),
      priority: newNotification.priority,
      isRead: newNotification.isRead,
      scheduledFor: newNotification.scheduledFor,
      createdAt: newNotification.createdAt
    });

    return newNotification;
  }

  /**
   * Get user notifications with pagination
   */
  async getUserNotifications(userId: number, limit = 20, offset = 0): Promise<NotificationData[]> {
    const results = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, parseInt(userId.toString())))
      .orderBy(desc(notifications.createdAt))
      .limit(limit)
      .offset(offset);

    return results.map((row: any) => ({
      id: row.id,
      userId: row.userId,
      type: row.type as NotificationData['type'],
      title: row.title,
      message: row.message,
      data: row.data ? JSON.parse(row.data) : undefined,
      priority: row.priority as NotificationData['priority'],
      isRead: row.isRead,
      createdAt: row.createdAt,
      scheduledFor: row.scheduledFor || undefined
    }));
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, userId: number): Promise<boolean> {
    const result = await this.storage.db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));

    return result.rowCount > 0;
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: number): Promise<boolean> {
    const result = await this.storage.db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));

    return result.rowCount > 0;
  }

  /**
   * Get user notification settings
   */
  async getUserSettings(userId: number): Promise<NotificationSettings> {
    const settings = await this.storage.db
      .select()
      .from(userNotificationSettings)
      .where(eq(userNotificationSettings.userId, userId))
      .limit(1);

    if (settings.length === 0) {
      // Return default settings
      return {
        userId,
        enableRealTime: true,
        enableDailySummary: true,
        enableWeeklyHighlights: true,
        enableMonthlyReports: true,
        enableAchievements: true,
        enableMilestones: true,
        preferredTime: '09:00'
      };
    }

    const setting = settings[0];
    return {
      userId: setting.userId,
      enableRealTime: setting.enableRealTime,
      enableDailySummary: setting.enableDailySummary,
      enableWeeklyHighlights: setting.enableWeeklyHighlights,
      enableMonthlyReports: setting.enableMonthlyReports,
      enableAchievements: setting.enableAchievements,
      enableMilestones: setting.enableMilestones,
      quietHoursStart: setting.quietHoursStart || undefined,
      quietHoursEnd: setting.quietHoursEnd || undefined,
      preferredTime: setting.preferredTime || '09:00'
    };
  }

  /**
   * Update user notification settings
   */
  async updateUserSettings(userId: number, settings: Partial<NotificationSettings>): Promise<boolean> {
    try {
      await this.storage.db
        .insert(userNotificationSettings)
        .values({
          userId,
          enableRealTime: settings.enableRealTime ?? true,
          enableDailySummary: settings.enableDailySummary ?? true,
          enableWeeklyHighlights: settings.enableWeeklyHighlights ?? true,
          enableMonthlyReports: settings.enableMonthlyReports ?? true,
          enableAchievements: settings.enableAchievements ?? true,
          enableMilestones: settings.enableMilestones ?? true,
          quietHoursStart: settings.quietHoursStart,
          quietHoursEnd: settings.quietHoursEnd,
          preferredTime: settings.preferredTime || '09:00'
        })
        .onConflictDoUpdate({
          target: userNotificationSettings.userId,
          set: {
            enableRealTime: settings.enableRealTime ?? true,
            enableDailySummary: settings.enableDailySummary ?? true,
            enableWeeklyHighlights: settings.enableWeeklyHighlights ?? true,
            enableMonthlyReports: settings.enableMonthlyReports ?? true,
            enableAchievements: settings.enableAchievements ?? true,
            enableMilestones: settings.enableMilestones ?? true,
            quietHoursStart: settings.quietHoursStart,
            quietHoursEnd: settings.quietHoursEnd,
            preferredTime: settings.preferredTime || '09:00'
          }
        });

      return true;
    } catch (error) {
      console.error('Error updating notification settings:', error);
      return false;
    }
  }

  /**
   * Create achievement unlock notification
   */
  async notifyAchievementUnlock(userId: number, achievement: any): Promise<void> {
    const settings = await this.getUserSettings(userId);
    
    if (!settings.enableAchievements || !settings.enableRealTime) {
      return;
    }

    await this.createNotification({
      userId,
      type: 'achievement',
      title: 'Achievement Unlocked!',
      message: `You've earned the "${achievement.name}" achievement!`,
      data: { achievement },
      priority: achievement.tier === 'diamond' ? 'urgent' : 'high',
      isRead: false
    });
  }

  /**
   * Create level up notification
   */
  async notifyLevelUp(userId: number, levelInfo: any): Promise<void> {
    const settings = await this.getUserSettings(userId);
    
    if (!settings.enableRealTime) {
      return;
    }

    await this.createNotification({
      userId,
      type: 'level_up',
      title: 'Level Up!',
      message: `Welcome to ${levelInfo.levelName}! You've unlocked new features.`,
      data: { levelInfo },
      priority: 'urgent',
      isRead: false
    });
  }

  /**
   * Create milestone notification
   */
  async notifyMilestone(userId: number, milestone: any): Promise<void> {
    const settings = await this.getUserSettings(userId);
    
    if (!settings.enableMilestones || !settings.enableRealTime) {
      return;
    }

    await this.createNotification({
      userId,
      type: 'milestone',
      title: 'Milestone Reached!',
      message: `${milestone.title}: ${milestone.value} ${milestone.unit}`,
      data: { milestone },
      priority: 'high',
      isRead: false
    });
  }

  /**
   * Generate daily summary
   */
  async generateDailySummary(userId: number): Promise<DailySummaryData> {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Get user's daily stats (would integrate with actual data)
    const summaryData: DailySummaryData = {
      date: today.toISOString().split('T')[0],
      totalPoints: 0,
      newAchievements: 0,
      milestonesReached: 0,
      writingTime: 0,
      wordsWritten: 0,
      booksRead: 0,
      communityActions: 0,
      streakStatus: {
        current: 0,
        type: 'writing',
        isActive: true
      },
      encouragement: "Every word you write brings you closer to your literary goals!",
      nextGoals: [
        "Continue your writing streak",
        "Explore a new book genre",
        "Engage with the community"
      ]
    };

    return summaryData;
  }

  /**
   * Schedule daily summary notification
   */
  async scheduleDailySummary(userId: number): Promise<void> {
    const settings = await this.getUserSettings(userId);
    
    if (!settings.enableDailySummary) {
      return;
    }

    const summaryData = await this.generateDailySummary(userId);
    
    // Schedule for preferred time tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const [hours, minutes] = (settings.preferredTime || '09:00').split(':');
    tomorrow.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    await this.createNotification({
      userId,
      type: 'daily_summary',
      title: 'Your Daily Writing Summary',
      message: `${summaryData.newAchievements} new achievements, ${summaryData.wordsWritten} words written`,
      data: summaryData,
      priority: 'normal',
      isRead: false,
      scheduledFor: tomorrow
    });
  }

  /**
   * Generate weekly highlights
   */
  async generateWeeklyHighlights(userId: number): Promise<WeeklyHighlightData> {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 7);

    const highlightData: WeeklyHighlightData = {
      weekStart: weekStart.toISOString().split('T')[0],
      weekEnd: now.toISOString().split('T')[0],
      topAchievements: [],
      totalProgress: {
        points: 0,
        achievements: 0,
        milestones: 0
      },
      bestStreak: {
        type: 'writing',
        length: 0
      },
      weeklyGoals: [
        "Maintain your writing momentum",
        "Discover new books in your favorite genre",
        "Connect with fellow writers"
      ],
      motivationalMessage: "This week you've shown incredible dedication to your craft. Keep the momentum going!"
    };

    return highlightData;
  }

  /**
   * Generate monthly report
   */
  async generateMonthlyReport(userId: number): Promise<MonthlyReportData> {
    const now = new Date();
    const month = now.toLocaleString('default', { month: 'long' });
    const year = now.getFullYear();

    const reportData: MonthlyReportData = {
      month,
      year,
      totalStats: {
        points: 0,
        achievements: 0,
        milestones: 0,
        level: 1,
        levelName: 'Novice Writer'
      },
      categoryBreakdown: {
        writing: 0,
        reading: 0,
        community: 0,
        platform: 0
      },
      topMoments: [],
      monthlyInsights: [
        "Your consistency in writing has improved significantly",
        "You've engaged more with the community this month",
        "Your reading habits complement your writing style"
      ],
      nextMonthGoals: [
        "Reach the next level",
        "Complete a major writing milestone",
        "Explore advanced platform features"
      ]
    };

    return reportData;
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(userId: number): Promise<number> {
    const result = await this.storage.db
      .select({ count: notifications.id })
      .from(notifications)
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.isRead, false)
      ));

    return result.length;
  }

  /**
   * Check if user is in quiet hours
   */
  private isInQuietHours(settings: NotificationSettings): boolean {
    if (!settings.quietHoursStart || !settings.quietHoursEnd) {
      return false;
    }

    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    return currentTime >= settings.quietHoursStart && currentTime <= settings.quietHoursEnd;
  }

  /**
   * Process scheduled notifications
   */
  async processScheduledNotifications(): Promise<void> {
    const now = new Date();
    
    const scheduled = await this.storage.db
      .select()
      .from(notifications)
      .where(and(
        lte(notifications.scheduledFor, now),
        eq(notifications.isRead, false)
      ));

    for (const notification of scheduled) {
      const settings = await this.getUserSettings(notification.userId);
      
      if (!this.isInQuietHours(settings)) {
        // Notification can be delivered
        await this.storage.db
          .update(notifications)
          .set({ scheduledFor: null })
          .where(eq(notifications.id, notification.id));
      }
    }
  }

  /**
   * Notify about Family Book contribution
   */
  async notifyFamilyBookContribution(userId: number, contributorName: string, quoteText: string, bookTitle: string): Promise<void> {
    await this.createNotification({
      userId,
      type: 'milestone',
      title: 'New Family Book Contribution',
      message: `${contributorName} added a new quote to "${bookTitle}": "${quoteText.substring(0, 100)}${quoteText.length > 100 ? '...' : ''}"`,
      priority: 'normal',
      isRead: false,
      data: {
        bookTitle,
        contributorName,
        quoteText
      }
    });
  }

  /**
   * Notify about platform events
   */
  async notifyPlatformEvent(userId: number, eventType: string, eventData: any): Promise<void> {
    await this.createNotification({
      userId,
      type: 'milestone',
      title: 'Platform Event',
      message: `Platform event: ${eventType}`,
      priority: 'normal',
      isRead: false,
      data: eventData
    });
  }

  /**
   * Notify about new user signup
   */
  async notifyNewUserSignup(userId: number, userEmail: string): Promise<void> {
    await this.createNotification({
      userId,
      type: 'milestone',
      title: 'Welcome to BookBridge',
      message: `Welcome ${userEmail}! Your account has been created successfully.`,
      priority: 'normal',
      isRead: false,
      data: {
        userEmail,
        signupDate: new Date()
      }
    });
  }
}

export const notificationService = new NotificationService(new DatabaseStorage());