import { db } from "../db";
import { users, aiUsageLogs, usageTracking, userSubscriptions } from "../../shared/schema";
import { eq, and, gte, sql } from "drizzle-orm";
import { getUserTier, getTierQuotas } from "../../client/src/lib/subscription-utils";
import type { PgTransaction } from "drizzle-orm/pg-core";

export interface CreditCheckResult {
  hasCredits: boolean;
  remaining: number;
  limit: number;
  resetTime: Date;
  isUnlimited: boolean;
  message?: string;
}

export interface CreditUsageResult {
  success: boolean;
  remaining: number;
  message?: string;
}

export class AICreditService {
  private getTodayMidnightUTC(): Date {
    const now = new Date();
    const midnight = new Date(Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      0, 0, 0, 0
    ));
    return midnight;
  }

  private getTomorrowMidnightUTC(): Date {
    const midnight = this.getTodayMidnightUTC();
    midnight.setUTCDate(midnight.getUTCDate() + 1);
    return midnight;
  }

  private getMonthStartUTC(): Date {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
  }

  private getMonthEndUTC(): Date {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59, 999));
  }

  async checkDailyCredits(userId: string): Promise<CreditCheckResult> {
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user || user.length === 0) {
      throw new Error("User not found");
    }

    const userTier = getUserTier(user[0] as any);
    const quotas = getTierQuotas(userTier);

    if (quotas.aiCreditsDaily === -1) {
      return {
        hasCredits: true,
        remaining: -1,
        limit: -1,
        resetTime: this.getTomorrowMidnightUTC(),
        isUnlimited: true
      };
    }

    const todayStart = this.getTodayMidnightUTC();
    const todayEnd = this.getTomorrowMidnightUTC();

    const todayUsage = await db.select({ count: sql<number>`count(*)::int` })
      .from(aiUsageLogs)
      .where(
        and(
          eq(aiUsageLogs.userId, userId),
          gte(aiUsageLogs.createdAt, todayStart),
          sql`${aiUsageLogs.createdAt} < ${todayEnd}`
        )
      );

    const usedToday = todayUsage[0]?.count || 0;
    const remaining = Math.max(0, quotas.aiCreditsDaily - usedToday);

    return {
      hasCredits: remaining > 0,
      remaining,
      limit: quotas.aiCreditsDaily,
      resetTime: todayEnd,
      isUnlimited: false
    };
  }

  async checkMonthlyCredits(userId: string): Promise<CreditCheckResult> {
    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user || user.length === 0) {
      throw new Error("User not found");
    }

    const userTier = getUserTier(user[0] as any);
    const quotas = getTierQuotas(userTier);

    if (quotas.aiCreditsMonthly === -1) {
      return {
        hasCredits: true,
        remaining: -1,
        limit: -1,
        resetTime: this.getMonthEndUTC(),
        isUnlimited: true
      };
    }

    const monthStart = this.getMonthStartUTC();
    const monthEnd = this.getMonthEndUTC();

    const monthUsage = await db.select({ count: sql<number>`count(*)::int` })
      .from(aiUsageLogs)
      .where(
        and(
          eq(aiUsageLogs.userId, userId),
          gte(aiUsageLogs.createdAt, monthStart),
          sql`${aiUsageLogs.createdAt} <= ${monthEnd}`
        )
      );

    const usedThisMonth = monthUsage[0]?.count || 0;
    const remaining = Math.max(0, quotas.aiCreditsMonthly - usedThisMonth);

    return {
      hasCredits: remaining > 0,
      remaining,
      limit: quotas.aiCreditsMonthly,
      resetTime: monthEnd,
      isUnlimited: false
    };
  }

  async canUseAICredit(userId: string): Promise<CreditCheckResult> {
    const dailyCheck = await this.checkDailyCredits(userId);
    
    if (!dailyCheck.hasCredits && !dailyCheck.isUnlimited) {
      return dailyCheck;
    }

    const monthlyCheck = await this.checkMonthlyCredits(userId);
    
    if (!monthlyCheck.hasCredits && !monthlyCheck.isUnlimited) {
      return {
        ...monthlyCheck,
        message: "Monthly credit limit reached"
      };
    }

    return dailyCheck;
  }

  async consumeAICredit(
    userId: string, 
    featureType: string, 
    queryType: string,
    metadata?: {
      bookId?: number;
      inputTokens?: number;
      outputTokens?: number;
      cost?: number;
      responseTime?: number;
    }
  ): Promise<CreditUsageResult> {
    return await db.transaction(async (tx: any) => {
      const user = await tx.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user || user.length === 0) {
        return {
          success: false,
          remaining: 0,
          message: "User not found"
        };
      }

      const userTier = getUserTier(user[0] as any);
      const quotas = getTierQuotas(userTier);

      if (quotas.aiCreditsDaily === -1) {
        const subscription = await tx.select()
          .from(userSubscriptions)
          .where(eq(userSubscriptions.userId, userId))
          .limit(1);

        const subscriptionId = subscription[0]?.id || null;

        await tx.insert(aiUsageLogs).values({
          userId,
          subscriptionId,
          bookId: metadata?.bookId || null,
          featureType,
          queryType,
          inputTokens: metadata?.inputTokens || 0,
          outputTokens: metadata?.outputTokens || 0,
          cost: metadata?.cost?.toString() || "0",
          responseTime: metadata?.responseTime || null,
          wasSuccessful: true
        });

        return {
          success: true,
          remaining: -1,
          message: "Unlimited AI credits"
        };
      }

      const lockKey = this.getUserLockKey(userId);

      await tx.execute(sql`SELECT pg_advisory_xact_lock(${lockKey})`);

      const todayStart = this.getTodayMidnightUTC();
      const todayEnd = this.getTomorrowMidnightUTC();

      const todayUsage = await tx.select({ count: sql<number>`count(*)::int` })
        .from(aiUsageLogs)
        .where(
          and(
            eq(aiUsageLogs.userId, userId),
            gte(aiUsageLogs.createdAt, todayStart),
            sql`${aiUsageLogs.createdAt} < ${todayEnd}`
          )
        );

      const usedToday = todayUsage[0]?.count || 0;

      if (usedToday >= quotas.aiCreditsDaily) {
        return {
          success: false,
          remaining: 0,
          message: "Daily AI credit limit reached. Resets at midnight UTC."
        };
      }

      const subscription = await tx.select()
        .from(userSubscriptions)
        .where(eq(userSubscriptions.userId, userId))
        .limit(1);

      const subscriptionId = subscription[0]?.id || null;

      await tx.insert(aiUsageLogs).values({
        userId,
        subscriptionId,
        bookId: metadata?.bookId || null,
        featureType,
        queryType,
        inputTokens: metadata?.inputTokens || 0,
        outputTokens: metadata?.outputTokens || 0,
        cost: metadata?.cost?.toString() || "0",
        responseTime: metadata?.responseTime || null,
        wasSuccessful: true
      });

      const remaining = quotas.aiCreditsDaily - (usedToday + 1);

      return {
        success: true,
        remaining,
        message: `${remaining} credits remaining today`
      };
    });
  }

  private getUserLockKey(userId: string): number {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
      const char = userId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  async getDailyUsageStats(userId: string): Promise<{
    used: number;
    limit: number;
    remaining: number;
    percentage: number;
    isUnlimited: boolean;
    resetTime: Date;
  }> {
    const creditCheck = await this.checkDailyCredits(userId);
    
    if (creditCheck.isUnlimited) {
      return {
        used: 0,
        limit: -1,
        remaining: -1,
        percentage: 0,
        isUnlimited: true,
        resetTime: creditCheck.resetTime
      };
    }

    const used = creditCheck.limit - creditCheck.remaining;
    const percentage = creditCheck.limit > 0 ? (used / creditCheck.limit) * 100 : 0;

    return {
      used,
      limit: creditCheck.limit,
      remaining: creditCheck.remaining,
      percentage,
      isUnlimited: false,
      resetTime: creditCheck.resetTime
    };
  }

  async getMonthlyUsageStats(userId: string): Promise<{
    used: number;
    limit: number;
    remaining: number;
    percentage: number;
    isUnlimited: boolean;
    resetTime: Date;
  }> {
    const creditCheck = await this.checkMonthlyCredits(userId);
    
    if (creditCheck.isUnlimited) {
      return {
        used: 0,
        limit: -1,
        remaining: -1,
        percentage: 0,
        isUnlimited: true,
        resetTime: creditCheck.resetTime
      };
    }

    const used = creditCheck.limit - creditCheck.remaining;
    const percentage = creditCheck.limit > 0 ? (used / creditCheck.limit) * 100 : 0;

    return {
      used,
      limit: creditCheck.limit,
      remaining: creditCheck.remaining,
      percentage,
      isUnlimited: false,
      resetTime: creditCheck.resetTime
    };
  }

  async getFeatureUsageBreakdown(userId: string, period: 'day' | 'month' = 'day'): Promise<{
    featureType: string;
    count: number;
    percentage: number;
  }[]> {
    const startTime = period === 'day' ? this.getTodayMidnightUTC() : this.getMonthStartUTC();
    const endTime = period === 'day' ? this.getTomorrowMidnightUTC() : this.getMonthEndUTC();

    const breakdown = await db.select({
      featureType: aiUsageLogs.featureType,
      count: sql<number>`count(*)::int`
    })
    .from(aiUsageLogs)
    .where(
      and(
        eq(aiUsageLogs.userId, userId),
        gte(aiUsageLogs.createdAt, startTime),
        sql`${aiUsageLogs.createdAt} < ${endTime}`
      )
    )
    .groupBy(aiUsageLogs.featureType);

    const total = breakdown.reduce((sum: number, item: { featureType: string; count: number }) => sum + item.count, 0);

    return breakdown.map((item: { featureType: string; count: number }) => ({
      featureType: item.featureType,
      count: item.count,
      percentage: total > 0 ? (item.count / total) * 100 : 0
    }));
  }
}

export const aiCreditService = new AICreditService();
