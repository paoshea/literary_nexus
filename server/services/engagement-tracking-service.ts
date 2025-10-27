import { db } from "../db";
import { users, aiUsageLogs, bookClubs, bookClubMemberships, books } from "../../shared/schema";
import { eq, and, gte, desc, sql } from "drizzle-orm";
import { getUserTier, getTierQuotas } from "../../client/src/lib/subscription-utils";

export interface UserEngagementScore {
  userId: string;
  overallScore: number;
  aiUsageScore: number;
  communityScore: number;
  contentCreationScore: number;
  sessionScore: number;
  engagementLevel: 'low' | 'medium' | 'high';
  conversionProbability: number;
  recommendedUpgrade: string | null;
  keyTriggers: string[];
}

export interface SessionMetrics {
  sessionCount: number;
  averageSessionDuration: number;
  totalTimeSpent: number;
  lastSessionAt: Date | null;
  consecutiveDays: number;
}

export class EngagementTrackingService {
  private getDateDaysAgo(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  }

  async calculateAIUsageScore(userId: string, tier: string): Promise<number> {
    const quotas = getTierQuotas(tier as any);
    const sevenDaysAgo = this.getDateDaysAgo(7);

    const weeklyUsage = await db.select({ count: sql<number>`count(*)::int` })
      .from(aiUsageLogs)
      .where(
        and(
          eq(aiUsageLogs.userId, userId),
          gte(aiUsageLogs.createdAt, sevenDaysAgo)
        )
      );

    const usageCount = weeklyUsage[0]?.count || 0;
    
    if (quotas.aiCreditsDaily === -1) {
      return usageCount > 50 ? 100 : Math.min(100, (usageCount / 50) * 100);
    }

    const weeklyLimit = quotas.aiCreditsDaily * 7;
    const usagePercentage = weeklyLimit > 0 ? (usageCount / weeklyLimit) * 100 : 0;

    return Math.min(100, usagePercentage);
  }

  async calculateCommunityScore(userId: string): Promise<number> {
    const sevenDaysAgo = this.getDateDaysAgo(7);
    let score = 0;

    const clubMemberships = await db.select({ count: sql<number>`count(*)::int` })
      .from(bookClubMemberships)
      .where(eq(bookClubMemberships.userId, userId));

    const membershipCount = clubMemberships[0]?.count || 0;
    score += Math.min(50, membershipCount * 10);

    return Math.min(100, score);
  }

  async calculateContentCreationScore(userId: string): Promise<number> {
    let score = 0;

    const userBooks = await db.select({ count: sql<number>`count(*)::int` })
      .from(books)
      .where(eq(books.authorUserId, userId));

    const bookCount = userBooks[0]?.count || 0;
    score += Math.min(60, bookCount * 20);

    return Math.min(100, score);
  }

  async calculateSessionScore(userId: string): Promise<number> {
    const thirtyDaysAgo = this.getDateDaysAgo(30);
    
    const recentActivity = await db.select({ count: sql<number>`count(*)::int` })
      .from(aiUsageLogs)
      .where(
        and(
          eq(aiUsageLogs.userId, userId),
          gte(aiUsageLogs.createdAt, thirtyDaysAgo)
        )
      );

    const activityCount = recentActivity[0]?.count || 0;
    
    if (activityCount >= 20) return 100;
    if (activityCount >= 10) return 75;
    if (activityCount >= 5) return 50;
    if (activityCount >= 1) return 25;
    return 0;
  }

  async getUserEngagementScore(userId: string): Promise<UserEngagementScore> {
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user || user.length === 0) {
      throw new Error("User not found");
    }

    const tier = getUserTier(user[0] as any);
    
    const [aiScore, communityScore, contentScore, sessionScore] = await Promise.all([
      this.calculateAIUsageScore(userId, tier),
      this.calculateCommunityScore(userId),
      this.calculateContentCreationScore(userId),
      this.calculateSessionScore(userId)
    ]);

