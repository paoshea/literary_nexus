import { db } from "./db";
import { storage } from "./storage";
import {
  enhancedAchievementProgress,
  userAchievements,
  achievements,
  users,
  bookClubs,
  bookClubMemberships,
  writingAccountabilityPartnerships,
} from "@shared/schema";
import { eq, and, desc, inArray, sql } from "drizzle-orm";
import { enhancedNotificationService } from "./enhanced-notification-service";

export interface SocialAchievementShare {
  id: string;
  userId: string;
  achievementId: string;
  achievementName: string;
  achievementDescription: string;
  achievementTier: string;
  shareType: 'book_club' | 'writing_group' | 'accountability_partner' | 'public';
  targetAudience: string[]; // book club IDs, partner IDs, etc.
  celebrationMessage: string;
  moodContext?: string;
  milestone?: {
    type: string;
    value: number;
    celebrationLevel: 'small' | 'medium' | 'major';
  };
  sharedAt: Date;
  reactions?: Array<{
    userId: string;
    reaction: string;
    message?: string;
  }>;
}

export interface BookClubAchievementCelebration {
  bookClubId: string;
  achievementType: 'reading_milestone' | 'discussion_participation' | 'book_completion' | 'mood_journey';
  celebrationData: {
    memberAchievements: Array<{
      userId: string;
      userName: string;
      achievement: string;
      celebrationMessage: string;
    }>;
    clubMilestone?: {
      type: string;
      description: string;
      participantsCount: number;
    };
  };
  scheduledAt?: Date;
}

export interface WritingGroupCelebration {
  groupType: 'accountability_partnership' | 'writing_challenge' | 'collaboration';
  groupId: string;
  milestoneType: 'word_count' | 'completion' | 'streak' | 'collaborative_goal';
  milestoneData: {
    totalWordsWritten?: number;
    participantsCount: number;
    achievementDate: Date;
    celebrationLevel: 'team' | 'individual' | 'combined';
  };
  notifications: Array<{
    userId: string;
    message: string;
    confettiType?: string;
  }>;
}

export class SocialAchievementSharingService {

  // Share achievement with book clubs
  async shareAchievementWithBookClubs(
    userId: string,
    achievementId: string,
    bookClubIds: string[],
    celebrationMessage?: string
  ): Promise<SocialAchievementShare> {
    // Get achievement details
    const achievement = await this.getAchievementDetails(achievementId);
    if (!achievement) {
      throw new Error('Achievement not found');
    }

    // Create social share record
    const share: SocialAchievementShare = {
      id: crypto.randomUUID(),
      userId,
      achievementId,
      achievementName: achievement.name,
      achievementDescription: achievement.description,
      achievementTier: achievement.tier,
      shareType: 'book_club',
      targetAudience: bookClubIds,
      celebrationMessage: celebrationMessage || this.generateCelebrationMessage(achievement),
      sharedAt: new Date(),
      reactions: []
    };

    // Notify book club members
    for (const bookClubId of bookClubIds) {
      await this.notifyBookClubMembers(bookClubId, share);
    }

    // Store the share for future reference and reactions
    await this.storeSocialShare(share);

    return share;
  }

  // Share achievement with writing accountability partners
  async shareAchievementWithPartners(
    userId: string,
    achievementId: string,
    celebrationMessage?: string
  ): Promise<SocialAchievementShare> {
    // Get user's accountability partners
    const partnerships = await db
      .select()
      .from(writingAccountabilityPartnerships)
      .where(sql`${writingAccountabilityPartnerships.authorId} = ${userId} OR ${writingAccountabilityPartnerships.partnerId} = ${userId}`)
      .where(eq(writingAccountabilityPartnerships.status, 'active'));

    const partnerIds = partnerships.map(p => 
      p.authorId === userId ? p.partnerId : p.authorId
    );

    if (partnerIds.length === 0) {
      throw new Error('No active accountability partners found');
    }

    const achievement = await this.getAchievementDetails(achievementId);
    if (!achievement) {
      throw new Error('Achievement not found');
    }

    const share: SocialAchievementShare = {
      id: crypto.randomUUID(),
      userId,
      achievementId,
      achievementName: achievement.name,
      achievementDescription: achievement.description,
      achievementTier: achievement.tier,
      shareType: 'accountability_partner',
      targetAudience: partnerIds,
      celebrationMessage: celebrationMessage || this.generatePartnerCelebrationMessage(achievement),
      sharedAt: new Date(),
      reactions: []
    };

    // Notify accountability partners
    for (const partnerId of partnerIds) {
      await storage.createNotification({
        userId: partnerId,
        type: 'partner_achievement',
        title: '🎉 Partner Achievement!',
        message: `${share.celebrationMessage}`,
        actionUrl: `/achievements/shared/${share.id}`,
        priority: 'high',
        metadata: {
          achievementId,
          shareId: share.id,
          confetti: true
        }
      });
    }

    await this.storeSocialShare(share);
    return share;
  }

