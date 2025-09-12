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
  books,
  type NotificationTemplate,
  type UserAnalytics,
  type WritingGoal,
  type User,
  type InsertUserAnalytics,
  type InsertNotificationTemplate,
  type InsertNotificationDelivery,
  type InsertWritingGoal
} from '../shared/schema';
import { eq, and, gte, lte, lt, desc, sum, count, sql, avg } from 'drizzle-orm';

interface NotificationTrigger {
  userId: string;
  templateKey: string;
  personalizedData: Record<string, any>;
  metadata?: Record<string, any>;
}

interface TierSpecificNotificationOptions {
  subscriptionTier: string;
  priorityLevel: 'low' | 'medium' | 'high' | 'urgent';
  category: 'discovery' | 'engagement' | 'business_intelligence' | 'enterprise_management' | 'administrative';
  deliveryChannels: ('email' | 'in_app' | 'push')[];
}

interface ReaderEngagementMetrics {
  booksRead: number;
  readingTime: number; // in minutes
  commentsLeft: number;
  averageRating: number;
  clubParticipation: number;
}

interface AuthorBusinessMetrics {
  dailyRevenue: number;
  weeklySales: number;
  bookViews: number;
  readerEngagement: number;
  marketingROI: number;
}

interface PublisherEnterpriseMetrics {
  portfolioPerformance: number;
  authorRetention: number;
  complianceScore: number;
  marketShareTrend: number;
}

class TierSpecificNotificationService {
  