    const overallScore = (aiScore * 0.4 + communityScore * 0.2 + contentScore * 0.2 + sessionScore * 0.2);

    let engagementLevel: 'low' | 'medium' | 'high';
    if (overallScore >= 70) engagementLevel = 'high';
    else if (overallScore >= 40) engagementLevel = 'medium';
    else engagementLevel = 'low';

    const conversionProbability = this.calculateConversionProbability(
      tier,
      aiScore,
      communityScore,
      contentScore,
      sessionScore,
      engagementLevel
    );

    const keyTriggers = this.identifyKeyTriggers(
      tier,
      aiScore,
      communityScore,
      contentScore,
      engagementLevel
    );

    const recommendedUpgrade = this.getRecommendedUpgrade(tier, keyTriggers);

    return {
      userId,
      overallScore,
      aiUsageScore: aiScore,
      communityScore,
      contentCreationScore: contentScore,
      sessionScore,
      engagementLevel,
      conversionProbability,
      recommendedUpgrade,
      keyTriggers
    };
  }

  private calculateConversionProbability(
    tier: string,
    aiScore: number,
    communityScore: number,
    contentScore: number,
    sessionScore: number,
    engagementLevel: 'low' | 'medium' | 'high'
  ): number {
    if (tier !== 'free') return 0;

    let probability = 0;

    if (aiScore > 80) probability += 30;
    else if (aiScore > 60) probability += 20;
    else if (aiScore > 40) probability += 10;

    if (communityScore > 50) probability += 15;
    if (contentScore > 50) probability += 25;
    if (sessionScore > 70) probability += 20;

    if (engagementLevel === 'high') probability += 10;

    return Math.min(100, probability);
  }

  private identifyKeyTriggers(
    tier: string,
    aiScore: number,
    communityScore: number,
    contentScore: number,
    engagementLevel: 'low' | 'medium' | 'high'
  ): string[] {
    const triggers: string[] = [];

    if (tier === 'free' && aiScore > 80) {
      triggers.push('ai_credit_exhaustion');
    }

    if (tier === 'free' && communityScore > 50) {
      triggers.push('active_community_participant');
    }

    if (tier === 'free' && contentScore > 30) {
      triggers.push('content_creator_potential');
    }

    if (tier === 'free' && engagementLevel === 'high') {
      triggers.push('power_user');
    }

    if (tier === 'reader' && contentScore > 50) {
      triggers.push('ready_for_author_tools');
    }

    if (tier === 'author' && contentScore > 70) {
      triggers.push('ready_for_monetization');
    }

    return triggers;
  }

  private getRecommendedUpgrade(tier: string, triggers: string[]): string | null {
    if (tier === 'free') {
      if (triggers.includes('power_user')) return 'reader';
      if (triggers.includes('content_creator_potential')) return 'author';
      if (triggers.includes('ai_credit_exhaustion')) return 'reader';
      if (triggers.includes('active_community_participant')) return 'reader';
    }

    if (tier === 'reader') {
      if (triggers.includes('ready_for_author_tools')) return 'author';
    }

    if (tier === 'author') {
      if (triggers.includes('ready_for_monetization')) return 'self_publisher';
    }

    return null;
  }

  async trackEngagementEvent(
    userId: string,
    eventType: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    console.log(`[Engagement] User ${userId}: ${eventType}`, metadata);
  }

  async getConversionReadyUsers(limit: number = 50): Promise<UserEngagementScore[]> {
    const freeUsers = await db.select()
      .from(users)
      .where(eq(users.subscriptionTier, 'free'))
      .limit(limit);

    const engagementScores = await Promise.all(
      freeUsers.map((user: any) => this.getUserEngagementScore(user.id))
    );

    return engagementScores
      .filter(score => score.conversionProbability > 50)
      .sort((a, b) => b.conversionProbability - a.conversionProbability);
  }
}

export const engagementTrackingService = new EngagementTrackingService();
