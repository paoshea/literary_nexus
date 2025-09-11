import { emailService } from './email-service';
import { storage } from './storage';
import { db } from './db';
import { users, notifications } from '@shared/schema';
import { eq, and, gte, desc } from 'drizzle-orm';

interface NotificationTrigger {
  userId: string;
  type: string;
  data: Record<string, any>;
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

class SimpleNotificationService {
  /**
   * Initialize default notification templates in memory
   */
  private getNotificationTemplates() {
    return {
      // Author Tier Templates
      author_daily_goal_progress: {
        tier: 'author',
        category: 'progress',
        emailSubject: '📝 Daily Writing Progress Update',
        emailTemplate: `
          <h2>Your Daily Writing Progress</h2>
          <p>Hi {{firstName}},</p>
          <p>Here's your writing progress for today:</p>
          <ul>
            <li><strong>Words Written:</strong> {{wordsWritten}}</li>
            <li><strong>Goal Progress:</strong> {{goalProgress}}%</li>
            <li><strong>Current Streak:</strong> {{currentStreak}} days</li>
          </ul>
          <p>{{encouragement}}</p>
          <p>Tomorrow's suggested goal: {{nextGoal}} words</p>
          <p>Keep up the great work!</p>
        `,
        inAppTitle: 'Daily Writing Progress',
        inAppContent: 'You wrote {{wordsWritten}} words today ({{goalProgress}}% of goal)'
      },
      author_weekly_summary: {
        tier: 'author',
        category: 'analytics',
        emailSubject: '📊 Weekly Writing Summary',
        emailTemplate: `
          <h2>Your Weekly Writing Summary</h2>
          <p>Hi {{firstName}},</p>
          <p>Here's your week in writing:</p>
          <ul>
            <li><strong>Total Words:</strong> {{weeklyWords}}</li>
            <li><strong>Chapters Completed:</strong> {{chaptersCompleted}}</li>
            <li><strong>Writing Streak:</strong> {{currentStreak}} days</li>
            <li><strong>Average Daily Words:</strong> {{dailyAverage}}</li>
          </ul>
          <p>{{weeklyEncouragement}}</p>
          <p>Next week's goal: {{nextWeekGoal}}</p>
        `,
        inAppTitle: 'Weekly Writing Summary',
        inAppContent: 'Weekly summary: {{weeklyWords}} words, {{chaptersCompleted}} chapters'
      },
      reader_engagement_alert: {
        tier: 'author',
        category: 'engagement',
        emailSubject: '👥 New Reader Engagement!',
        emailTemplate: `
          <h2>Your Readers Are Engaging!</h2>
          <p>Hi {{firstName}},</p>
          <p>Great news! Your content is getting attention:</p>
          <ul>
            <li><strong>Comments Received:</strong> {{commentsReceived}}</li>
            <li><strong>Reading Time:</strong> {{readingTime}} minutes</li>
            <li><strong>Reader Retention:</strong> {{readerRetention}}%</li>
          </ul>
          <p>Your readers love your work - keep creating!</p>
        `,
        inAppTitle: 'Reader Engagement',
        inAppContent: '{{commentsReceived}} new comments, {{readingTime}}min reading time'
      },
      // Self-Publishing Author Templates
      sales_milestone: {
        tier: 'self_publisher',
        category: 'business_intelligence',
        emailSubject: '🎉 Sales Milestone Achieved!',
        emailTemplate: `
          <h2>Congratulations on Your Sales Milestone!</h2>
          <p>Hi \{{firstName\}},</p>
          <p>You've reached an important milestone:</p>
          <ul>
            <li><strong>Revenue Milestone:</strong> $\{{revenue\}}</li>
            <li><strong>Total Sales:</strong> \{{salesCount\}}</li>
            <li><strong>Monthly Growth:</strong> \{{growthPercentage\}}%</li>
          </ul>
          <p>Next milestone: $\{{nextMilestone\}}</p>
          <p>Your publishing journey is taking off!</p>
        `,
        inAppTitle: 'Sales Milestone',
        inAppContent: 'Reached ${{revenue}} in sales! Next goal: ${{nextMilestone}}'
      },
      market_opportunity: {
        tier: 'self_publisher',
        category: 'marketing',
        emailSubject: '📈 Market Opportunity Alert',
        emailTemplate: `
          <h2>Market Opportunity in Your Genre</h2>
          <p>Hi {{firstName}},</p>
          <p>We've identified a trending opportunity in {{genre}}:</p>
          <ul>
            <li><strong>Trend:</strong> {{trendDescription}}</li>
            <li><strong>Potential Reach:</strong> {{potentialReach}} readers</li>
            <li><strong>Recommended Action:</strong> {{recommendation}}</li>
          </ul>
          <p>Consider this for your next project or marketing campaign!</p>
        `,
        inAppTitle: 'Market Opportunity',
        inAppContent: 'New opportunity in {{genre}}: {{trendDescription}}'
      },
      // Reader Templates
      reading_recommendation: {
        tier: 'reader',
        category: 'engagement',
        emailSubject: '📚 Personalized Reading Recommendations',
        emailTemplate: `
          <h2>Books We Think You'll Love</h2>
          <p>Hi {{firstName}},</p>
          <p>Based on your reading history, here are some recommendations:</p>
          <ul>
            <li><strong>Trending in {{favoriteGenre}}:</strong> {{recommendation1}}</li>
            <li><strong>Similar to {{lastRead}}:</strong> {{recommendation2}}</li>
            <li><strong>New Release:</strong> {{recommendation3}}</li>
          </ul>
          <p>Happy reading!</p>
        `,
        inAppTitle: 'Reading Recommendations',
        inAppContent: 'New books in {{favoriteGenre}} and similar to {{lastRead}}'
      }
    };
  }

