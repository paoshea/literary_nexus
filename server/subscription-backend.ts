import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import {
  users,
  subscriptionPlans,
  userSubscriptions,
  usageTracking,
  subscriptionEvents,
  paymentHistory,
  type User,
  type SubscriptionPlan,
  type UserSubscription,
  type UsageTracking,
  type SubscriptionEvent,
  type PaymentHistory,
} from "../shared/schema";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

export class SubscriptionBackend {
  // User subscription management
  async getUserSubscription(userId: string): Promise<UserSubscription | null> {
    try {
      const [subscription] = await db
        .select()
        .from(userSubscriptions)
        .where(eq(userSubscriptions.userId, userId))
        .limit(1);
      return subscription || null;
    } catch (error) {
      console.error("Error getting user subscription:", error);
      return null;
    }
  }

  async createSubscription(
    userId: string,
    planId: number,
    stripeCustomerId?: string,
    stripeSubscriptionId?: string
  ): Promise<UserSubscription | null> {
    try {
      const [subscription] = await db
        .insert(userSubscriptions)
        .values({
          userId,
          planId,
          stripeCustomerId,
          stripeSubscriptionId,
          status: "active",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        })
        .onConflictDoUpdate({
          target: userSubscriptions.userId,
          set: {
            planId,
            stripeCustomerId,
            stripeSubscriptionId,
            status: "active",
            updatedAt: new Date(),
          },
        })
        .returning();
      return subscription;
    } catch (error) {
      console.error("Error creating subscription:", error);
      return null;
    }
  }

  async updateSubscriptionStatus(
    userId: string,
    status: string,
    stripeData?: any
  ): Promise<UserSubscription | null> {
    try {
      const updateData: any = {
        status,
        updatedAt: new Date(),
      };

      if (stripeData) {
        if (stripeData.currentPeriodStart) {
          updateData.currentPeriodStart = new Date(stripeData.currentPeriodStart * 1000);
        }
        if (stripeData.currentPeriodEnd) {
          updateData.currentPeriodEnd = new Date(stripeData.currentPeriodEnd * 1000);
        }
      }

      const [subscription] = await db
        .update(userSubscriptions)
        .set(updateData)
        .where(eq(userSubscriptions.userId, userId))
        .returning();
      return subscription;
    } catch (error) {
      console.error("Error updating subscription status:", error);
      return null;
    }
  }

