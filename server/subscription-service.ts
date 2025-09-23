import Stripe from "stripe";
import { storage } from "./storage";
import {
  subscriptionPlans,
  userSubscriptions,
  usageTracking,
  subscriptionEvents,
  paymentHistory,
  subscriptionAnalytics,
  type UserSubscription,
  type InsertUserSubscription,
  type InsertSubscriptionEvent,
  type InsertPaymentHistory,
  type UsageTracking,
  type InsertUsageTracking,
} from "../shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY environment variable is required");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

export class SubscriptionService {
  /**
   * Create or update subscription from Stripe webhook
   */
  async handleSubscriptionCreated(stripeSubscription: Stripe.Subscription): Promise<void> {
    const customerId = stripeSubscription.customer as string;
    
    // Find user by Stripe customer ID
    const user = await storage.getUserByStripeCustomerId(customerId);
    if (!user) {
      throw new Error(`User not found for Stripe customer ID: ${customerId}`);
    }

    // Get plan details from Stripe price ID
    const priceId = stripeSubscription.items.data[0]?.price.id;
    const plan = await this.getPlanByStripePriceId(priceId);
    if (!plan) {
      throw new Error(`Plan not found for Stripe price ID: ${priceId}`);
    }

    // Create or update user subscription
    const subscriptionData: InsertUserSubscription = {
      userId: user.id,
      planId: plan.id,
      stripeCustomerId: customerId,
      stripeSubscriptionId: stripeSubscription.id,
      status: stripeSubscription.status,
      billingPeriod: stripeSubscription.items.data[0]?.price.recurring?.interval || "monthly",
      currentPeriodStart: new Date((stripeSubscription as any).current_period_start * 1000),
      currentPeriodEnd: new Date((stripeSubscription as any).current_period_end * 1000),
      cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
      trialStart: stripeSubscription.trial_start ? new Date(stripeSubscription.trial_start * 1000) : null,
      trialEnd: stripeSubscription.trial_end ? new Date(stripeSubscription.trial_end * 1000) : null,
    };

    await storage.createOrUpdateUserSubscription(user.id, subscriptionData);

    // Update user's subscription tier
    await storage.updateUserSubscriptionData(user.id, { planId: plan.id });

    // Initialize usage tracking for new subscription
    await this.initializeUsageTracking(user.id, plan.name);

    // Log subscription event
    await this.logSubscriptionEvent({
      userId: user.id,
      eventType: "created",
      eventData: stripeSubscription,
    });
  }

  /**
   * Handle subscription updates from Stripe webhook
   */
  async handleSubscriptionUpdated(stripeSubscription: Stripe.Subscription): Promise<void> {
    const subscription = await storage.getUserSubscriptionByStripeId(stripeSubscription.id);
    if (!subscription) {
      throw new Error(`Subscription not found: ${stripeSubscription.id}`);
    }

    // Get updated plan if price changed
    const priceId = stripeSubscription.items.data[0]?.price.id;
    const plan = await this.getPlanByStripePriceId(priceId);
    if (!plan) {
      throw new Error(`Plan not found for Stripe price ID: ${priceId}`);
    }

    // Update subscription data
    const updateData = {
      planId: plan.id,
      status: stripeSubscription.status,
      billingPeriod: stripeSubscription.items.data[0]?.price.recurring?.interval || "monthly",
      currentPeriodStart: new Date((stripeSubscription as any).current_period_start * 1000),
      currentPeriodEnd: new Date((stripeSubscription as any).current_period_end * 1000),
      cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
      canceledAt: stripeSubscription.canceled_at ? new Date(stripeSubscription.canceled_at * 1000) : null,
      updatedAt: new Date(),
    };

    await storage.updateUserSubscriptionData(subscription.userId, updateData);

    // Update user's subscription tier if plan changed
    if (subscription.planId !== plan.id) {
      await storage.updateUserSubscriptionData(subscription.userId, { planId: plan.id });
      await this.updateUsageLimits(subscription.userId, plan.name);
    }

    // Log subscription event
    await this.logSubscriptionEvent({
      userId: subscription.userId,
      subscriptionId: subscription.id,
      eventType: "updated",
      eventData: stripeSubscription,
    });
  }