  /**
   * Initialize all tier-specific notification templates
   */
  async initializeTierNotificationTemplates(): Promise<void> {
    const templates = [
      // READER TIER NOTIFICATIONS - Discovery & Engagement
      {
        templateKey: 'reader_personalized_recommendations',
        templateName: 'Personalized Book Recommendations',
        subscriptionTier: 'reader',
        category: 'discovery',
        triggerType: 'scheduled',
        emailSubject: '📚 New books perfectly matched to your reading taste',
        emailBody: this.getReaderRecommendationEmailTemplate(),
        inAppTitle: 'Personalized Recommendations',
        inAppContent: 'We found {{bookCount}} new books based on your reading history and preferences.',
        actionUrl: '/discover/recommendations',
        personalizationTokens: {
          bookCount: 'number',
          topGenres: 'array',
          authorRecommendations: 'array',
          readingTimeEstimate: 'string'
        }
      },
      {
        templateKey: 'reader_reading_streak_celebration',
        templateName: 'Reading Streak Celebration',
        subscriptionTier: 'reader',
        category: 'engagement',
        triggerType: 'milestone',
        emailSubject: '🔥 Amazing! {{streakDays}}-day reading streak achieved!',
        emailBody: this.getReaderStreakEmailTemplate(),
        inAppTitle: 'Reading Streak Achievement!',
        inAppContent: 'Congratulations on your {{streakDays}}-day reading streak! Keep the momentum going.',
        actionUrl: '/reading/progress',
        personalizationTokens: {
          streakDays: 'number',
          booksCompleted: 'number',
          nextMilestone: 'string',
          encouragement: 'string'
        }
      },
      {
        templateKey: 'reader_book_club_invitation',
        templateName: 'Book Club Invitation',
        subscriptionTier: 'reader',
        category: 'engagement',
        triggerType: 'event_based',
        emailSubject: '📖 You\'re invited to join {{clubName}} - perfect match for your interests!',
        emailBody: this.getBookClubInvitationEmailTemplate(),
        inAppTitle: 'Book Club Invitation',
        inAppContent: '{{clubName}} matches your reading interests. Join {{memberCount}} other readers!',
        actionUrl: '/book-clubs/{{clubId}}',
        personalizationTokens: {
          clubName: 'string',
          memberCount: 'number',
          currentBook: 'string',
          matchReason: 'string'
        }
      },
      {
        templateKey: 'reader_trending_discovery',
        templateName: 'Trending Books Discovery',
        subscriptionTier: 'reader',
        category: 'discovery',
        triggerType: 'real_time',
        emailSubject: '🚀 Trending now: {{trendingGenre}} books are gaining momentum',
        emailBody: this.getTrendingDiscoveryEmailTemplate(),
        inAppTitle: 'Trending Discovery',
        inAppContent: '{{trendingGenre}} books are trending! Don\'t miss these rising stars.',
        actionUrl: '/discover/trending',
        personalizationTokens: {
          trendingGenre: 'string',
          bookCount: 'number',
          trendPercentage: 'number',
          recommendations: 'array'
        }
      },
      {
        templateKey: 'reader_progress_celebration',
        templateName: 'Reading Progress Celebration',
        subscriptionTier: 'reader',
        category: 'engagement',
        triggerType: 'milestone',
        emailSubject: '🎉 Reading milestone: {{milestone}} books completed!',
        emailBody: this.getReaderProgressEmailTemplate(),
        inAppTitle: 'Reading Milestone!',
        inAppContent: 'Amazing! You\'ve completed {{milestone}} books. Your dedication to reading is inspiring.',
        actionUrl: '/reading/achievements',
        personalizationTokens: {
          milestone: 'number',
          totalPages: 'number',
          favoriteGenre: 'string',
          readingTime: 'string'
        }
      },
      
      // AUTHOR TIER NOTIFICATIONS - Business Intelligence  
      {
        templateKey: 'author_sales_analytics_weekly',
        templateName: 'Weekly Sales Analytics Report',
        subscriptionTier: 'author',
        category: 'business_intelligence',
        triggerType: 'scheduled',
        emailSubject: '📊 Your weekly sales report: ${{weeklyRevenue}} earned',
        emailBody: this.getAuthorSalesAnalyticsEmailTemplate(),
        inAppTitle: 'Weekly Sales Report',
        inAppContent: 'This week: ${{weeklyRevenue}} earned from {{salesCount}} sales. Growth: {{growthPercentage}}%',
        actionUrl: '/analytics/sales',
        personalizationTokens: {
          weeklyRevenue: 'number',
          salesCount: 'number',
          growthPercentage: 'number',
          topPerformingBook: 'string',
          insights: 'array'
        }
      },
      {
        templateKey: 'author_market_intelligence',
        templateName: 'Market Intelligence Alert',
        subscriptionTier: 'author',
        category: 'business_intelligence',
        triggerType: 'real_time',
        emailSubject: '💡 Market opportunity: {{genre}} books trending {{percentage}}% up',
        emailBody: this.getMarketIntelligenceEmailTemplate(),
        inAppTitle: 'Market Intelligence Alert',
        inAppContent: '{{genre}} market is hot! Consider publishing in this space - {{opportunity}}',
        actionUrl: '/market-insights',
        personalizationTokens: {
          genre: 'string',
          percentage: 'number',
          opportunity: 'string',
          competitorAnalysis: 'string',
          recommendation: 'string'
        }
      },
      {
        templateKey: 'author_reader_demographics',
        templateName: 'Reader Demographics Insight',
        subscriptionTier: 'author',
        category: 'business_intelligence',
        triggerType: 'weekly',
        emailSubject: '👥 Your reader demographics this week: {{primaryAge}} age group leading',
        emailBody: this.getReaderDemographicsEmailTemplate(),
        inAppTitle: 'Reader Demographics',
        inAppContent: 'Primary audience: {{primaryAge}} ({{percentage}}%). Geographic focus: {{topRegion}}',
        actionUrl: '/analytics/demographics',
        personalizationTokens: {
          primaryAge: 'string',
          percentage: 'number',
          topRegion: 'string',
          genderSplit: 'string',
          readingHabits: 'string'
        }
      },
      {
        templateKey: 'author_marketing_performance',
        templateName: 'Marketing Campaign Performance',
        subscriptionTier: 'author',
        category: 'business_intelligence',
        triggerType: 'campaign_end',
        emailSubject: '📈 Campaign results: {{campaignName}} generated {{conversions}} sales',
        emailBody: this.getMarketingPerformanceEmailTemplate(),
        inAppTitle: 'Marketing Results',
        inAppContent: '{{campaignName}}: {{conversions}} sales, {{roi}}% ROI. Next optimization: {{suggestion}}',
        actionUrl: '/marketing/campaigns',
        personalizationTokens: {
          campaignName: 'string',
          conversions: 'number',
          roi: 'number',
          suggestion: 'string',
          bestPerformingChannel: 'string'
        }
      },
      
      // SELF-PUBLISHER TIER NOTIFICATIONS - Enhanced Business Intelligence
      {
        templateKey: 'self_publisher_profit_optimization',
        templateName: 'Profit Optimization Alert',
        subscriptionTier: 'self_publisher',
        category: 'business_intelligence',
        triggerType: 'threshold',
        emailSubject: '💰 Profit optimization opportunity: increase margins by {{percentage}}%',
        emailBody: this.getProfitOptimizationEmailTemplate(),
        inAppTitle: 'Profit Optimization',
        inAppContent: 'Adjust pricing on {{bookTitle}} to increase profit margins by {{percentage}}%',
        actionUrl: '/publishing/pricing-optimization',
        personalizationTokens: {
          bookTitle: 'string',
          percentage: 'number',
          currentMargin: 'number',
          optimizedPrice: 'number',
          expectedRevenue: 'number'
        }
      },
      {
        templateKey: 'self_publisher_competition_analysis',
        templateName: 'Competitive Analysis Alert',
        subscriptionTier: 'self_publisher',
        category: 'business_intelligence',
        triggerType: 'weekly',
        emailSubject: '🎯 Competitive analysis: Your books vs. market leaders',
        emailBody: this.getCompetitionAnalysisEmailTemplate(),
        inAppTitle: 'Competition Analysis',
        inAppContent: 'Market position update: {{ranking}} in {{genre}}. Key differentiator: {{advantage}}',
        actionUrl: '/analytics/competition',
        personalizationTokens: {
          ranking: 'string',
          genre: 'string',
          advantage: 'string',
          competitorPricing: 'array',
          marketGap: 'string'
        }
      },
      
      // PUBLISHER TIER NOTIFICATIONS - Enterprise Management
      {
        templateKey: 'publisher_portfolio_performance',
        templateName: 'Portfolio Performance Dashboard',
        subscriptionTier: 'publisher',
        category: 'enterprise_management',
        triggerType: 'weekly',
        emailSubject: '📊 Portfolio performance: {{totalRevenue}} revenue across {{authorCount}} authors',
        emailBody: this.getPortfolioPerformanceEmailTemplate(),
        inAppTitle: 'Portfolio Performance',
        inAppContent: 'Weekly portfolio: ${{totalRevenue}} revenue, {{topAuthor}} leading with {{topRevenue}}',
        actionUrl: '/enterprise/portfolio',
        personalizationTokens: {
          totalRevenue: 'number',
          authorCount: 'number',
          topAuthor: 'string',
          topRevenue: 'number',
          growthTrend: 'string',
          performanceInsights: 'array'
        }
      },
      {
        templateKey: 'publisher_author_management',
        templateName: 'Author Management Alert',
        subscriptionTier: 'publisher',
        category: 'enterprise_management',
        triggerType: 'threshold',
        emailSubject: '👥 Author update: {{authorName}} requires attention - {{issue}}',
        emailBody: this.getAuthorManagementEmailTemplate(),
        inAppTitle: 'Author Management Alert',
        inAppContent: '{{authorName}} needs attention: {{issue}}. Action required by {{deadline}}',
        actionUrl: '/enterprise/authors/{{authorId}}',
        personalizationTokens: {
          authorName: 'string',
          issue: 'string',
          deadline: 'string',
          priority: 'string',
          recommendation: 'string'
        }
      },
      {
        templateKey: 'publisher_compliance_monitoring',
        templateName: 'Compliance Monitoring Alert',
        subscriptionTier: 'publisher',
        category: 'enterprise_management',
        triggerType: 'compliance_check',
        emailSubject: '⚠️ Compliance alert: {{complianceType}} requires review',
        emailBody: this.getComplianceMonitoringEmailTemplate(),
        inAppTitle: 'Compliance Alert',
        inAppContent: '{{complianceType}} compliance check flagged {{issueCount}} items for review',
        actionUrl: '/enterprise/compliance',
        personalizationTokens: {
          complianceType: 'string',
          issueCount: 'number',
          severity: 'string',
          dueDate: 'string',
          regulatoryRequirement: 'string'
        }
      },
      {
        templateKey: 'publisher_market_expansion',
        templateName: 'Market Expansion Opportunity',
        subscriptionTier: 'publisher',
        category: 'business_intelligence',
        triggerType: 'opportunity',
        emailSubject: '🌍 Expansion opportunity: {{market}} shows {{percentage}}% growth potential',
        emailBody: this.getMarketExpansionEmailTemplate(),
        inAppTitle: 'Market Expansion',
        inAppContent: '{{market}} expansion opportunity: {{percentage}}% growth potential with {{strategy}}',
        actionUrl: '/enterprise/market-expansion',
        personalizationTokens: {
          market: 'string',
          percentage: 'number',
          strategy: 'string',
          investment: 'string',
          timeline: 'string'
        }
      },
      
      // PLATFORM OWNER NOTIFICATIONS - Enhanced Administrative
      {
        templateKey: 'platform_system_health',
        templateName: 'System Health Monitoring',
        subscriptionTier: 'platform_owner',
        category: 'administrative',
        triggerType: 'monitoring',
        emailSubject: '🔧 System health alert: {{component}} performance {{status}}',
        emailBody: this.getSystemHealthEmailTemplate(),
        inAppTitle: 'System Health Alert',
        inAppContent: '{{component}} performance: {{status}}. {{action}} required.',
        actionUrl: '/admin/system-health',
        personalizationTokens: {
          component: 'string',
          status: 'string',
          action: 'string',
          metrics: 'object',
          trend: 'string'
        }
      },
      {
        templateKey: 'platform_user_growth',
        templateName: 'User Growth Analytics',
        subscriptionTier: 'platform_owner',
        category: 'administrative',
        triggerType: 'milestone',
        emailSubject: '📈 Platform milestone: {{userCount}} total users, {{growth}}% monthly growth',
        emailBody: this.getUserGrowthEmailTemplate(),
        inAppTitle: 'User Growth Milestone',
        inAppContent: 'Platform growth: {{userCount}} users ({{growth}}% growth). {{tier}} tier leading adoption.',
        actionUrl: '/admin/analytics/growth',
        personalizationTokens: {
          userCount: 'number',
          growth: 'number',
          tier: 'string',
          retention: 'number',
          churnRate: 'number'
        }
      },
      {
        templateKey: 'platform_revenue_milestone',
        templateName: 'Revenue Milestone Achievement',
        subscriptionTier: 'platform_owner',
        category: 'administrative',
        triggerType: 'milestone',
        emailSubject: '💰 Revenue milestone: ${{revenue}} monthly recurring revenue achieved!',
        emailBody: this.getRevenueMilestoneEmailTemplate(),
        inAppTitle: 'Revenue Milestone!',
        inAppContent: 'Platform achieved ${{revenue}} MRR! Growth rate: {{growthRate}}% month-over-month.',
        actionUrl: '/admin/analytics/revenue',
        personalizationTokens: {
          revenue: 'number',
          growthRate: 'number',
          topTier: 'string',
          forecast: 'string',
          celebration: 'string'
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
    
    console.log('Enhanced tier-specific notification templates initialized successfully');
  }

  /**
   * READER TIER NOTIFICATION METHODS
   */
  
  async triggerReaderBookRecommendations(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || user.subscriptionTier !== 'reader') return;

    // Get user's reading history and preferences
    const readingHistory = await this.getUserReadingHistory(userId);
    const recommendations = await this.generatePersonalizedRecommendations(userId, readingHistory);

    if (recommendations.length > 0) {
      await this.triggerNotification({
        userId,
        templateKey: 'reader_personalized_recommendations',
        personalizedData: {
          bookCount: recommendations.length,
          topGenres: this.getTopGenres(readingHistory),
          authorRecommendations: recommendations.slice(0, 3),
          readingTimeEstimate: this.calculateReadingTimeEstimate(recommendations)
        }
      });
    }
  }

  async checkReaderReadingStreak(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || user.subscriptionTier !== 'reader') return;

    const streakDays = await this.calculateReadingStreak(userId);
    const milestones = [7, 14, 30, 60, 100, 365]; // Daily reading milestones

    for (const milestone of milestones) {
      if (streakDays === milestone) {
        const booksCompleted = await this.getRecentBooksCompleted(userId, streakDays);
        const nextMilestone = milestones.find(m => m > milestone);
        
        await this.triggerNotification({
          userId,
          templateKey: 'reader_reading_streak_celebration',
          personalizedData: {
            streakDays,
            booksCompleted,
            nextMilestone: nextMilestone ? `${nextMilestone} days` : 'Keep reading consistently!',
            encouragement: this.getStreakEncouragement(streakDays)
          }
        });
        break;
      }
    }
  }

  async notifyReaderBookClubMatch(userId: string, clubId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || user.subscriptionTier !== 'reader') return;

    const clubDetails = await this.getBookClubDetails(clubId);
    const matchReason = await this.generateClubMatchReason(userId, clubId);

    await this.triggerNotification({
      userId,
      templateKey: 'reader_book_club_invitation',
      personalizedData: {
        clubName: clubDetails.name,
        memberCount: clubDetails.memberCount,
        currentBook: clubDetails.currentBook,
        matchReason
      },
      metadata: { clubId }
    });
  }

