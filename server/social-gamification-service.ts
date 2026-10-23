import { DatabaseStorage } from './storage';
import { 
  Friendship, 
  InsertFriendship,
  FriendActivity,
  InsertFriendActivity,
  Mentorship,
  InsertMentorship,
  MentorProfile,
  InsertMentorProfile,
  CommunityChallenge,
  InsertCommunityChallenge,
  ChallengeParticipant,
  InsertChallengeParticipant,
  SocialShare,
  InsertSocialShare,
  ShareInteraction,
  InsertShareInteraction
} from '../shared/social-schema';
import { buildAppUrl } from './config/app-url';

export interface FriendSearchResult {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  level: number;
  achievements: number;
  mutualFriends: number;
  isAlreadyFriend: boolean;
}

export interface FriendActivityFeed {
  id: string;
  friend: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
  activityType: string;
  activityData: any;
  timestamp: Date;
  isRead: boolean;
}

export interface MentorshipMatch {
  mentor: {
    id: string;
    userId: string;
    expertise: string[];
    experience: string;
    rating: number;
    totalSessions: number;
    availability: string;
  };
  compatibility: number;
  estimatedDuration: string;
  suggestedGoals: string[];
}

export interface CommunityChallengeSummary {
  id: string;
  title: string;
  description: string;
  type: string;
  category: string;
  status: string;
  progress: number;
  participantCount: number;
  timeRemaining: string;
  userParticipation?: {
    isParticipant: boolean;
    contribution: number;
    rank?: number;
    teamId?: string;
  };
}

export interface SocialSharePreview {
  title: string;
  description: string;
  imageUrl?: string;
  platform: string;
  visibility: string;
  estimatedReach: number;
}

export class SocialGamificationService {
  constructor(private storage: DatabaseStorage) {}

