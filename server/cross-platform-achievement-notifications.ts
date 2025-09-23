import { db } from "./db";
import {
  users,
  readingCompanionMatches,
  writingAccountabilityPartnerships,
  bookClubs,
  bookClubMemberships,
} from "../shared/schema";
import { eq, and, inArray, sql } from "drizzle-orm";
import { enhancedNotificationService } from "./enhanced-notification-service";

export interface CrossPlatformNotification {
  id: string;
  userId: string;
  achievementId: string;
  achievementName: string;
  notificationType: 'achievement_earned' | 'milestone_reached' | 'streak_broken' | 'goal_completed' | 'social_recognition';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  platforms: {
    inApp: boolean;
    email: boolean;
    push: boolean;
    desktop: boolean;
    mobile: boolean;
  };
  content: {
    title: string;
    message: string;
    celebrationMessage?: string;
    actionUrl?: string;
    imageUrl?: string;
    confettiConfig?: {
      type: string;
      duration: number;
      colors: string[];
    };
  };
  socialContext?: {
    shareWithBookClubs: boolean;
    shareWithWritingPartners: boolean;
    shareWithPublic: boolean;
    targetAudience: string[];
  };
  scheduledFor?: Date;
  metadata: Record<string, any>;
  deliveryStatus: {
    inApp: 'pending' | 'delivered' | 'read' | 'failed';
    email: 'pending' | 'sent' | 'delivered' | 'opened' | 'failed';
    push: 'pending' | 'sent' | 'delivered' | 'opened' | 'failed';
  };
  createdAt: Date;
}

export interface AchievementCelebrationPackage {
  achievement: {
    id: string;
    name: string;
    description: string;
    tier: string;
    category: string;
  };
  celebration: {
    confettiType: string;
    soundEffect?: string;
    animationType: string;
    celebrationLevel: 'small' | 'medium' | 'large' | 'epic';
  };
  sharing: {
    platforms: string[];
    automaticSharing: boolean;
    suggestedMessage: string;
    hashtags: string[];
  };
  rewards: {
    points: number;
    badges: string[];
    unlocks: string[];
  };
}

export interface NotificationPreferences {
  userId: string;
  achievements: {
    inApp: boolean;
    email: boolean;
    push: boolean;
    socialSharing: boolean;
  };
  milestones: {
    inApp: boolean;
    email: boolean;
    push: boolean;
    celebrationLevel: 'minimal' | 'standard' | 'full';
  };
  social: {
    bookClubNotifications: boolean;
    partnerNotifications: boolean;
    publicSharing: boolean;
    reactionNotifications: boolean;
  };
  timing: {
    quietHoursStart: string;
    quietHoursEnd: string;
    timeZone: string;
    batchDelivery: boolean;
  };
}

export class CrossPlatformAchievementNotifications {

  // Main method to send achievement notification across all platforms
  async sendAchievementNotification(
    userId: string,
    achievementData: any,
    options: {
      immediate?: boolean;
      socialSharing?: boolean;
      celebrationLevel?: string;
      customMessage?: string;
    } = {}
  ): Promise<CrossPlatformNotification> {
    
    // Get user preferences
    const preferences = await this.getUserNotificationPreferences(userId);
    
    // Build celebration package
    const celebrationPackage = await this.buildCelebrationPackage(achievementData, options.celebrationLevel);
    
    // Create cross-platform notification
    const notification: CrossPlatformNotification = {
      id: crypto.randomUUID(),
      userId,
      achievementId: achievementData.id,
      achievementName: achievementData.name,
      notificationType: 'achievement_earned',
      priority: this.determinePriority(achievementData),
      platforms: this.determinePlatforms(preferences, achievementData),
      content: {
        title: `🏆 Achievement Unlocked: ${achievementData.name}!`,
        message: options.customMessage || achievementData.description,
        celebrationMessage: celebrationPackage.sharing.suggestedMessage,
        actionUrl: `/achievements/${achievementData.id}`,
        confettiConfig: {
          type: celebrationPackage.celebration.confettiType,
          duration: 3000,
          colors: this.getConfettiColors(achievementData.tier)
        }
      },
      socialContext: options.socialSharing ? {
        shareWithBookClubs: preferences.social.bookClubNotifications,
        shareWithWritingPartners: preferences.social.partnerNotifications,
        shareWithPublic: preferences.social.publicSharing,
        targetAudience: await this.buildTargetAudience(userId, preferences)
      } : undefined,
      scheduledFor: options.immediate ? new Date() : this.calculateOptimalDeliveryTime(preferences),
      metadata: {
        achievementTier: achievementData.tier,
        category: achievementData.category,
        celebrationLevel: options.celebrationLevel,
        rewards: celebrationPackage.rewards
      },
      deliveryStatus: {
        inApp: 'pending',
        email: 'pending',
        push: 'pending'
      },
      createdAt: new Date()
    };

    // Execute cross-platform delivery
    await this.executeNotificationDelivery(notification);
    
    // Handle social sharing if enabled
    if (options.socialSharing && notification.socialContext) {
      await this.executeSocialSharing(notification);
    }

    return notification;
  }