  /**
   * AUTHOR TIER NOTIFICATION METHODS
   */
  
  async triggerAuthorSalesAnalytics(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !user.subscriptionTier || !['author', 'self_publisher'].includes(user.subscriptionTier)) return;

    const weeklyMetrics = await this.getAuthorWeeklyMetrics(userId);
    const insights = await this.generateSalesInsights(userId, weeklyMetrics);

    await this.triggerNotification({
      userId,
      templateKey: 'author_sales_analytics_weekly',
      personalizedData: {
        weeklyRevenue: weeklyMetrics.revenue,
        salesCount: weeklyMetrics.salesCount,
        growthPercentage: weeklyMetrics.growthPercentage,
        topPerformingBook: weeklyMetrics.topBook,
        insights
      }
    });
  }

  async triggerMarketIntelligenceAlert(userId: string, marketData: any): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !user.subscriptionTier || !['author', 'self_publisher'].includes(user.subscriptionTier)) return;

    await this.triggerNotification({
      userId,
      templateKey: 'author_market_intelligence',
      personalizedData: {
        genre: marketData.genre,
        percentage: marketData.growthPercentage,
        opportunity: marketData.opportunity,
        competitorAnalysis: marketData.competitorAnalysis,
        recommendation: marketData.recommendation
      }
    });
  }

  async triggerReaderDemographicsInsight(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || !user.subscriptionTier || !['author', 'self_publisher'].includes(user.subscriptionTier)) return;

    const demographics = await this.getReaderDemographics(userId);
    
    await this.triggerNotification({
      userId,
      templateKey: 'author_reader_demographics',
      personalizedData: {
        primaryAge: demographics.primaryAgeGroup,
        percentage: demographics.primaryAgePercentage,
        topRegion: demographics.topRegion,
        genderSplit: demographics.genderSplit,
        readingHabits: demographics.readingHabits
      }
    });
  }

  /**
   * PUBLISHER TIER NOTIFICATION METHODS
   */
  
  async triggerPortfolioPerformanceReport(userId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || user.subscriptionTier !== 'publisher') return;

    const portfolioMetrics = await this.getPublisherPortfolioMetrics(userId);
    
    await this.triggerNotification({
      userId,
      templateKey: 'publisher_portfolio_performance',
      personalizedData: {
        totalRevenue: portfolioMetrics.totalRevenue,
        authorCount: portfolioMetrics.authorCount,
        topAuthor: portfolioMetrics.topAuthor,
        topRevenue: portfolioMetrics.topRevenue,
        growthTrend: portfolioMetrics.growthTrend,
        performanceInsights: portfolioMetrics.insights
      }
    });
  }

  async triggerAuthorManagementAlert(userId: string, authorId: string, issue: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || user.subscriptionTier !== 'publisher') return;

    const authorDetails = await storage.getUser(authorId);
    const deadline = this.calculateIssueDeadline(issue);
    const priority = this.determineIssuePriority(issue);

    await this.triggerNotification({
      userId,
      templateKey: 'publisher_author_management',
      personalizedData: {
        authorName: `${authorDetails?.firstName} ${authorDetails?.lastName}`.trim(),
        issue,
        deadline,
        priority,
        recommendation: this.getIssueRecommendation(issue)
      },
      metadata: { authorId, issueType: issue }
    });
  }

  async triggerComplianceAlert(userId: string, complianceData: any): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user || user.subscriptionTier !== 'publisher') return;

    await this.triggerNotification({
      userId,
      templateKey: 'publisher_compliance_monitoring',
      personalizedData: {
        complianceType: complianceData.type,
        issueCount: complianceData.issueCount,
        severity: complianceData.severity,
        dueDate: complianceData.dueDate,
        regulatoryRequirement: complianceData.requirement
      }
    });
  }

  /**
   * PLATFORM OWNER NOTIFICATION METHODS
   */
  
  async triggerSystemHealthAlert(component: string, status: string, metrics: any): Promise<void> {
    const platformOwners = await this.getPlatformOwners();
    
    for (const owner of platformOwners) {
      await this.triggerNotification({
        userId: owner.id,
        templateKey: 'platform_system_health',
        personalizedData: {
          component,
          status,
          action: this.determineRequiredAction(status),
          metrics,
          trend: this.analyzeTrend(metrics)
        }
      });
    }
  }

  async triggerUserGrowthMilestone(userCount: number, growth: number): Promise<void> {
    const platformOwners = await this.getPlatformOwners();
    const leadingTier = await this.getLeadingSubscriptionTier();
    const retention = await this.calculateRetentionRate();
    const churnRate = await this.calculateChurnRate();
    
    for (const owner of platformOwners) {
      await this.triggerNotification({
        userId: owner.id,
        templateKey: 'platform_user_growth',
        personalizedData: {
          userCount,
          growth,
          tier: leadingTier,
          retention,
          churnRate
        }
      });
    }
  }

  async triggerRevenueMilestone(revenue: number): Promise<void> {
    const platformOwners = await this.getPlatformOwners();
    const growthRate = await this.calculateRevenueGrowthRate();
    const topTier = await this.getTopRevenueGeneratingTier();
    const forecast = await this.generateRevenueForecast();
    
    for (const owner of platformOwners) {
      await this.triggerNotification({
        userId: owner.id,
        templateKey: 'platform_revenue_milestone',
        personalizedData: {
          revenue,
          growthRate,
          topTier,
          forecast,
          celebration: this.getRevenueCelebrationMessage(revenue)
        }
      });
    }
  }

  /**
   * CORE NOTIFICATION SYSTEM METHODS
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
      message: personalizedInAppContent,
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
        userId: trigger.userId,
        templateKey: trigger.templateKey,
        deliveryMethod: emailSent ? 'both' : 'in_app',
        status: emailSent ? 'sent' : 'pending',
        personalizedData: trigger.personalizedData,
        sentAt: new Date(),
        metadata: trigger.metadata || {}
      });
    }
  }

  private personalizeContent(content: string, data: Record<string, any>): string {
    let personalizedContent = content;
    for (const [key, value] of Object.entries(data)) {
      const placeholder = `{{${key}}}`;
      personalizedContent = personalizedContent.replace(new RegExp(placeholder, 'g'), String(value));
    }
    return personalizedContent;
  }

  /**
   * DATA RETRIEVAL AND CALCULATION METHODS
   */
  
  private async getUserReadingHistory(userId: string): Promise<any[]> {
    // Implementation to get user's reading history
    return [];
  }

  private async generatePersonalizedRecommendations(userId: string, history: any[]): Promise<any[]> {
    // Implementation to generate AI-powered recommendations
    return [];
  }

  private getTopGenres(history: any[]): string[] {
    // Implementation to extract top genres from reading history
    return ['Fiction', 'Mystery', 'Romance'];
  }

  private calculateReadingTimeEstimate(recommendations: any[]): string {
    // Implementation to calculate estimated reading time
    return '2-3 hours per book';
  }

  private async calculateReadingStreak(userId: string): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split('T')[0];

    const recentAnalytics = await db
      .select()
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, thirtyDaysAgoStr)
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
      
      if (analyticsDate.getTime() === currentDate.getTime() && analytics.readingTime > 0) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  private async getRecentBooksCompleted(userId: string, days: number): Promise<number> {
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - days);
    const daysAgoStr = daysAgo.toISOString().split('T')[0];

    const [result] = await db
      .select({ count: count() })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, daysAgoStr),
          sql`${userAnalytics.booksCompleted} > 0`
        )
      );

    return result?.count || 0;
  }

  private getStreakEncouragement(streakDays: number): string {
    if (streakDays >= 100) return 'Extraordinary dedication! You\'re a true reading champion.';
    if (streakDays >= 30) return 'Incredible consistency! Reading has become a powerful habit.';
    if (streakDays >= 14) return 'Fantastic momentum! You\'re building a strong reading routine.';
    if (streakDays >= 7) return 'Great start! One week of consistent reading is a solid foundation.';
    return 'Keep up the great work!';
  }

  private async getBookClubDetails(clubId: string): Promise<any> {
    // Implementation to get book club details
    return {
      name: 'Mystery Lovers Club',
      memberCount: 42,
      currentBook: 'The Silent Patient'
    };
  }

  private async generateClubMatchReason(userId: string, clubId: string): Promise<string> {
    // Implementation to generate match reason using AI
    return 'Based on your love for psychological thrillers and mystery novels';
  }

  private async getAuthorWeeklyMetrics(userId: string): Promise<any> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];

    const [weeklyStats] = await db
      .select({
        revenue: sum(userAnalytics.revenue),
        salesCount: sum(userAnalytics.salesCount),
        views: count(userAnalytics.id) // Replace bookViews with count of analytics records
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, weekAgoStr)
        )
      );

    const revenue = parseFloat(weeklyStats?.revenue?.toString() || '0');
    const previousWeekRevenue = await this.getPreviousWeekRevenue(userId);
    const growthPercentage = previousWeekRevenue > 0 ? 
      Math.round(((revenue - previousWeekRevenue) / previousWeekRevenue) * 100) : 0;

    return {
      revenue,
      salesCount: weeklyStats?.salesCount || 0,
      views: weeklyStats?.views || 0,
      growthPercentage,
      topBook: await this.getTopPerformingBook(userId)
    };
  }

  private async generateSalesInsights(userId: string, metrics: any): Promise<string[]> {
    const insights = [];
    
    if (metrics.growthPercentage > 20) {
      insights.push('Outstanding growth! Your marketing efforts are paying off.');
    } else if (metrics.growthPercentage > 0) {
      insights.push('Positive growth trend. Consider amplifying successful strategies.');
    } else {
      insights.push('Focus on reader engagement and marketing optimization.');
    }

    if (metrics.salesCount > 50) {
      insights.push('Excellent sales volume shows strong market demand.');
    }

    return insights;
  }

  private async getReaderDemographics(userId: string): Promise<any> {
    // Implementation to get reader demographics
    return {
      primaryAgeGroup: '25-34',
      primaryAgePercentage: 42,
      topRegion: 'North America',
      genderSplit: '60% female, 40% male',
      readingHabits: 'Evening readers, prefer 30-45 minute sessions'
    };
  }

  /**
   * PUBLISHER TIER METHODS
   */
  
  private async getPublisherPortfolioMetrics(userId: string): Promise<any> {
    // Implementation to get portfolio performance metrics
    return {
      totalRevenue: 15750,
      authorCount: 12,
      topAuthor: 'Sarah Mitchell',
      topRevenue: 3200,
      growthTrend: '+15% month-over-month',
      insights: ['Fiction category leading revenue', 'Author retention at 95%', 'New releases performing 20% above average']
    };
  }

  private calculateIssueDeadline(issue: string): string {
    const priorities: Record<string, number> = {
      'contract_renewal': 7,
      'performance_review': 14,
      'content_approval': 3,
      'royalty_dispute': 5,
      'marketing_campaign': 10
    };
    
    const days = priorities[issue] || 7;
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + days);
    
    return deadline.toLocaleDateString();
  }

  private determineIssuePriority(issue: string): string {
    const highPriority = ['contract_renewal', 'royalty_dispute', 'content_approval'];
    const mediumPriority = ['performance_review', 'marketing_campaign'];
    
    if (highPriority.includes(issue)) return 'high';
    if (mediumPriority.includes(issue)) return 'medium';
    return 'low';
  }

  private getIssueRecommendation(issue: string): string {
    const recommendations: Record<string, string> = {
      'contract_renewal': 'Schedule meeting to discuss terms and renewal conditions',
      'performance_review': 'Prepare performance metrics and schedule review session',
      'content_approval': 'Review content against guidelines and provide feedback',
      'royalty_dispute': 'Gather sales data and schedule resolution meeting',
      'marketing_campaign': 'Review campaign performance and adjust strategy'
    };
    
    return recommendations[issue] || 'Contact author to discuss and resolve the issue';
  }

  /**
   * PLATFORM OWNER METHODS
   */
  
  private async getPlatformOwners(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(eq(users.subscriptionTier, 'platform_owner'));
  }

  private determineRequiredAction(status: string): string {
    const actions: Record<string, string> = {
      'degraded': 'Monitor and investigate performance issues',
      'critical': 'Immediate intervention required',
      'warning': 'Review and optimize if necessary',
      'healthy': 'Continue monitoring'
    };
    
    return actions[status] || 'Review system status';
  }

  private analyzeTrend(metrics: any): string {
    // Implementation to analyze performance trends
    return 'Stable with minor fluctuations';
  }

  private async getLeadingSubscriptionTier(): Promise<string> {
    const [result] = await db
      .select({
        tier: users.subscriptionTier,
        count: count()
      })
      .from(users)
      .groupBy(users.subscriptionTier)
      .orderBy(desc(count()))
      .limit(1);

    return result?.tier || 'free';
  }

  private async calculateRetentionRate(): Promise<number> {
    // Implementation to calculate user retention rate
    return 85; // 85% retention rate
  }

  private async calculateChurnRate(): Promise<number> {
    // Implementation to calculate churn rate
    return 15; // 15% churn rate
  }

  private async calculateRevenueGrowthRate(): Promise<number> {
    // Implementation to calculate revenue growth rate
    return 23; // 23% growth rate
  }

  private async getTopRevenueGeneratingTier(): Promise<string> {
    // Implementation to get top revenue generating tier
    return 'self_publisher';
  }

  private async generateRevenueForecast(): Promise<string> {
    // Implementation to generate revenue forecast
    return 'Projected $125K MRR by end of quarter based on current growth trends';
  }

  private getRevenueCelebrationMessage(revenue: number): string {
    if (revenue >= 100000) return '🎉 Six-figure MRR milestone! Incredible platform success!';
    if (revenue >= 50000) return '🚀 Fantastic growth! Platform is scaling beautifully.';
    if (revenue >= 25000) return '📈 Strong revenue momentum! Platform gaining traction.';
    if (revenue >= 10000) return '💪 Solid revenue foundation! Platform is building well.';
    return '🌱 Great progress! Platform revenue is growing steadily.';
  }

  /**
   * UTILITY METHODS
   */
  
  private async getPreviousWeekRevenue(userId: string): Promise<number> {
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const twoWeeksAgoStr = twoWeeksAgo.toISOString().split('T')[0];
    const weekAgoStr = weekAgo.toISOString().split('T')[0];

    const [prevWeekStats] = await db
      .select({
        revenue: sum(userAnalytics.revenue)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, twoWeeksAgoStr),
          lt(userAnalytics.date, weekAgoStr)
        )
      );

    return parseFloat(prevWeekStats?.revenue?.toString() || '0');
  }

  private async getTopPerformingBook(userId: string): Promise<string> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];

    // Since userAnalytics doesn't have bookId, get revenue data only
    const [topRevenue] = await db
      .select({
        revenue: sum(userAnalytics.revenue)
      })
      .from(userAnalytics)
      .where(
        and(
          eq(userAnalytics.userId, userId),
          gte(userAnalytics.date, weekAgoStr)
        )
      )
      .orderBy(desc(sum(userAnalytics.revenue)))
      .limit(1);

    // Get the user's most recent book instead
    const userBooks = await db
      .select()
      .from(books)
      .where(eq(books.authorUserId, userId))
      .orderBy(desc(books.createdAt))
      .limit(1);

    if (userBooks.length > 0) {
      return userBooks[0].title;
    }

    return 'No sales this week';
  }

  /**
   * EMAIL TEMPLATE METHODS
   */
  
  private getReaderRecommendationEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">📚</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Books Curated Just for You</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">{{bookCount}} New Recommendations</h2>
            <p style="margin: 0; font-size: 16px; opacity: 0.9;">Based on your reading history and preferences</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Top Recommendations:</h3>
            {{#each authorRecommendations}}
            <div style="margin-bottom: 10px; padding: 10px; background: rgba(255,255,255,0.1); border-radius: 6px;">
              <strong>{{title}}</strong> by {{author}}<br>
              <small style="opacity: 0.8;">{{description}}</small>
            </div>
            {{/each}}
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">Explore Recommendations</a>
          </div>
        </div>
      </div>
    `;
  }

  private getReaderStreakEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">🔥</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Reading Streak Achievement!</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 32px; color: #FFD700;">{{streakDays}} Days</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">Consecutive days of reading</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 15px 0; font-size: 16px; line-height: 1.6;">{{encouragement}}</p>
            <p style="margin: 0; font-size: 14px; opacity: 0.8;">Books completed: {{booksCompleted}} | Next milestone: {{nextMilestone}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Reading Progress</a>
          </div>
        </div>
      </div>
    `;
  }

  private getBookClubInvitationEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">📖</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Book Club Invitation</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 24px;">{{clubName}}</h2>
            <p style="margin: 0; font-size: 16px; opacity: 0.9;">{{memberCount}} members • Currently reading: {{currentBook}}</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 15px 0; font-size: 16px; line-height: 1.6;">Perfect match! {{matchReason}}</p>
            <p style="margin: 0; font-size: 14px; opacity: 0.8;">Join engaging discussions and connect with fellow readers</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">Join Book Club</a>
          </div>
        </div>
      </div>
    `;
  }

  private getTrendingDiscoveryEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #e11d48 0%, #be185d 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">🚀</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Trending Discovery</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 24px;">{{trendingGenre}} Books</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">{{trendPercentage}}% increase in popularity</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">Explore Trending</a>
          </div>
        </div>
      </div>
    `;
  }

  private getReaderProgressEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">🎉</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Reading Milestone!</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 32px; color: #FFD700;">{{milestone}} Books</h2>
            <p style="margin: 0; font-size: 16px; opacity: 0.9;">{{totalPages}} pages • {{readingTime}} total reading time</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Achievements</a>
          </div>
        </div>
      </div>
    `;
  }

  private getAuthorSalesAnalyticsEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <div style="font-size: 48px; margin-bottom: 20px;">📊</div>
            <h1 style="margin: 0 0 10px 0; font-size: 28px; font-weight: 700;">Weekly Sales Report</h1>
            <p style="margin: 0; font-size: 16px; opacity: 0.9;">Your business intelligence summary</p>
          </div>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 15px;">
              <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: 700; color: #FFD700;">\${{weeklyRevenue}}</div>
                <div style="font-size: 14px; opacity: 0.8;">Revenue</div>
              </div>
              <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: 700; color: #FFD700;">{{salesCount}}</div>
                <div style="font-size: 14px; opacity: 0.8;">Sales</div>
              </div>
              <div style="text-align: center;">
                <div style="font-size: 24px; font-weight: 700; color: #FFD700;">{{growthPercentage}}%</div>
                <div style="font-size: 14px; opacity: 0.8;">Growth</div>
              </div>
            </div>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Key Insights:</h3>
            {{#each insights}}
            <p style="margin: 0 0 10px 0; font-size: 14px; line-height: 1.5;">• {{this}}</p>
            {{/each}}
          </div>
          <div style="text-align: center; margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Full Analytics</a>
          </div>
        </div>
      </div>
    `;
  }

  private getMarketIntelligenceEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">💡</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Market Intelligence Alert</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 24px; color: #FFD700;">{{genre}} Market</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">{{percentage}}% growth trending</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Opportunity Analysis:</h3>
            <p style="margin: 0 0 10px 0; font-size: 14px; line-height: 1.5;">{{opportunity}}</p>
            <p style="margin: 0 0 10px 0; font-size: 14px; line-height: 1.5;"><strong>Recommendation:</strong> {{recommendation}}</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.5;"><strong>Competition:</strong> {{competitorAnalysis}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Market Intelligence</a>
          </div>
        </div>
      </div>
    `;
  }

  private getReaderDemographicsEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">👥</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Reader Demographics</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">Primary Audience: {{primaryAge}}</h2>
            <p style="margin: 0; font-size: 16px; opacity: 0.9;">{{percentage}}% of your readers</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Demographics Breakdown:</h3>
            <p style="margin: 0 0 10px 0; font-size: 14px;">📍 <strong>Top Region:</strong> {{topRegion}}</p>
            <p style="margin: 0 0 10px 0; font-size: 14px;">⚥ <strong>Gender Split:</strong> {{genderSplit}}</p>
            <p style="margin: 0; font-size: 14px;">📱 <strong>Reading Habits:</strong> {{readingHabits}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Full Demographics</a>
          </div>
        </div>
      </div>
    `;
  }

  private getMarketingPerformanceEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #7c2d12 0%, #92400e 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">📈</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Campaign Results</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">{{campaignName}}</h2>
            <div style="display: flex; justify-content: space-around; margin-top: 15px;">
              <div>
                <div style="font-size: 24px; font-weight: 700; color: #FFD700;">{{conversions}}</div>
                <div style="font-size: 12px; opacity: 0.8;">Sales</div>
              </div>
              <div>
                <div style="font-size: 24px; font-weight: 700; color: #FFD700;">{{roi}}%</div>
                <div style="font-size: 12px; opacity: 0.8;">ROI</div>
              </div>
            </div>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <p style="margin: 0 0 10px 0; font-size: 14px;"><strong>Best Channel:</strong> {{bestPerformingChannel}}</p>
            <p style="margin: 0; font-size: 14px;"><strong>Next Optimization:</strong> {{suggestion}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Campaign Details</a>
          </div>
        </div>
      </div>
    `;
  }

  private getProfitOptimizationEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #16a34a 0%, #15803d 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">💰</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Profit Optimization</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">{{bookTitle}}</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">Increase margins by {{percentage}}%</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Optimization Details:</h3>
            <p style="margin: 0 0 10px 0; font-size: 14px;">Current Margin: {{currentMargin}}%</p>
            <p style="margin: 0 0 10px 0; font-size: 14px;">Optimized Price: \${{optimizedPrice}}</p>
            <p style="margin: 0; font-size: 14px;">Expected Additional Revenue: \${{expectedRevenue}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">Optimize Pricing</a>
          </div>
        </div>
      </div>
    `;
  }

  private getCompetitionAnalysisEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #4338ca 0%, #3730a3 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">🎯</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Competitive Analysis</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">{{genre}} Market Position</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">Ranking: {{ranking}}</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Competitive Advantage:</h3>
            <p style="margin: 0 0 15px 0; font-size: 14px; line-height: 1.5;">{{advantage}}</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.5;"><strong>Market Gap:</strong> {{marketGap}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Analysis</a>
          </div>
        </div>
      </div>
    `;
  }

  private getPortfolioPerformanceEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">📊</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Portfolio Performance</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <div style="display: flex; justify-content: space-between;">
              <div>
                <div style="font-size: 24px; font-weight: 700; color: #FFD700;">\${{totalRevenue}}</div>
                <div style="font-size: 14px; opacity: 0.8;">Total Revenue</div>
              </div>
              <div>
                <div style="font-size: 24px; font-weight: 700; color: #FFD700;">{{authorCount}}</div>
                <div style="font-size: 14px; opacity: 0.8;">Authors</div>
              </div>
            </div>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Performance Insights:</h3>
            {{#each performanceInsights}}
            <p style="margin: 0 0 10px 0; font-size: 14px;">• {{this}}</p>
            {{/each}}
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Portfolio Dashboard</a>
          </div>
        </div>
      </div>
    `;
  }

  private getAuthorManagementEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #b45309 0%, #92400e 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">👥</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Author Management Alert</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">{{authorName}}</h2>
            <p style="margin: 0; font-size: 16px; opacity: 0.9;">{{issue}}</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <p style="margin: 0 0 10px 0; font-size: 14px;"><strong>Priority:</strong> {{priority}}</p>
            <p style="margin: 0 0 10px 0; font-size: 14px;"><strong>Deadline:</strong> {{deadline}}</p>
            <p style="margin: 0; font-size: 14px;"><strong>Recommendation:</strong> {{recommendation}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">Manage Author</a>
          </div>
        </div>
      </div>
    `;
  }

  private getComplianceMonitoringEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #be123c 0%, #9f1239 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">⚠️</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Compliance Alert</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">{{complianceType}}</h2>
            <p style="margin: 0; font-size: 16px; opacity: 0.9;">{{issueCount}} items require review</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <p style="margin: 0 0 10px 0; font-size: 14px;"><strong>Severity:</strong> {{severity}}</p>
            <p style="margin: 0 b 10px 0; font-size: 14px;"><strong>Due Date:</strong> {{dueDate}}</p>
            <p style="margin: 0; font-size: 14px;"><strong>Requirement:</strong> {{regulatoryRequirement}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">Review Compliance</a>
          </div>
        </div>
      </div>
    `;
  }

  private getMarketExpansionEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #0f766e 0%, #0d9488 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">🌍</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Market Expansion Opportunity</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">{{market}} Market</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">{{percentage}}% growth potential</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Expansion Details:</h3>
            <p style="margin: 0 0 10px 0; font-size: 14px;"><strong>Strategy:</strong> {{strategy}}</p>
            <p style="margin: 0 0 10px 0; font-size: 14px;"><strong>Investment:</strong> {{investment}}</p>
            <p style="margin: 0; font-size: 14px;"><strong>Timeline:</strong> {{timeline}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Expansion Plan</a>
          </div>
        </div>
      </div>
    `;
  }

  private getSystemHealthEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #374151 0%, #1f2937 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">🔧</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">System Health Alert</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 20px;">{{component}}</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">Status: {{status}}</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Required Action:</h3>
            <p style="margin: 0 0 15px 0; font-size: 14px; line-height: 1.5;">{{action}}</p>
            <p style="margin: 0; font-size: 14px;"><strong>Trend:</strong> {{trend}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View System Health</a>
          </div>
        </div>
      </div>
    `;
  }

  private getUserGrowthEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">📈</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">User Growth Milestone</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <div style="display: flex; justify-content: space-around;">
              <div>
                <div style="font-size: 28px; font-weight: 700; color: #FFD700;">{{userCount}}</div>
                <div style="font-size: 14px; opacity: 0.8;">Total Users</div>
              </div>
              <div>
                <div style="font-size: 28px; font-weight: 700; color: #FFD700;">{{growth}}%</div>
                <div style="font-size: 14px; opacity: 0.8;">Monthly Growth</div>
              </div>
            </div>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: left;">
            <h3 style="margin: 0 0 15px 0; font-size: 18px;">Growth Metrics:</h3>
            <p style="margin: 0 0 10px 0; font-size: 14px;">Leading Tier: {{tier}}</p>
            <p style="margin: 0 0 10px 0; font-size: 14px;">Retention Rate: {{retention}}%</p>
            <p style="margin: 0; font-size: 14px;">Churn Rate: {{churnRate}}%</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Growth Analytics</a>
          </div>
        </div>
      </div>
    `;
  }

  private getRevenueMilestoneEmailTemplate(): string {
    return `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #7c2d12 0%, #92400e 100%); color: white; border-radius: 12px; overflow: hidden;">
        <div style="padding: 40px 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 20px;">💰</div>
          <h1 style="margin: 0 0 20px 0; font-size: 28px; font-weight: 700;">Revenue Milestone Achieved!</h1>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="margin: 0 0 10px 0; font-size: 32px; color: #FFD700;">$${"{"}{revenue}} MRR</h2>
            <p style="margin: 0; font-size: 18px; opacity: 0.9;">{{growthRate}}% month-over-month growth</p>
          </div>
          <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 b 15px 0; font-size: 16px; line-height: 1.6;">{{celebration}}</p>
            <p style="margin: 0 0 10px 0; font-size: 14px;">Top Performing Tier: {{topTier}}</p>
            <p style="margin: 0; font-size: 14px;">Forecast: {{forecast}}</p>
          </div>
          <div style="margin-top: 30px;">
            <a href="{{actionUrl}}" style="display: inline-block; background: #FFD700; color: #333; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px;">View Revenue Analytics</a>
          </div>
        </div>
      </div>
    `;
  }
}

export const tierSpecificNotificationService = new TierSpecificNotificationService();