  /**
   * Check and trigger Author tier writing progress notifications
   */
  async checkAuthorWritingProgress(userId: string): Promise<void> {
    try {
      const user = await storage.getUser(userId);
      if (!user || user.subscriptionTier !== 'author') return;

      // For demo purposes, simulate writing analytics
      const progressData: WritingProgressData = {
        wordsWritten: Math.floor(Math.random() * 2000) + 500,
        chaptersCompleted: Math.floor(Math.random() * 3),
        currentStreak: Math.floor(Math.random() * 30) + 1,
        goalProgress: Math.floor(Math.random() * 120) + 60,
        weeklyAverage: Math.floor(Math.random() * 1000) + 800
      };

      await this.triggerNotification({
        userId,
        type: 'author_daily_goal_progress',
        data: {
          firstName: user.firstName || 'Author',
          wordsWritten: progressData.wordsWritten,
          goalProgress: progressData.goalProgress,
          currentStreak: progressData.currentStreak,
          encouragement: this.getEncouragementMessage(progressData.wordsWritten, 1500),
          nextGoal: Math.min(progressData.wordsWritten + 200, 2000)
        }
      });

      console.log(`Triggered writing progress notification for author: ${userId}`);
    } catch (error) {
      console.error('Error checking author writing progress:', error);
    }
  }

  /**
   * Generate weekly progress summary for authors
   */
  async sendWeeklyProgressSummary(userId: string): Promise<void> {
    try {
      const user = await storage.getUser(userId);
      if (!user || user.subscriptionTier !== 'author') return;

      const weeklyData = {
        weeklyWords: Math.floor(Math.random() * 10000) + 5000,
        chaptersCompleted: Math.floor(Math.random() * 8) + 2,
        currentStreak: Math.floor(Math.random() * 30) + 1,
        dailyAverage: Math.floor(Math.random() * 1000) + 700
      };

      await this.triggerNotification({
        userId,
        type: 'author_weekly_summary',
        data: {
          firstName: user.firstName || 'Author',
          weeklyWords: weeklyData.weeklyWords,
          chaptersCompleted: weeklyData.chaptersCompleted,
          currentStreak: weeklyData.currentStreak,
          dailyAverage: weeklyData.dailyAverage,
          weeklyEncouragement: this.getWeeklyEncouragement(weeklyData.weeklyWords),
          nextWeekGoal: Math.floor(weeklyData.weeklyWords * 1.1)
        }
      });

      console.log(`Sent weekly summary to author: ${userId}`);
    } catch (error) {
      console.error('Error sending weekly summary:', error);
    }
  }

  /**
   * Track reader engagement and notify authors
   */
  async notifyReaderEngagement(authorId: string, engagementData: ReaderEngagementData): Promise<void> {
    try {
      const user = await storage.getUser(authorId);
      if (!user) return;

      await this.triggerNotification({
        userId: authorId,
        type: 'reader_engagement_alert',
        data: {
          firstName: user.firstName || 'Author',
          commentsReceived: engagementData.commentsReceived,
          readingTime: engagementData.readingTime,
          readerRetention: engagementData.readerRetention
        }
      });

      console.log(`Sent engagement notification to author: ${authorId}`);
    } catch (error) {
      console.error('Error sending engagement notification:', error);
    }
  }