  // Create book club milestone celebration
  async createBookClubMilestoneCelebration(
    bookClubId: string,
    milestoneType: string,
    participantsData: Array<{ userId: string; achievementData: any }>
  ): Promise<BookClubAchievementCelebration> {
    // Get book club details
    const [bookClub] = await db
      .select()
      .from(bookClubs)
      .where(eq(bookClubs.id, parseInt(bookClubId)));

    if (!bookClub) {
      throw new Error('Book club not found');
    }

    // Get member details
    const memberAchievements = await Promise.all(
      participantsData.map(async (participant) => {
        const [user] = await db
          .select({ firstName: users.firstName, lastName: users.lastName })
          .from(users)
          .where(eq(users.id, participant.userId));

        return {
          userId: participant.userId,
          userName: `${user?.firstName || 'Member'} ${user?.lastName || ''}`.trim(),
          achievement: participant.achievementData.name,
          celebrationMessage: this.generateClubCelebrationMessage(
            participant.achievementData, 
            bookClub.name
          )
        };
      })
    );

    const celebration: BookClubAchievementCelebration = {
      bookClubId,
      achievementType: milestoneType as any,
      celebrationData: {
        memberAchievements,
        clubMilestone: {
          type: milestoneType,
          description: `${memberAchievements.length} members achieved reading milestones!`,
          participantsCount: memberAchievements.length
        }
      }
    };

    // Notify all book club members
    await this.notifyBookClubCelebration(bookClubId, celebration);

    return celebration;
  }

  // Create writing group milestone celebration
  async createWritingGroupCelebration(
    groupId: string,
    groupType: string,
    milestoneData: any
  ): Promise<WritingGroupCelebration> {
    const celebration: WritingGroupCelebration = {
      groupType: groupType as any,
      groupId,
      milestoneType: milestoneData.type,
      milestoneData: {
        totalWordsWritten: milestoneData.totalWords,
        participantsCount: milestoneData.participants.length,
        achievementDate: new Date(),
        celebrationLevel: this.determineCelebrationLevel(milestoneData)
      },
      notifications: []
    };

    // Generate personalized notifications for each participant
    for (const participant of milestoneData.participants) {
      const message = this.generateGroupCelebrationMessage(participant, milestoneData);
      celebration.notifications.push({
        userId: participant.userId,
        message,
        confettiType: this.getConfettiType(milestoneData.type)
      });

      // Send notification
      await enhancedNotificationService.createNotification(participant.userId, {
        type: 'group_milestone',
        title: '🚀 Group Milestone Achieved!',
        message,
        actionUrl: `/writing-groups/${groupId}/celebrations`,
        priority: 'high',
        metadata: {
          groupId,
          milestoneType: milestoneData.type,
          confetti: true,
          confettiType: this.getConfettiType(milestoneData.type)
        }
      });
    }

    return celebration;
  }

  // Add reaction to shared achievement
  async addReactionToSharedAchievement(
    shareId: string,
    userId: string,
    reaction: string,
    message?: string
  ): Promise<void> {
    // This would update the stored social share with the new reaction
    // In a full implementation, this would update a social_shares table
    
    // For now, just send a notification to the original achiever
    const share = await this.getSocialShare(shareId);
    if (share) {
      await enhancedNotificationService.createNotification(share.userId, {
        type: 'achievement_reaction',
        title: '❤️ Achievement Reaction',
        message: `Someone ${reaction} your achievement: ${share.achievementName}${message ? ` - "${message}"` : ''}`,
        actionUrl: `/achievements/shared/${shareId}`,
        priority: 'medium'
      });
    }
  }

  // Helper methods
  private async getAchievementDetails(achievementId: string): Promise<any> {
    // This would query the achievements table
    // For now, return a mock achievement structure
    return {
      id: achievementId,
      name: 'Reading Milestone',
      description: 'Completed a significant reading goal',
      tier: 'gold',
      category: 'reading'
    };
  }