  // Send milestone celebration notification
  async sendMilestoneNotification(
    userId: string,
    milestoneData: {
      type: 'reading_streak' | 'writing_goal' | 'social_engagement' | 'consistency';
      value: number;
      description: string;
      celebrationLevel: 'small' | 'medium' | 'large' | 'epic';
    }
  ): Promise<void> {
    const preferences = await this.getUserNotificationPreferences(userId);
    
    if (!preferences.milestones.inApp && !preferences.milestones.email && !preferences.milestones.push) {
      return; // User has disabled milestone notifications
    }

    const notification: CrossPlatformNotification = {
      id: crypto.randomUUID(),
      userId,
      achievementId: `milestone_${milestoneData.type}`,
      achievementName: `${milestoneData.type.replace('_', ' ')} Milestone`,
      notificationType: 'milestone_reached',
      priority: milestoneData.celebrationLevel === 'epic' ? 'high' : 'medium',
      platforms: {
        inApp: preferences.milestones.inApp,
        email: preferences.milestones.email,
        push: preferences.milestones.push,
        desktop: true,
        mobile: true
      },
      content: {
        title: this.getMilestoneTitle(milestoneData),
        message: milestoneData.description,
        celebrationMessage: this.generateMilestoneCelebration(milestoneData),
        confettiConfig: {
          type: this.getMilestoneConfettiType(milestoneData.type),
          duration: milestoneData.celebrationLevel === 'epic' ? 5000 : 3000,
          colors: this.getMilestoneColors(milestoneData.type)
        }
      },
      scheduledFor: new Date(),
      metadata: {
        milestoneType: milestoneData.type,
        milestoneValue: milestoneData.value,
        celebrationLevel: milestoneData.celebrationLevel
      },
      deliveryStatus: {
        inApp: 'pending',
        email: 'pending',
        push: 'pending'
      },
      createdAt: new Date()
    };

    await this.executeNotificationDelivery(notification);
  }

  // Send social recognition notification
  async sendSocialRecognitionNotification(
    userId: string,
    recognitionData: {
      type: 'book_club_appreciation' | 'partner_encouragement' | 'community_highlight';
      fromUserId: string;
      fromUserName: string;
      message: string;
      context: string;
    }
  ): Promise<void> {
    const preferences = await this.getUserNotificationPreferences(userId);
    
    if (!preferences.social.reactionNotifications) {
      return;
    }

    await enhancedNotificationService.createNotification(userId, {
      type: 'social_recognition',
      title: `❤️ ${recognitionData.fromUserName} appreciated your progress!`,
      message: recognitionData.message,
      actionUrl: `/social/recognition`,
      priority: 'medium',
      metadata: {
        fromUserId: recognitionData.fromUserId,
        recognitionType: recognitionData.type,
        context: recognitionData.context
      }
    });
  }

