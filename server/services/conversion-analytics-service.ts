import { db } from "../db";
import { users, userSubscriptions, aiUsageLogs, usageTracking, bookClubMemberships, readingProgress } from "../../shared/schema";
import { eq, and, gte, sql, desc, count } from "drizzle-orm";
import { getUserTier } from "../../client/src/lib/subscription-utils";

export interface ConversionMetrics {
  totalFreeUsers: number;
  totalPaidUsers: number;
  conversionRate: number;
  weeklyConversions: number;
  monthlyConversions: number;
  avgTimeToConversion: number;
  conversionBySource: Record<string, number>;
  conversionFunnelStages: {
    registered: number;
    engaged: number;
    creditDependent: number;
    converted: number;
  };
}

export interface UserConversionProfile {
  userId: string;
  email: string;
  tier: string;
  registeredAt: Date;
  conversionProbability: number;
  engagementScore: number;
  aiCreditsUsed: number;
  bookClubsJoined: number;
  booksRead: number;
  daysActive: number;
  lastActiveAt: Date;
  conversionTriggers: string[];
  recommendedUpgradePath: string;
}

export interface ConversionEvent {
  userId: string;
  eventType: 'credit_exhausted' | 'feature_blocked' | 'upgrade_clicked' | 'subscription_started' | 'trial_expired';
  feature: string;
  context: any;
  timestamp: Date;
}

export class ConversionAnalyticsService {
  
  // Track conversion events
  async trackConversionEvent(event: ConversionEvent): Promise<void> {
    try {
      await db.insert(usageTracking).values({
        userId: event.userId,
        feature: event.feature,
        action: event.eventType,
        metadata: event.context,
        timestamp: event.timestamp
      });
    } catch (error) {
      console.error("Error tracking conversion event:", error);
    }
  }

  // Get comprehensive conversion metrics
  async getConversionMetrics(timeframe: 'week' | 'month' | 'all' = 'month'): Promise<ConversionMetrics> {
    try {
      const now = new Date();
      const startDate = this.getStartDate(timeframe);

      // Total user counts
      const allUsers = await db.select().from(users);
      const freeUsers = allUsers.filter((u: any) => getUserTier(u as any) === 'free');
      const paidUsers = allUsers.filter((u: any) => getUserTier(u as any) !== 'free');

      // Recent conversions
      const recentSubscriptions = await db
        .select()
        .from(userSubscriptions)
        .where(
          and(
            gte(userSubscriptions.createdAt, startDate)
          )
        );

      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const weeklyConversions = await db
        .select()
        .from(userSubscriptions)
        .where(gte(userSubscriptions.createdAt, weekStart));

      // Calculate conversion rate
      const conversionRate = allUsers.length > 0 
        ? (paidUsers.length / allUsers.length) * 100 
        : 0;

      // Average time to conversion
      const avgTimeToConversion = await this.calculateAvgTimeToConversion();

      // Conversion funnel stages
      const funnelStages = await this.getConversionFunnelStages();

      return {
        totalFreeUsers: freeUsers.length,
        totalPaidUsers: paidUsers.length,
        conversionRate: Math.round(conversionRate * 100) / 100,
        weeklyConversions: weeklyConversions.length,
        monthlyConversions: recentSubscriptions.length,
        avgTimeToConversion,
        conversionBySource: {}, // Can be enhanced with referral tracking
        conversionFunnelStages: funnelStages
      };
    } catch (error) {
      console.error("Error getting conversion metrics:", error);
      return {
        totalFreeUsers: 0,
        totalPaidUsers: 0,
        conversionRate: 0,
        weeklyConversions: 0,
        monthlyConversions: 0,
        avgTimeToConversion: 0,
        conversionBySource: {},
        conversionFunnelStages: {
          registered: 0,
          engaged: 0,
          creditDependent: 0,
          converted: 0
        }
      };
    }
  }