  /**
   * Check sales milestones for self-publishing authors
   */
  async checkSalesMilestones(userId: string): Promise<void> {
    try {
      const user = await storage.getUser(userId);
      if (!user || user.subscriptionTier !== 'self_publisher') return;

      // Simulate sales data
      const salesData: SalesAnalyticsData = {
        dailyRevenue: Math.floor(Math.random() * 500) + 100,
        weeklySales: Math.floor(Math.random() * 50) + 20,
        monthlyGrowth: Math.floor(Math.random() * 50) + 10,
        topPerformingBook: 'Your Latest Novel',
        revenueGoalProgress: Math.floor(Math.random() * 30) + 70
      };

      const milestones = [1000, 2500, 5000, 10000, 25000, 50000];
      const currentRevenue = salesData.dailyRevenue * 30; // Monthly estimate
      
      for (const milestone of milestones) {
        if (currentRevenue >= milestone) {
          await this.triggerNotification({
            userId,
            type: 'sales_milestone',
            data: {
              firstName: user.firstName || 'Author',
              revenue: milestone,
              salesCount: salesData.weeklySales * 4,
              growthPercentage: salesData.monthlyGrowth,
              nextMilestone: milestones.find(m => m > milestone) || (milestone * 2)
            }
          });
          break;
        }
      }

      console.log(`Checked sales milestones for self-publisher: ${userId}`);
    } catch (error) {
      console.error('Error checking sales milestones:', error);
    }
  }

  /**
   * Core notification triggering method
   */
  private async triggerNotification(trigger: NotificationTrigger): Promise<void> {
    try {
      const templates = this.getNotificationTemplates();
      const template = templates[trigger.type as keyof typeof templates];
      
      if (!template) {
        console.error(`Template not found: ${trigger.type}`);
        return;
      }

      const user = await storage.getUser(trigger.userId);
      if (!user || !user.email) {
        console.error(`User not found or no email: ${trigger.userId}`);
        return;
      }

      // Personalize content
      const personalizedSubject = this.personalizeContent(template.emailSubject, trigger.data);
      const personalizedBody = this.personalizeContent(template.emailTemplate, trigger.data);
      const personalizedInApp = this.personalizeContent(template.inAppContent, trigger.data);

      // Send email notification
      const emailSent = await emailService.sendEmail({
        to: user.email,
        subject: personalizedSubject,
        html: personalizedBody
      });

      // Create in-app notification
      await storage.createNotification({
        userId: trigger.userId,
        title: template.inAppTitle,
        message: personalizedInApp,
        type: template.category,
        metadata: { 
          tier: template.tier,
          notificationType: trigger.type,
          emailSent: emailSent
        }
      });

      console.log(`Notification sent to ${user.email}: ${trigger.type}`);
    } catch (error) {
      console.error('Error triggering notification:', error);
    }
  }

  /**
   * Helper methods for content personalization
   */
  private personalizeContent(content: string, data: Record<string, any>): string {
    let personalizedContent = content;
    
    Object.keys(data).forEach(key => {
      const placeholder = `{{${key}}}`;
      personalizedContent = personalizedContent.replace(
        new RegExp(placeholder, 'g'), 
        String(data[key] || '')
      );
    });
    
    return personalizedContent;
  }

  private getEncouragementMessage(wordsWritten: number, goalTarget: number): string {
    const percentage = (wordsWritten / goalTarget) * 100;
    
    if (percentage >= 120) {
      return "Outstanding! You've exceeded your goal by a significant margin. You're on fire! 🔥";
    } else if (percentage >= 100) {
      return "Congratulations! You've met your daily writing goal. Excellent consistency! ✨";
    } else if (percentage >= 80) {
      return "Great progress! You're so close to your goal. Just a little more and you'll nail it! 💪";
    } else if (percentage >= 50) {
      return "Good work so far! You're making steady progress. Keep the momentum going! 📝";
    } else {
      return "Every word counts! Starting is the hardest part, and you've already begun. Keep going! 🌟";
    }
  }

  private getWeeklyEncouragement(weeklyWords: number): string {
    if (weeklyWords >= 10000) {
      return "Incredible week! You're writing at a professional pace. Your dedication is inspiring!";
    } else if (weeklyWords >= 7000) {
      return "Excellent weekly output! You're building strong writing habits. Keep it up!";
    } else if (weeklyWords >= 5000) {
      return "Solid week of writing! You're making consistent progress toward your goals.";
    } else {
      return "Every week of writing counts! Remember, consistency beats perfection. You're improving!";
    }
  }

  /**
   * Test method to trigger sample notifications
   */
  async triggerTestNotifications(userId: string): Promise<void> {
    console.log('Triggering test notifications for user:', userId);
    
    // Test author notifications
    await this.checkAuthorWritingProgress(userId);
    
    // Test reader engagement
    await this.notifyReaderEngagement(userId, {
      readingTime: 45,
      booksCompleted: 2,
      commentsReceived: 5,
      averageRating: 4.7,
      readerRetention: 85
    });
    
    // Test sales milestone (if self-publisher)
    await this.checkSalesMilestones(userId);
    
    console.log('Test notifications triggered successfully');
  }
}

export const simpleNotificationService = new SimpleNotificationService();