  // Execute notification delivery across all platforms
  private async executeNotificationDelivery(notification: CrossPlatformNotification): Promise<void> {
    const deliveryPromises: Promise<void>[] = [];

    // In-app notification
    if (notification.platforms.inApp) {
      deliveryPromises.push(this.deliverInAppNotification(notification));
    }

    // Email notification  
    if (notification.platforms.email) {
      deliveryPromises.push(this.deliverEmailNotification(notification));
    }

    // Push notification
    if (notification.platforms.push) {
      deliveryPromises.push(this.deliverPushNotification(notification));
    }

    // Execute all deliveries in parallel
    await Promise.allSettled(deliveryPromises);
  }

  // Deliver in-app notification
  private async deliverInAppNotification(notification: CrossPlatformNotification): Promise<void> {
    try {
      await enhancedNotificationService.createNotification(notification.userId, {
        type: notification.notificationType,
        title: notification.content.title,
        message: notification.content.message,
        actionUrl: notification.content.actionUrl,
        priority: notification.priority,
        metadata: {
          ...notification.metadata,
          confetti: true,
          confettiConfig: notification.content.confettiConfig
        }
      });
      
      // Update delivery status
      notification.deliveryStatus.inApp = 'delivered';
    } catch (error) {
      notification.deliveryStatus.inApp = 'failed';
      console.error('In-app notification delivery failed:', error);
    }
  }

  // Deliver email notification
  private async deliverEmailNotification(notification: CrossPlatformNotification): Promise<void> {
    try {
      // Get user email
      const [user] = await db
        .select({ email: users.email, firstName: users.firstName })
        .from(users)
        .where(eq(users.id, notification.userId));

      if (!user?.email) {
        notification.deliveryStatus.email = 'failed';
        return;
      }

      // This would integrate with email service
      console.log(`📧 Sending achievement email to ${user.email}:`, {
        subject: notification.content.title,
        message: notification.content.message,
        celebrationLevel: notification.metadata.celebrationLevel
      });

      notification.deliveryStatus.email = 'sent';
    } catch (error) {
      notification.deliveryStatus.email = 'failed';
      console.error('Email notification delivery failed:', error);
    }
  }

  // Deliver push notification
  private async deliverPushNotification(notification: CrossPlatformNotification): Promise<void> {
    try {
      // This would integrate with push notification service (Firebase, etc.)
      console.log(`📱 Sending push notification:`, {
        userId: notification.userId,
        title: notification.content.title,
        body: notification.content.message,
        priority: notification.priority
      });

      notification.deliveryStatus.push = 'sent';
    } catch (error) {
      notification.deliveryStatus.push = 'failed';
      console.error('Push notification delivery failed:', error);
    }
  }

  // Execute social sharing
  private async executeSocialSharing(notification: CrossPlatformNotification): Promise<void> {
    if (!notification.socialContext) return;

    // Share with book clubs
    if (notification.socialContext.shareWithBookClubs) {
      const bookClubIds = await this.getUserBookClubs(notification.userId);
      for (const clubId of bookClubIds) {
        await this.shareWithBookClub(clubId, notification);
      }
    }

    // Share with writing partners
    if (notification.socialContext.shareWithWritingPartners) {
      const partnerIds = await this.getUserWritingPartners(notification.userId);
      for (const partnerId of partnerIds) {
        await this.shareWithWritingPartner(partnerId, notification);
      }
    }
  }

  // Helper methods
  private async getUserNotificationPreferences(userId: string): Promise<NotificationPreferences> {
    // This would query user preferences table
    // For now, return sensible defaults
    return {
      userId,
      achievements: {
        inApp: true,
        email: true,
        push: true,
        socialSharing: true
      },
      milestones: {
        inApp: true,
        email: false,
        push: true,
        celebrationLevel: 'standard'
      },
      social: {
        bookClubNotifications: true,
        partnerNotifications: true,
        publicSharing: false,
        reactionNotifications: true
      },
      timing: {
        quietHoursStart: '22:00',
        quietHoursEnd: '08:00',
        timeZone: 'UTC',
        batchDelivery: false
      }
    };
  }