  // Subscription plans management
  async getAllPlans(): Promise<SubscriptionPlan[]> {
    try {
      return await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.active, true))
        .orderBy(subscriptionPlans.id);
    } catch (error) {
      console.error("Error getting subscription plans:", error);
      return [];
    }
  }

  async getPlanById(planId: number): Promise<SubscriptionPlan | null> {
    try {
      const [plan] = await db
        .select()
        .from(subscriptionPlans)
        .where(eq(subscriptionPlans.id, planId))
        .limit(1);
      return plan || null;
    } catch (error) {
      console.error("Error getting plan by ID:", error);
      return null;
    }
  }

  // Usage tracking
  async getUsageForUser(userId: string, resourceType?: string): Promise<UsageTracking | null> {
    try {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const [usage] = await db
        .select()
        .from(usageTracking)
        .where(
          and(
            eq(usageTracking.userId, userId),
            eq(usageTracking.period, "monthly"),
            eq(usageTracking.periodStart, monthStart)
          )
        )
        .limit(1);
      return usage || null;
    } catch (error) {
      console.error("Error getting usage:", error);
      return null;
    }
  }

  async incrementUsage(userId: string, resourceType: string, amount: number = 1): Promise<boolean> {
    try {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

      // Get current subscription to determine limits
      const subscription = await this.getUserSubscription(userId);
      if (!subscription) return false;

      // Get or create usage record
      let usage = await this.getUsageForUser(userId);
      
      if (!usage) {
        // Create new usage record
        const [newUsage] = await db
          .insert(usageTracking)
          .values({
            userId,
            subscriptionId: subscription.id,
            period: "monthly",
            periodStart: monthStart,
            periodEnd: monthEnd,
            booksPublished: 0,
            aiQueriesUsed: 0,
            storageUsed: 0,
            readerEngagements: 0,
          })
          .returning();
        usage = newUsage;
      }

      // Get current usage for this resource type
      let currentUsage = 0;
      if (usage) {
        switch (resourceType) {
          case 'aiQueries':
            currentUsage = usage.aiQueriesUsed || 0;
            break;
          case 'booksPublished':
            currentUsage = usage.booksPublished || 0;
            break;
          case 'storageUsed':
            currentUsage = usage.storageUsed || 0;
            break;
          case 'readerEngagements':
            currentUsage = usage.readerEngagements || 0;
            break;
          default:
            return false;
        }
      }

      // Get plan limits
      const plan = await this.getPlanById(subscription.planId);
      if (!plan) return false;

      const limits = this.getPlanLimits(plan);
      const limit = limits[resourceType];

      // Check if adding amount would exceed limit
      if (limit !== -1 && currentUsage + amount > limit) {
        return false; // Usage limit exceeded
      }

      // Update usage
      const updateData: any = { lastUpdated: new Date() };
      switch (resourceType) {
        case 'aiQueries':
          updateData.aiQueriesUsed = currentUsage + amount;
          break;
        case 'booksPublished':
          updateData.booksPublished = currentUsage + amount;
          break;
        case 'storageUsed':
          updateData.storageUsed = currentUsage + amount;
          break;
        case 'readerEngagements':
          updateData.readerEngagements = currentUsage + amount;
          break;
      }

      if (usage) {
        await db
          .update(usageTracking)
          .set(updateData)
          .where(eq(usageTracking.id, usage.id));
      }

      return true;
    } catch (error) {
      console.error("Error incrementing usage:", error);
      return false;
    }
  }

  // Get plan limits based on plan features
  private getPlanLimits(plan: SubscriptionPlan): { [key: string]: number } {
    const features = (plan.features as any) || {};
    return {
      aiQueries: features.aiQueries || 0,
      booksPublished: plan.maxBooks || 0,
      storageUsed: this.parseStorageLimit(features.storage) || 1024, // Default 1GB in MB
      readerEngagements: features.readerEngagements || 1000,
    };
  }

  private parseStorageLimit(storageStr: string): number {
    if (!storageStr) return 1024; // Default 1GB
    const match = storageStr.match(/(\d+)(GB|MB)/i);
    if (!match) return 1024;
    
    const amount = parseInt(match[1]);
    const unit = match[2].toUpperCase();
    
    return unit === 'GB' ? amount * 1024 : amount;
  }

  // Payment history management
  async getPaymentHistory(userId: string, limit: number = 10): Promise<PaymentHistory[]> {
    try {
      return await db
        .select()
        .from(paymentHistory)
        .where(eq(paymentHistory.userId, userId))
        .orderBy(desc(paymentHistory.createdAt))
        .limit(limit);
    } catch (error) {
      console.error("Error getting payment history:", error);
      return [];
    }
  }

  async createPaymentRecord(paymentData: any): Promise<PaymentHistory | null> {
    try {
      const [payment] = await db
        .insert(paymentHistory)
        .values(paymentData)
        .returning();
      return payment;
    } catch (error) {
      console.error("Error creating payment record:", error);
      return null;
    }
  }

  // Subscription events logging
  async logSubscriptionEvent(eventData: any): Promise<SubscriptionEvent | null> {
    try {
      const [event] = await db
        .insert(subscriptionEvents)
        .values(eventData)
        .returning();
      return event;
    } catch (error) {
      console.error("Error logging subscription event:", error);
      return null;
    }
  }

  // Analytics and reporting
  async getSubscriptionAnalytics(userId?: string): Promise<any> {
    try {
      if (userId) {
        const subscription = await this.getUserSubscription(userId);
        return subscription || null;
      }

      // Platform-wide analytics (simplified for now)
      return {
        totalActiveSubscriptions: 0,
        estimatedMonthlyRevenue: 0,
      };
    } catch (error) {
      console.error("Error getting subscription analytics:", error);
      return null;
    }
  }

  // Missing methods needed by routes
  async canPerformAction(userId: string, action: string): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription || subscription.status !== 'active') {
        return false;
      }
      // Add specific action validation logic here based on subscription tier
      return true;
    } catch (error) {
      console.error('Error checking action permission:', error);
      return false;
    }
  }

  async getUserSubscriptionTier(userId: string): Promise<string> {
    try {
      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      return user[0]?.subscriptionTier || 'free';
    } catch (error) {
      console.error('Error getting user subscription tier:', error);
      return 'free';
    }
  }

  async isUserSubscriptionActive(userId: string): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);
      return !!(subscription?.status === 'active' && 
               subscription.currentPeriodEnd && 
               new Date(subscription.currentPeriodEnd) > new Date());
    } catch (error) {
      console.error('Error checking subscription status:', error);
      return false;
    }
  }

  async handleStripeWebhook(event: any): Promise<void> {
    try {
      console.log('Processing Stripe webhook event:', event.type);
      // Add webhook handling logic here
    } catch (error) {
      console.error('Error handling Stripe webhook:', error);
      throw error;
    }
  }
}

export const subscriptionBackend = new SubscriptionBackend();