  // Get user conversion profile
  async getUserConversionProfile(userId: string): Promise<UserConversionProfile | null> {
    try {
      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user || user.length === 0) return null;

      const userData = user[0];
      const tier = getUserTier(userData as any);

      // Get AI credits usage
      const aiUsage = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(aiUsageLogs)
        .where(eq(aiUsageLogs.userId, userId));

      const aiCreditsUsed = aiUsage[0]?.count || 0;

      // Get book clubs joined
      const clubMemberships = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(bookClubMemberships)
        .where(eq(bookClubMemberships.userId, userId));

      const bookClubsJoined = clubMemberships[0]?.count || 0;

      // Get books read
      const booksRead = await db
        .select({ count: sql<number>`count(DISTINCT book_id)::int` })
        .from(readingProgress)
        .where(eq(readingProgress.userId, userId));

      const booksCount = booksRead[0]?.count || 0;

      // Calculate days active
      const registeredAt = userData.createdAt || new Date();
      const daysActive = Math.floor((Date.now() - registeredAt.getTime()) / (1000 * 60 * 60 * 24));

      // Calculate engagement score
      const engagementScore = this.calculateEngagementScore({
        aiCreditsUsed,
        bookClubsJoined,
        booksRead: booksCount,
        daysActive
      });

      // Calculate conversion probability
      const conversionProbability = this.calculateConversionProbability({
        aiCreditsUsed,
        bookClubsJoined,
        booksRead: booksCount,
        daysActive,
        engagementScore
      });

      // Identify conversion triggers
      const conversionTriggers = this.identifyConversionTriggers({
        aiCreditsUsed,
        bookClubsJoined,
        tier,
        daysActive
      });

      // Recommend upgrade path
      const recommendedUpgradePath = this.recommendUpgradePath({
        aiCreditsUsed,
        bookClubsJoined,
        booksRead: booksCount,
        tier
      });

      return {
        userId,
        email: userData.email,
        tier,
        registeredAt,
        conversionProbability,
        engagementScore,
        aiCreditsUsed,
        bookClubsJoined,
        booksRead: booksCount,
        daysActive,
        lastActiveAt: new Date(),
        conversionTriggers,
        recommendedUpgradePath
      };
    } catch (error) {
      console.error("Error getting user conversion profile:", error);
      return null;
    }
  }

  // Get high-value conversion candidates
  async getConversionCandidates(limit: number = 50): Promise<UserConversionProfile[]> {
    try {
      const allUsers = await db.select().from(users);
      const freeUsers = allUsers.filter((u: any) => getUserTier(u as any) === 'free');

      const profiles: UserConversionProfile[] = [];

      for (const user of freeUsers.slice(0, limit)) {
        const profile = await this.getUserConversionProfile(user.id);
        if (profile && profile.conversionProbability > 30) {
          profiles.push(profile);
        }
      }

      return profiles.sort((a, b) => b.conversionProbability - a.conversionProbability);
    } catch (error) {
      console.error("Error getting conversion candidates:", error);
      return [];
    }
  }

  // Private helper methods
  private getStartDate(timeframe: 'week' | 'month' | 'all'): Date {
    const now = new Date();
    switch (timeframe) {
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case 'all':
      default:
        return new Date(0);
    }
  }

  private async calculateAvgTimeToConversion(): Promise<number> {
    try {
      const subscriptions = await db
        .select({
          userId: userSubscriptions.userId,
          createdAt: userSubscriptions.createdAt
        })
        .from(userSubscriptions);

      let totalDays = 0;
      let count = 0;

      for (const sub of subscriptions) {
        const user = await db.select().from(users).where(eq(users.id, sub.userId)).limit(1);
        if (user && user.length > 0) {
          const registeredAt = user[0].createdAt || new Date();
          const subscriptionDate = sub.createdAt || new Date();
          const days = Math.floor((subscriptionDate.getTime() - registeredAt.getTime()) / (1000 * 60 * 60 * 24));
          if (days > 0) {
            totalDays += days;
            count++;
          }
        }
      }

      return count > 0 ? Math.round(totalDays / count) : 0;
    } catch (error) {
      console.error("Error calculating avg time to conversion:", error);
      return 0;
    }
  }

  private async getConversionFunnelStages() {
    const allUsers = await db.select().from(users);
    const registered = allUsers.length;

    // Engaged: Users with any activity
    const engagedUsers = await db
      .select({ userId: sql<string>`DISTINCT ${aiUsageLogs.userId}` })
      .from(aiUsageLogs);
    const engaged = engagedUsers.length;

    // Credit Dependent: Users who used >50% of free credits
    const creditDependentUsers = await db
      .select({
        userId: aiUsageLogs.userId,
        count: sql<number>`count(*)::int`
      })
      .from(aiUsageLogs)
      .groupBy(aiUsageLogs.userId)
      .having(sql`count(*) > 50`);
    const creditDependent = creditDependentUsers.length;

    // Converted: Paid users
    const paidUsers = allUsers.filter((u: any) => getUserTier(u as any) !== 'free');
    const converted = paidUsers.length;

    return {
      registered,
      engaged,
      creditDependent,
      converted
    };
  }

  private calculateEngagementScore(data: {
    aiCreditsUsed: number;
    bookClubsJoined: number;
    booksRead: number;
    daysActive: number;
  }): number {
    const { aiCreditsUsed, bookClubsJoined, booksRead, daysActive } = data;
    
    let score = 0;
    score += Math.min(aiCreditsUsed * 2, 50); // AI usage (max 50 points)
    score += Math.min(bookClubsJoined * 10, 30); // Community engagement (max 30 points)
    score += Math.min(booksRead * 5, 20); // Reading activity (max 20 points)
    
    // Consistency bonus
    if (daysActive > 7) score += 10;
    if (daysActive > 30) score += 10;
    if (daysActive > 90) score += 10;

    return Math.min(score, 100);
  }

  private calculateConversionProbability(data: {
    aiCreditsUsed: number;
    bookClubsJoined: number;
    booksRead: number;
    daysActive: number;
    engagementScore: number;
  }): number {
    const { aiCreditsUsed, bookClubsJoined, booksRead, daysActive, engagementScore } = data;

    let probability = 0;

    // Base probability from engagement score
    probability += engagementScore * 0.5;

    // Heavy AI user signal (strong conversion indicator)
    if (aiCreditsUsed > 50) probability += 20;
    else if (aiCreditsUsed > 20) probability += 10;

    // Community engagement signal
    if (bookClubsJoined > 2) probability += 15;
    else if (bookClubsJoined > 0) probability += 5;

    // Active reader signal
    if (booksRead > 5) probability += 10;
    else if (booksRead > 2) probability += 5;

    // Time on platform signal
    if (daysActive > 30 && daysActive < 90) probability += 10; // Sweet spot for conversion
    else if (daysActive > 90) probability -= 5; // Comfortable with free tier

    return Math.min(Math.round(probability), 100);
  }

  private identifyConversionTriggers(data: {
    aiCreditsUsed: number;
    bookClubsJoined: number;
    tier: string;
    daysActive: number;
  }): string[] {
    const triggers: string[] = [];
    const { aiCreditsUsed, bookClubsJoined, tier, daysActive } = data;

    if (tier === 'free') {
      if (aiCreditsUsed > 80) triggers.push('High AI Usage - Likely to exhaust free credits');
      if (bookClubsJoined > 2) triggers.push('Active Community Member - May want collaboration features');
      if (daysActive > 30) triggers.push('Long-term User - Building habit, ready for upgrade');
      if (aiCreditsUsed > 50 && bookClubsJoined > 1) triggers.push('Power User - Engaged across multiple features');
    }

    return triggers;
  }

  private recommendUpgradePath(data: {
    aiCreditsUsed: number;
    bookClubsJoined: number;
    booksRead: number;
    tier: string;
  }): string {
    const { aiCreditsUsed, bookClubsJoined, booksRead, tier } = data;

    if (tier !== 'free') return 'Already Premium';

    // AI-heavy users
    if (aiCreditsUsed > 50) {
      return 'Reader Pro ($4.99/mo) - 10 daily AI conversations + enhanced features';
    }

    // Community-focused users
    if (bookClubsJoined > 2 && booksRead > 3) {
      return 'Reader Pro ($4.99/mo) - Unlimited book clubs + collaborative features';
    }

    // Engaged but not heavy user
    if (aiCreditsUsed > 20 || bookClubsJoined > 0) {
      return 'Reader Pro ($4.99/mo) - Perfect next step for engaged readers';
    }

    return 'Continue exploring free features - upgrade when ready';
  }
}

export const conversionAnalyticsService = new ConversionAnalyticsService();