  private async buildCelebrationPackage(achievementData: any, celebrationLevel?: string): Promise<AchievementCelebrationPackage> {
    return {
      achievement: achievementData,
      celebration: {
        confettiType: this.getConfettiType(achievementData.category),
        animationType: 'bounce-in',
        celebrationLevel: celebrationLevel as any || 'medium'
      },
      sharing: {
        platforms: ['book_club', 'writing_partner'],
        automaticSharing: false,
        suggestedMessage: `🎉 Just earned the "${achievementData.name}" achievement! ${achievementData.description}`,
        hashtags: ['#BookBridge', `#${achievementData.category}Achievement`]
      },
      rewards: {
        points: this.calculateRewardPoints(achievementData.tier),
        badges: [achievementData.name],
        unlocks: []
      }
    };
  }

  private determinePriority(achievementData: any): 'low' | 'medium' | 'high' | 'urgent' {
    const tierPriority = {
      'bronze': 'low' as const,
      'silver': 'medium' as const,
      'gold': 'high' as const,
      'platinum': 'high' as const,
      'diamond': 'urgent' as const
    };
    
    type TierKey = keyof typeof tierPriority;
    const tier = achievementData.tier as TierKey;
    const fallback: 'medium' = 'medium';
    return tierPriority[tier] ?? fallback;
  }

  private determinePlatforms(preferences: NotificationPreferences, achievementData: any): any {
    return {
      inApp: preferences.achievements.inApp,
      email: preferences.achievements.email && this.shouldSendEmail(achievementData),
      push: preferences.achievements.push,
      desktop: true,
      mobile: true
    };
  }

  private shouldSendEmail(achievementData: any): boolean {
    // Only send emails for significant achievements
    return ['gold', 'platinum', 'diamond'].includes(achievementData.tier);
  }

  private async buildTargetAudience(userId: string, preferences: NotificationPreferences): Promise<string[]> {
    const audience = [];
    
    if (preferences.social.bookClubNotifications) {
      const bookClubs = await this.getUserBookClubs(userId);
      audience.push(...bookClubs);
    }
    
    if (preferences.social.partnerNotifications) {
      const partners = await this.getUserWritingPartners(userId);
      audience.push(...partners);
    }
    
    return audience;
  }

  private calculateOptimalDeliveryTime(preferences: NotificationPreferences): Date {
    const now = new Date();
    const quietStart = parseInt(preferences.timing.quietHoursStart.split(':')[0]);
    const quietEnd = parseInt(preferences.timing.quietHoursEnd.split(':')[0]);
    const currentHour = now.getHours();
    
    // If we're in quiet hours, schedule for when quiet hours end
    if (currentHour >= quietStart || currentHour < quietEnd) {
      const deliveryDate = new Date(now);
      deliveryDate.setHours(quietEnd, 0, 0, 0);
      if (deliveryDate <= now) {
        deliveryDate.setDate(deliveryDate.getDate() + 1);
      }
      return deliveryDate;
    }
    
    return now; // Deliver immediately if not in quiet hours
  }

  private getConfettiType(category: string): string {
    const confettiTypes = {
      'reading': 'book-celebration',
      'writing': 'golden-words',
      'social': 'heart-burst',
      'milestone': 'star-explosion',
      'streak': 'fire-burst'
    };
    return confettiTypes[category as keyof typeof confettiTypes] || 'standard';
  }

  private getConfettiColors(tier: string): string[] {
    const colorSchemes = {
      'bronze': ['#CD7F32', '#FFA500', '#FFD700'],
      'silver': ['#C0C0C0', '#E5E5E5', '#F8F8FF'],
      'gold': ['#FFD700', '#FFA500', '#FF8C00'],
      'platinum': ['#E5E4E2', '#D3D3D3', '#B0C4DE'],
      'diamond': ['#B9F2FF', '#87CEEB', '#ADD8E6']
    };
    return colorSchemes[tier as keyof typeof colorSchemes] || ['#FFD700', '#FFA500'];
  }

  private calculateRewardPoints(tier: string): number {
    const pointValues = {
      'bronze': 10,
      'silver': 25,
      'gold': 50,
      'platinum': 100,
      'diamond': 200
    };
    return pointValues[tier as keyof typeof pointValues] || 10;
  }