  private generateCelebrationMessage(achievement: any): string {
    const messages = [
      `🎉 Just earned the "${achievement.name}" achievement! ${achievement.description}`,
      `📚 Milestone unlocked: ${achievement.name}! Keep the momentum going!`,
      `✨ Achievement earned: ${achievement.name}. Reading journey continues!`,
      `🏆 New badge unlocked: ${achievement.name}! What an accomplishment!`
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  private generatePartnerCelebrationMessage(achievement: any): string {
    return `🎉 Your accountability partner just earned "${achievement.name}"! Their dedication is inspiring - time to celebrate together! 🚀`;
  }

  private generateClubCelebrationMessage(achievement: any, clubName: string): string {
    return `🎉 ${clubName} celebrates another reading milestone! "${achievement.name}" achieved through our shared love of books! 📚✨`;
  }

  private generateGroupCelebrationMessage(participant: any, milestoneData: any): string {
    const templates = {
      word_count: `🎯 Amazing! Your group just hit ${milestoneData.totalWords} total words written! Your contribution: ${participant.wordsWritten} words!`,
      streak: `🔥 Group writing streak: ${milestoneData.streakDays} days! You're part of an unstoppable writing force!`,
      completion: `🏆 Project milestone reached! ${milestoneData.completionRate}% complete thanks to amazing teamwork!`
    };
    return templates[milestoneData.type as keyof typeof templates] || 'Group milestone achieved!';
  }

  private determineCelebrationLevel(milestoneData: any): 'team' | 'individual' | 'combined' {
    if (milestoneData.participantsCount > 5) return 'team';
    if (milestoneData.isIndividualFocus) return 'individual';
    return 'combined';
  }

  private getConfettiType(milestoneType: string): string {
    const confettiTypes = {
      word_count: 'gold-burst',
      streak: 'fire-celebration',
      completion: 'rainbow-explosion',
      collaboration: 'multi-color'
    };
    return confettiTypes[milestoneType as keyof typeof confettiTypes] || 'standard';
  }

  private async notifyBookClubMembers(bookClubId: string, share: SocialAchievementShare): Promise<void> {
    // Get book club members
    const members = await db
      .select({ userId: bookClubMemberships.userId })
      .from(bookClubMemberships)
      .where(and(
        eq(bookClubMemberships.bookClubId, parseInt(bookClubId)),
        eq(bookClubMemberships.status, 'active')
      ));

    // Notify each member
    for (const member of members) {
      if (member.userId !== share.userId) { // Don't notify the achiever
        await enhancedNotificationService.createNotification(member.userId, {
          type: 'book_club_achievement',
          title: '📚 Club Member Achievement!',
          message: share.celebrationMessage,
          actionUrl: `/book-clubs/${bookClubId}/achievements`,
          priority: 'medium',
          metadata: {
            shareId: share.id,
            confetti: true
          }
        });
      }
    }
  }

  private async notifyBookClubCelebration(
    bookClubId: string,
    celebration: BookClubAchievementCelebration
  ): Promise<void> {
    const members = await db
      .select({ userId: bookClubMemberships.userId })
      .from(bookClubMemberships)
      .where(eq(bookClubMemberships.bookClubId, parseInt(bookClubId)));

    for (const member of members) {
      await enhancedNotificationService.createNotification(member.userId, {
        type: 'book_club_milestone',
        title: '🎉 Club Milestone Celebration!',
        message: `Your book club has achieved an amazing milestone! ${celebration.celebrationData.clubMilestone?.description}`,
        actionUrl: `/book-clubs/${bookClubId}/milestones`,
        priority: 'high',
        metadata: {
          celebration: true,
          confetti: true,
          confettiType: 'book-celebration'
        }
      });
    }
  }

  private async storeSocialShare(share: SocialAchievementShare): Promise<void> {
    // In a full implementation, this would store to a social_shares table
    // For now, just log the share
    console.log('📤 Social achievement share stored:', {
      id: share.id,
      user: share.userId,
      achievement: share.achievementName,
      type: share.shareType,
      audience: share.targetAudience.length
    });
  }

  private async getSocialShare(shareId: string): Promise<SocialAchievementShare | null> {
    // In a full implementation, this would query the social_shares table
    // For now, return null
    return null;
  }

  // Get user's achievement sharing history
  async getUserAchievementShares(userId: string): Promise<SocialAchievementShare[]> {
    // This would query the social_shares table
    // For now, return empty array
    return [];
  }

  // Get book club achievement feed
  async getBookClubAchievementFeed(bookClubId: string, limit: number = 20): Promise<SocialAchievementShare[]> {
    // This would query shared achievements for the book club
    return [];
  }
}

export const socialAchievementSharingService = new SocialAchievementSharingService();