  /**
   * Handle subscription cancellation from Stripe webhook
   */
  async handleSubscriptionCanceled(stripeSubscription: Stripe.Subscription): Promise<void> {
    const subscription = await storage.getUserSubscriptionByStripeId(stripeSubscription.id);
    if (!subscription) {
      throw new Error(`Subscription not found: ${stripeSubscription.id}`);
    }

    // Update subscription status
    await storage.updateUserSubscriptionData(subscription.userId, {
      status: "canceled",
      canceledAt: new Date(),
      updatedAt: new Date(),
    });

    // Downgrade to free tier if not in grace period
    const gracePeriodEnd = subscription.gracePeriodEnd;
    const now = new Date();
    
    if (!gracePeriodEnd || now > gracePeriodEnd) {
      await storage.updateUserSubscription(subscription.userId, "free");
      await this.updateUsageLimits(subscription.userId, "free");
    }

    // Log subscription event
    await this.logSubscriptionEvent({
      userId: subscription.userId,
      subscriptionId: subscription.id,
      eventType: "canceled",
      eventData: stripeSubscription,
    });
  }

  /**
   * Handle successful payment from Stripe webhook
   */
  async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const customerId = paymentIntent.customer as string;
    const user = await storage.getUserByStripeCustomerId(customerId);
    if (!user) {
      throw new Error(`User not found for customer ID: ${customerId}`);
    }

    // Get subscription if associated with payment
    const subscription = await storage.getUserSubscription(user.id);

    // Record payment history
    const paymentData: InsertPaymentHistory = {
      userId: user.id,
      subscriptionId: subscription?.id || null,
      stripePaymentIntentId: paymentIntent.id,
      amount: (paymentIntent.amount / 100).toString(), // Convert cents to dollars
      currency: paymentIntent.currency,
      status: paymentIntent.status,
      paymentMethod: paymentIntent.payment_method_types[0] || "unknown",
      metadata: paymentIntent.metadata,
    };

    await storage.createPaymentHistory(paymentData);

    // Update subscription payment dates if applicable
    if (subscription) {
      await storage.updateUserSubscriptionData(user.id, {
        lastPaymentDate: new Date(),
        failedPaymentCount: 0, // Reset failed payment count on success
        gracePeriodEnd: null, // Clear grace period
        updatedAt: new Date(),
      });
    }