  // Friend System
  async sendFriendRequest(requesterId: string, recipientId: string): Promise<{ success: boolean; message: string }> {
    try {
      // Check if friendship already exists
      const existingFriendship = await this.storage.getFriendship(requesterId, recipientId);
      if (existingFriendship) {
        return { success: false, message: "Friend request already exists" };
      }

      const friendshipId = `friendship_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const friendship: InsertFriendship = {
        id: friendshipId,
        requesterId,
        recipientId,
        status: "pending",
        metadata: { requestedAt: new Date().toISOString() }
      };

      await this.storage.createFriendship(friendship);
      
      // Create notification for recipient
      await this.storage.createNotification({
        userId: recipientId,
        type: "friend_request",
        title: "New Friend Request",
        message: "You have a new friend request",
        data: JSON.stringify({ requesterId, friendshipId }),
        isRead: false
      });

      return { success: true, message: "Friend request sent successfully" };
    } catch (error) {
      console.error('Error sending friend request:', error);
      return { success: false, message: "Failed to send friend request" };
    }
  }

  async acceptFriendRequest(friendshipId: string, userId: string): Promise<{ success: boolean; message: string }> {
    try {
      const friendship = await this.storage.getFriendshipById(friendshipId);
      if (!friendship || friendship.recipientId !== userId) {
        return { success: false, message: "Friend request not found" };
      }

      await this.storage.updateFriendship(friendshipId, {
        status: "accepted",
        acceptedAt: new Date()
      });

      // Create friend activities for both users
      await this.createFriendActivity(friendship.requesterId, friendship.recipientId, "friend_accepted", {
        friendshipId,
        acceptedAt: new Date().toISOString()
      });

      await this.createFriendActivity(friendship.recipientId, friendship.requesterId, "friend_accepted", {
        friendshipId,
        acceptedAt: new Date().toISOString()
      });

      return { success: true, message: "Friend request accepted" };
    } catch (error) {
      console.error('Error accepting friend request:', error);
      return { success: false, message: "Failed to accept friend request" };
    }
  }

  async getUserFriends(userId: string): Promise<FriendSearchResult[]> {
    try {
      const friendships = await this.storage.getUserFriendships(userId);
      const friends: FriendSearchResult[] = [];

      for (const friendship of friendships) {
        const friendId = friendship.requesterId === userId ? friendship.recipientId : friendship.requesterId;
        const friendUser = await this.storage.getUserById(friendId);
        
        if (friendUser) {
          const userStats = await this.storage.getUserGamificationStats(friendId);
          friends.push({
            id: friendId,
            username: `${friendUser.firstName || ''} ${friendUser.lastName || ''}`.trim() || 'Unknown',
            displayName: `${friendUser.firstName || ''} ${friendUser.lastName || ''}`.trim() || 'Unknown',
            avatar: friendUser.profileImageUrl || undefined,
            level: userStats?.level || 1,
            achievements: userStats?.totalAchievements || 0,
            mutualFriends: 0, // Calculate mutual friends
            isAlreadyFriend: true
          });
        }
      }

      return friends;
    } catch (error) {
      console.error('Error getting user friends:', error);
      return [];
    }
  }

  async getFriendActivityFeed(userId: string, limit: number = 20): Promise<FriendActivityFeed[]> {
    try {
      const activities = await this.storage.getFriendActivities(userId, limit);
      const feed: FriendActivityFeed[] = [];

      for (const activity of activities) {
        const friend = await this.storage.getUserById(activity.friendId);
        if (friend) {
          feed.push({
            id: activity.id,
            friend: {
              id: activity.friendId,
              username: `${friend.firstName || ''} ${friend.lastName || ''}`.trim() || 'Unknown',
              displayName: `${friend.firstName || ''} ${friend.lastName || ''}`.trim() || 'Unknown',
              avatar: friend.profileImageUrl || undefined
            },
            activityType: activity.activityType,
            activityData: activity.activityData,
            timestamp: activity.createdAt || new Date(),
            isRead: activity.isRead || false
          });
        }
      }

      return feed;
    } catch (error) {
      console.error('Error getting friend activity feed:', error);
      return [];
    }
  }

  private async createFriendActivity(userId: string, friendId: string, activityType: string, activityData: any): Promise<void> {
    const activityId = `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const activity: InsertFriendActivity = {
      id: activityId,
      userId,
      friendId,
      activityType,
      activityData,
      isRead: false
    };

    await this.storage.createFriendActivity(activity);
  }

  // Mentorship Program
  async createMentorProfile(userId: string, profileData: {
    expertise: string[];
    experience: string;
    availability: string;
    maxMentees: number;
    specializations: string[];
  }): Promise<{ success: boolean; message: string }> {
    try {
      const profileId = `mentor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const mentorProfile: InsertMentorProfile = {
        id: profileId,
        userId,
        expertise: profileData.expertise,
        experience: profileData.experience,
        availability: profileData.availability,
        maxMentees: profileData.maxMentees,
        currentMentees: 0,
        rating: 5,
        totalSessions: 0,
        specializations: profileData.specializations,
        isActive: true
      };

      await this.storage.createMentorProfile(mentorProfile);
      return { success: true, message: "Mentor profile created successfully" };
    } catch (error) {
      console.error('Error creating mentor profile:', error);
      return { success: false, message: "Failed to create mentor profile" };
    }
  }

  async findMentorshipMatches(userId: string, interests: string[], level: string): Promise<MentorshipMatch[]> {
    try {
      const mentors = await this.storage.getAvailableMentors();
      const matches: MentorshipMatch[] = [];

      for (const mentor of mentors) {
        const expertise = Array.isArray(mentor.expertise) ? mentor.expertise : [];
        const compatibility = this.calculateMentorshipCompatibility(interests, expertise);
        
        if (compatibility > 0.3) { // 30% minimum compatibility
          matches.push({
            mentor: {
              id: mentor.id,
              userId: mentor.userId,
              expertise,
              experience: mentor.experience || '',
              rating: mentor.rating || 5,
              totalSessions: mentor.totalSessions || 0,
              availability: mentor.availability || 'medium'
            },
            compatibility,
            estimatedDuration: this.estimateMentorshipDuration(level),
            suggestedGoals: this.generateMentorshipGoals(interests, expertise)
          });
        }
      }

      return matches.sort((a, b) => b.compatibility - a.compatibility);
    } catch (error) {
      console.error('Error finding mentorship matches:', error);
      return [];
    }
  }

  private calculateMentorshipCompatibility(interests: string[], expertise: string[]): number {
    const matches = interests.filter(interest => 
      expertise.some(exp => exp.toLowerCase().includes(interest.toLowerCase()))
    );
    return matches.length / Math.max(interests.length, 1);
  }

  private estimateMentorshipDuration(level: string): string {
    const durations = {
      beginner: "3-6 months",
      intermediate: "2-4 months", 
      advanced: "1-3 months"
    };
    return durations[level as keyof typeof durations] || "2-4 months";
  }

  private generateMentorshipGoals(interests: string[], expertise: string[]): string[] {
    const goals = [
      "Improve writing skills",
      "Complete first book",
      "Learn publishing process",
      "Build author platform",
      "Develop reading habits"
    ];
    
    // Customize based on interests and expertise overlap
    return goals.slice(0, 3);
  }

  // Community Challenges
  async getActiveChallenges(userId: string): Promise<CommunityChallengeSummary[]> {
    try {
      const challenges = await this.storage.getActiveCommunityChallenge();
      const summaries: CommunityChallengeSummary[] = [];

      for (const challenge of challenges) {
        const participation = await this.storage.getChallengeParticipation(challenge.id, userId);
        const progress = challenge.targetValue > 0 ? 
          (challenge.currentValue || 0) / challenge.targetValue * 100 : 0;

        summaries.push({
          id: challenge.id,
          title: challenge.title,
          description: challenge.description,
          type: challenge.type,
          category: challenge.category,
          status: challenge.status,
          progress: Math.min(progress, 100),
          participantCount: challenge.participantCount || 0,
          timeRemaining: this.calculateTimeRemaining(challenge.endDate),
          userParticipation: participation ? {
            isParticipant: true,
            contribution: participation.contribution || 0,
            rank: participation.rank,
            teamId: participation.teamId || undefined
          } : {
            isParticipant: false,
            contribution: 0
          }
        });
      }

      return summaries;
    } catch (error) {
      console.error('Error getting active challenges:', error);
      return [];
    }
  }

  async joinChallenge(challengeId: string, userId: string, teamId?: string): Promise<{ success: boolean; message: string }> {
    try {
      const challenge = await this.storage.getCommunityChallengeById(challengeId);
      if (!challenge) {
        return { success: false, message: "Challenge not found" };
      }

      const participantId = `participant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const participant: InsertChallengeParticipant = {
        id: participantId,
        challengeId,
        userId,
        contribution: 0,
        teamId: teamId || null,
        isTeamLead: false
      };

      await this.storage.createChallengeParticipant(participant);
      
      // Update challenge participant count
      await this.storage.updateCommunityChallengeParticipantCount(challengeId, 1);

      return { success: true, message: "Successfully joined challenge" };
    } catch (error) {
      console.error('Error joining challenge:', error);
      return { success: false, message: "Failed to join challenge" };
    }
  }

  private calculateTimeRemaining(endDate: Date): string {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return "Ended";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days} days remaining`;
    if (hours > 0) return `${hours} hours remaining`;
    return "Less than 1 hour";
  }

  // Sharing Features
  async createAchievementShare(userId: string, achievementData: any): Promise<SocialSharePreview> {
    const shareData = {
      achievement: achievementData,
      timestamp: new Date().toISOString(),
      userStats: await this.storage.getUserGamificationStats(userId)
    };

    return {
      title: `New Achievement Unlocked: ${achievementData.name}`,
      description: `I just earned the "${achievementData.name}" achievement on BookBridge! ${achievementData.description}`,
      imageUrl: this.generateAchievementImage(achievementData),
      platform: "internal",
      visibility: "public",
      estimatedReach: 50 // Based on friend network
    };
  }

  async createMilestoneShare(userId: string, milestoneData: any): Promise<SocialSharePreview> {
    return {
      title: `Milestone Reached: ${milestoneData.title}`,
      description: `I just reached a major milestone on BookBridge: ${milestoneData.description}`,
      imageUrl: this.generateMilestoneImage(milestoneData),
      platform: "internal",
      visibility: "public",
      estimatedReach: 75
    };
  }

  async shareToSocialMedia(userId: string, shareData: any, platform: string): Promise<{ success: boolean; message: string; shareUrl?: string }> {
    try {
      const shareId = `share_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const socialShare: InsertSocialShare = {
        id: shareId,
        userId,
        shareType: shareData.type,
        contentType: platform,
        contentId: shareData.contentId,
        title: shareData.title,
        description: shareData.description,
        imageUrl: shareData.imageUrl,
        shareData,
        visibility: "public",
        likes: 0,
        comments: 0,
        shares: 0
      };

      await this.storage.createSocialShare(socialShare);

      // In a real implementation, integrate with social media APIs
      const shareUrl = this.generateShareUrl(platform, shareData);

      return { 
        success: true, 
        message: "Content shared successfully",
        shareUrl 
      };
    } catch (error) {
      console.error('Error sharing to social media:', error);
      return { success: false, message: "Failed to share content" };
    }
  }

  private generateAchievementImage(achievementData: any): string {
    // Generate achievement badge image URL
    return `/api/images/achievement-badge/${achievementData.id}`;
  }

  private generateMilestoneImage(milestoneData: any): string {
    // Generate milestone celebration image URL
    return `/api/images/milestone-celebration/${milestoneData.type}`;
  }

  private generateShareUrl(platform: string, shareData: any): string {
    const baseUrls = {
      facebook: "https://www.facebook.com/sharer/sharer.php",
      twitter: "https://twitter.com/intent/tweet",
      linkedin: "https://www.linkedin.com/sharing/share-offsite"
    };

    const params = new URLSearchParams({
      url: buildAppUrl(`/share/${encodeURIComponent(String(shareData.id))}`),
      text: shareData.title,
      description: shareData.description
    });

    return `${baseUrls[platform as keyof typeof baseUrls]}?${params}`;
  }
}

import { storage } from './storage';

export const socialGamificationService = new SocialGamificationService(storage);