  private getMilestoneTitle(milestoneData: any): string {
    const titles = {
      'reading_streak': `🔥 ${milestoneData.value} Day Reading Streak!`,
      'writing_goal': `✍️ Writing Goal Achieved!`,
      'social_engagement': `👥 Social Milestone Reached!`,
      'consistency': `📅 Consistency Champion!`
    };
    return titles[milestoneData.type as keyof typeof titles] || '🎉 Milestone Achieved!';
  }

  private generateMilestoneCelebration(milestoneData: any): string {
    return `Amazing progress! You've reached ${milestoneData.value} ${milestoneData.type.replace('_', ' ')}. Keep up the fantastic work! 🚀`;
  }

  private getMilestoneConfettiType(type: string): string {
    const types = {
      'reading_streak': 'fire-burst',
      'writing_goal': 'golden-words',
      'social_engagement': 'heart-celebration',
      'consistency': 'star-shower'
    };
    return types[type as keyof typeof types] || 'celebration';
  }

  private getMilestoneColors(type: string): string[] {
    const colors = {
      'reading_streak': ['#FF4500', '#FF6347', '#FFD700'],
      'writing_goal': ['#32CD32', '#228B22', '#ADFF2F'],
      'social_engagement': ['#FF69B4', '#FF1493', '#DC143C'],
      'consistency': ['#4169E1', '#0000FF', '#87CEEB']
    };
    return colors[type as keyof typeof colors] || ['#FFD700', '#FFA500'];
  }

  private async getUserBookClubs(userId: string): Promise<string[]> {
    const memberships = await db
      .select({ bookClubId: bookClubMemberships.clubId })
      .from(bookClubMemberships)
      .where(eq(bookClubMemberships.userId, userId));
    
    return memberships.map((m: any) => m.bookClubId.toString());
  }

  private async getUserWritingPartners(userId: string): Promise<string[]> {
    const partnerships = await db
      .select()
      .from(writingAccountabilityPartnerships)
      .where(sql`${writingAccountabilityPartnerships.authorId} = ${userId} OR ${writingAccountabilityPartnerships.partnerId} = ${userId}`);
    
    return partnerships.map((p: any) => p.authorId === userId ? p.partnerId : p.authorId);
  }

  private async shareWithBookClub(clubId: string, notification: CrossPlatformNotification): Promise<void> {
    // Get book club members and notify them
    const members = await db
      .select({ userId: bookClubMemberships.userId })
      .from(bookClubMemberships)
      .where(eq(bookClubMemberships.clubId, parseInt(clubId)));

    for (const member of members) {
      if (member.userId !== notification.userId) {
        await enhancedNotificationService.createNotification(member.userId, {
          type: 'book_club_achievement',
          title: '📚 Club Member Achievement!',
          message: `A fellow book club member just earned "${notification.achievementName}"!`,
          actionUrl: `/book-clubs/${clubId}/achievements`,
          priority: 'medium'
        });
      }
    }
  }

  private async shareWithWritingPartner(partnerId: string, notification: CrossPlatformNotification): Promise<void> {
    await enhancedNotificationService.createNotification(partnerId, {
      type: 'partner_achievement',
      title: '🎉 Writing Partner Achievement!',
      message: `Your accountability partner just earned "${notification.achievementName}"! Time to celebrate together! 🚀`,
      actionUrl: `/partnerships/achievements`,
      priority: 'high',
      metadata: {
        confetti: true,
        confettiType: 'partner-celebration'
      }
    });
  }

  // Get user's notification history
  async getUserNotificationHistory(userId: string, limit: number = 50): Promise<CrossPlatformNotification[]> {
    // This would query the stored notifications
    // For now, return empty array
    return [];
  }

  // Update notification preferences
  async updateNotificationPreferences(userId: string, preferences: Partial<NotificationPreferences>): Promise<void> {
    // This would update the user preferences table
    console.log(`📱 Updated notification preferences for user ${userId}:`, preferences);
  }
}

export const crossPlatformAchievementNotifications = new CrossPlatformAchievementNotifications();