    // Log subscription event
    await this.logSubscriptionEvent({
      userId: user.id,
      subscriptionId: subscription?.id || null,
      eventType: "payment_succeeded",
      eventData: paymentIntent,
    });
  }

  /**
   * Handle failed payment from Stripe webhook
   */
  async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    const customerId = paymentIntent.customer as string;
    const user = await storage.getUserByStripeCustomerId(customerId);
    if (!user) {
      throw new Error(`User not found for customer ID: ${customerId}`);
    }

    const subscription = await storage.getUserSubscription(user.id);
    if (!subscription) {
      return; // No subscription to update
    }

    // Increment failed payment count
    const failedCount = (subscription.failedPaymentCount || 0) + 1;
    const gracePeriodDays = 7; // 7-day grace period
    const gracePeriodEnd = new Date();
    gracePeriodEnd.setDate(gracePeriodEnd.getDate() + gracePeriodDays);

    await storage.updateUserSubscriptionData(user.id, {
      failedPaymentCount: failedCount,
      gracePeriodEnd: gracePeriodEnd,
      updatedAt: new Date(),
    });

    // Record failed payment
    const paymentData: InsertPaymentHistory = {
      userId: user.id,
      subscriptionId: subscription.id,
      stripePaymentIntentId: paymentIntent.id,
      amount: (paymentIntent.amount / 100).toString(),
      currency: paymentIntent.currency,
      status: "failed",
      paymentMethod: paymentIntent.payment_method_types[0] || "unknown",
      failureReason: paymentIntent.last_payment_error?.message || "Unknown error",
      metadata: paymentIntent.metadata,
    };

    await storage.createPaymentHistory(paymentData);

    // Suspend access after 3 failed attempts
    if (failedCount >= 3) {
      await storage.updateUserSubscriptionData(user.id, {
        status: "past_due",
        updatedAt: new Date(),
      });
    }

    // Log subscription event
    await this.logSubscriptionEvent({
      userId: user.id,
      subscriptionId: subscription.id,
      eventType: "payment_failed",
      eventData: paymentIntent,
    });
  }

  /**
   * Check and enforce usage limits for a user
   */
  async checkUsageLimit(userId: string, resourceType: string): Promise<{ allowed: boolean; usage: number; limit: number | null }> {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Founding members have unlimited access
    if (user.lifetimeMembership) {
      return { allowed: true, usage: 0, limit: null };
    }

    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // Get current usage for this month
    let usage = await storage.getUsageTracking(userId, "monthly");
    
    if (!usage) {
      // Initialize usage tracking if not exists
      await storage.ensureUsageTrackingExists(userId, "monthly", currentMonth);
      usage = await storage.getUsageTracking(userId, "monthly");
      if (!usage) {
        throw new Error("Failed to create usage tracking record");
      }
    }

    // Get current usage based on resource type from usage tracking record
    const currentUsage = this.getCurrentUsageFromRecord(usage, resourceType);
    const userPlan = await this.getUserPlan(userId);
    const limits = this.getPlanLimits(userPlan.name);
    const limit = limits[resourceType];

    // Check if usage is within limits
    const allowed = limit === null || currentUsage < limit;

    return { allowed, usage: currentUsage, limit };
  }

  /**
   * Increment usage for a resource
   */
  async incrementUsage(userId: string, resourceType: string, amount = 1): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Skip tracking for founding members
    if (user.lifetimeMembership) {
      return;
    }

    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    await storage.incrementUsageTracking(userId, resourceType, "monthly", currentMonth, amount);
  }

  /**
   * Get user's current plan
   */
  async getUserPlan(userId: string): Promise<any> {
    const user = await storage.getUser(userId);
    if (!user) {
      throw new Error("User not found");
    }

    // Get plan by subscription tier
    const [plan] = await db
      .select()
      .from(subscriptionPlans)
      .where(eq(subscriptionPlans.name, user.subscriptionTier || "free"))
      .limit(1);

    if (!plan) {
      // Return default free plan
      return {
        id: 0,
        name: "free",
        displayName: "Free",
        features: this.getPlanLimits("free"),
      };
    }

    return plan;
  }

  /**
   * Get current usage for a specific resource type from usage tracking record
   */
  private getCurrentUsageFromRecord(usage: any, resourceType: string): number {
    switch (resourceType) {
      case 'aiQueries':
      case 'ai_queries':
        return usage.aiQueriesUsed || 0;
      case 'booksPublished':
      case 'books_published':
      case 'books':
        return usage.booksPublished || 0;
      case 'storageUsed':
      case 'storage_used':
      case 'storage':
        return usage.storageUsed || 0;
      case 'readerEngagements':
      case 'reader_engagements':
      case 'engagements':
        return usage.readerEngagements || 0;
      default:
        console.warn(`Unknown resource type: ${resourceType}`);
        return 0;
    }
  }

  /**
   * Get plan limits for a subscription tier
   */
  getPlanLimits(tierName: string): Record<string, number | null> {
    const limits: Record<string, Record<string, number | null>> = {
      free: {
        books: 1,
        ai_queries: 10,
        storage: 100, // MB
        real_time_analytics: 0,
      },
      reader: {
        books: 5,
        ai_queries: 50,
        storage: 500,
        real_time_analytics: 0,
      },
      author: {
        books: 5,
        ai_queries: 100,
        storage: 1000,
        real_time_analytics: 0,
      },
      self_publisher: {
        books: 20,
        ai_queries: 500,
        storage: 5000,
        real_time_analytics: 1,
      },
      publisher: {
        books: null, // unlimited
        ai_queries: null, // unlimited
        storage: null, // unlimited
        real_time_analytics: 1,
      },
    };

    return limits[tierName] || limits.free;
  }

  /**
   * Initialize usage tracking for a new subscription
   */
  private async initializeUsageTracking(userId: string, tierName: string): Promise<void> {
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Simply ensure usage tracking exists for the new subscription period
    await storage.ensureUsageTrackingExists(userId, "monthly", currentMonth);
  }

  /**
   * Update usage limits when subscription changes
   */
  private async updateUsageLimits(userId: string, tierName: string): Promise<void> {
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Ensure usage tracking record exists for the new subscription period
    await storage.ensureUsageTrackingExists(userId, "monthly", currentMonth);
  }

  /**
   * Get plan by Stripe price ID
   */
  private async getPlanByStripePriceId(priceId: string): Promise<any> {
    const [plan] = await db
      .select()
      .from(subscriptionPlans)
      .where(
        sql`${subscriptionPlans.stripePriceIdMonthly} = ${priceId} OR ${subscriptionPlans.stripePriceIdYearly} = ${priceId}`
      )
      .limit(1);

    return plan;
  }

  /**
   * Log subscription event for audit trail
   */
  private async logSubscriptionEvent(eventData: InsertSubscriptionEvent): Promise<void> {
    await storage.createSubscriptionEvent(eventData);
  }

  /**
   * Process grace period expirations
   */
  async processGracePeriodExpirations(): Promise<void> {
    const now = new Date();
    
    // Find subscriptions with expired grace periods
    const expiredSubscriptions = await db
      .select()
      .from(userSubscriptions)
      .where(
        and(
          lte(userSubscriptions.gracePeriodEnd, now),
          eq(userSubscriptions.status, "past_due")
        )
      );

    for (const subscription of expiredSubscriptions) {
      // Downgrade to free tier
      await storage.updateUserSubscription(subscription.userId, "free");
      await this.updateUsageLimits(subscription.userId, "free");

      // Update subscription status
      await storage.updateUserSubscriptionData(subscription.userId, {
        status: "canceled",
        gracePeriodEnd: null,
        updatedAt: new Date(),
      });

      // Log event
      await this.logSubscriptionEvent({
        userId: subscription.userId,
        subscriptionId: subscription.id,
        eventType: "grace_period_expired",
        eventData: { gracePeriodEnd: subscription.gracePeriodEnd },
      });
    }
  }

  /**
   * Generate daily subscription analytics
   */
  async generateDailyAnalytics(date: Date = new Date()): Promise<void> {
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    // Get all active plans
    const plans = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.active, true));

    for (const plan of plans) {
      // Count new subscriptions for this day
      const newSubscriptions = await db
        .select({ count: sql<number>`count(*)` })
        .from(userSubscriptions)
        .where(
          and(
            eq(userSubscriptions.planId, plan.id),
            gte(userSubscriptions.createdAt, startOfDay),
            lte(userSubscriptions.createdAt, endOfDay)
          )
        );

      // Count canceled subscriptions for this day
      const canceledSubscriptions = await db
        .select({ count: sql<number>`count(*)` })
        .from(userSubscriptions)
        .where(
          and(
            eq(userSubscriptions.planId, plan.id),
            gte(userSubscriptions.canceledAt, startOfDay),
            lte(userSubscriptions.canceledAt, endOfDay)
          )
        );

      // Count total active subscriptions
      const activeSubscriptions = await db
        .select({ count: sql<number>`count(*)` })
        .from(userSubscriptions)
        .where(
          and(
            eq(userSubscriptions.planId, plan.id),
            eq(userSubscriptions.status, "active")
          )
        );

      // Calculate revenue for this day
      const revenue = await db
        .select({ 
          total: sql<number>`coalesce(sum(cast(${paymentHistory.amount} as decimal)), 0)` 
        })
        .from(paymentHistory)
        .innerJoin(userSubscriptions, eq(paymentHistory.subscriptionId, userSubscriptions.id))
        .where(
          and(
            eq(userSubscriptions.planId, plan.id),
            eq(paymentHistory.status, "succeeded"),
            gte(paymentHistory.createdAt, startOfDay),
            lte(paymentHistory.createdAt, endOfDay)
          )
        );

      // Calculate MRR (Monthly Recurring Revenue)
      const monthlyPrice = parseFloat(plan.priceMonthly);
      const mrr = (activeSubscriptions[0]?.count || 0) * monthlyPrice;

      // Calculate churn rate (simplified - canceled this period / active at start of period)
      const churnRate = activeSubscriptions[0]?.count > 0 
        ? (canceledSubscriptions[0]?.count || 0) / (activeSubscriptions[0]?.count || 1)
        : 0;

      // Insert analytics record
      await db
        .insert(subscriptionAnalytics)
        .values({
          date: startOfDay,
          planId: plan.id,
          newSubscriptions: newSubscriptions[0]?.count || 0,
          canceledSubscriptions: canceledSubscriptions[0]?.count || 0,
          activeSubscriptions: activeSubscriptions[0]?.count || 0,
          totalRevenue: revenue[0]?.total?.toString() || "0",
          monthlyRecurringRevenue: mrr.toString(),
          churnRate: churnRate.toString(),
        })
        .onConflictDoUpdate({
          target: [subscriptionAnalytics.date, subscriptionAnalytics.planId],
          set: {
            newSubscriptions: newSubscriptions[0]?.count || 0,
            canceledSubscriptions: canceledSubscriptions[0]?.count || 0,
            activeSubscriptions: activeSubscriptions[0]?.count || 0,
            totalRevenue: revenue[0]?.total?.toString() || "0",
            monthlyRecurringRevenue: mrr.toString(),
            churnRate: churnRate.toString(),
          },
        });
    }
  }
}

export const subscriptionService = new SubscriptionService();