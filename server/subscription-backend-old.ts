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
} from "@shared/schema";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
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

      await db
        .update(usageTracking)
        .set(updateData)
        .where(eq(usageTracking.id, usage.id));

      return true;
    } catch (error) {
      console.error("Error incrementing usage:", error);
      return false;
    }
  }

  // Get plan limits based on plan features
  private getPlanLimits(plan: SubscriptionPlan): { [key: string]: number } {
    const features = plan.features || {};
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
      const baseQuery = db.select().from(userSubscriptions);
      
      if (userId) {
        const subscription = await baseQuery.where(eq(userSubscriptions.userId, userId)).limit(1);
        return subscription[0] || null;
      }

      // Platform-wide analytics
      const [totalSubscriptions] = await db
        .select({ count: count() })
        .from(userSubscriptions)
        .where(eq(userSubscriptions.status, 'active'));

      const [monthlyRevenue] = await db
        .select({ 
          revenue: sum(sql`
            CASE 
              WHEN ${userSubscriptions.billingPeriod} = 'monthly' THEN 
                (SELECT price_monthly FROM subscription_plans WHERE id = ${userSubscriptions.planId})
              ELSE 
                (SELECT price_yearly FROM subscription_plans WHERE id = ${userSubscriptions.planId}) / 12
            END
          `) 
        })
        .from(userSubscriptions)
        .where(eq(userSubscriptions.status, 'active'));

      return {
        totalActiveSubscriptions: totalSubscriptions.count || 0,
        estimatedMonthlyRevenue: monthlyRevenue.revenue || 0,
      };
    } catch (error) {
      console.error("Error getting subscription analytics:", error);
      return null;
    }
  }
}

export const subscriptionBackend = new SubscriptionBackend();
        // Create new usage record with appropriate field
        const newUsageData: any = {
          userId,
          subscriptionId: subscription.id,
          period: "monthly",
          periodStart: monthStart,
          periodEnd: monthEnd,
          booksPublished: 0,
          aiQueriesUsed: 0,
          storageUsed: 0,
          readerEngagements: 0,
        };
        
        // Set the appropriate field based on resource type
        if (resourceType === "books") {
          newUsageData.booksPublished = amount;
        } else if (resourceType === "ai_queries") {
          newUsageData.aiQueriesUsed = amount;
        } else if (resourceType === "storage") {
          newUsageData.storageUsed = amount;
        } else if (resourceType === "engagements") {
          newUsageData.readerEngagements = amount;
        }
        
        await db.insert(usageTracking).values(newUsageData);
      } else {
        // Update existing usage
        const updateData: any = { lastUpdated: new Date() };
        
        if (resourceType === "books") {
          updateData.booksPublished = (usage.booksPublished || 0) + amount;
        } else if (resourceType === "ai_queries") {
          updateData.aiQueriesUsed = (usage.aiQueriesUsed || 0) + amount;
        } else if (resourceType === "storage") {
          updateData.storageUsed = (usage.storageUsed || 0) + amount;
        } else if (resourceType === "engagements") {
          updateData.readerEngagements = (usage.readerEngagements || 0) + amount;
        }
        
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

  private getLimitForResource(plan: SubscriptionPlan, resourceType: string): number | null {
    // Parse plan features to get limits
    try {
      const features = plan.features as any;
      
      switch (resourceType) {
        case "books":
          return features.bookLimit || null;
        case "ai_queries":
          return features.aiQueriesPerMonth || null;
        case "storage":
          return features.storageLimit || null;
        case "real_time_analytics":
          return features.realTimeAnalytics ? null : 0; // null = unlimited, 0 = not allowed
        default:
          return null;
      }
    } catch (error) {
      return null;
    }
  }

  // Check if user can perform action
  async canPerformAction(userId: string, resourceType: string): Promise<boolean> {
    try {
      const usage = await this.getUsageForUser(userId);
      const subscription = await this.getUserSubscription(userId);
      
      if (!subscription) {
        return false;
      }

      const plan = await this.getPlanById(subscription.planId);
      if (!plan) {
        return false;
      }

      const limit = this.getLimitForResource(plan, resourceType);
      
      if (limit === null) {
        // Unlimited
        return true;
      }

      if (!usage) {
        // No usage record yet, action is allowed
        return true;
      }

      // Check the appropriate usage field based on resource type
      let currentUsage = 0;
      if (resourceType === "books") {
        currentUsage = usage.booksPublished || 0;
      } else if (resourceType === "ai_queries") {
        currentUsage = usage.aiQueriesUsed || 0;
      } else if (resourceType === "storage") {
        currentUsage = usage.storageUsed || 0;
      } else if (resourceType === "engagements") {
        currentUsage = usage.readerEngagements || 0;
      }

      return currentUsage < limit;
    } catch (error) {
      console.error("Error checking action permission:", error);
      return false;
    }
  }

  // Stripe webhook handling
  async handleStripeWebhook(event: Stripe.Event): Promise<boolean> {
    try {
      switch (event.type) {
        case 'customer.subscription.created':
        case 'customer.subscription.updated':
          return await this.handleSubscriptionChange(event.data.object as Stripe.Subscription);
        
        case 'customer.subscription.deleted':
          return await this.handleSubscriptionCanceled(event.data.object as Stripe.Subscription);
        
        case 'invoice.payment_succeeded':
          return await this.handlePaymentSucceeded(event.data.object as Stripe.Invoice);
        
        case 'invoice.payment_failed':
          return await this.handlePaymentFailed(event.data.object as Stripe.Invoice);
        
        default:
          console.log(`Unhandled event type: ${event.type}`);
          return true;
      }
    } catch (error) {
      console.error("Error handling Stripe webhook:", error);
      return false;
    }
  }

  private async handleSubscriptionChange(subscription: Stripe.Subscription): Promise<boolean> {
    try {
      // Find user by Stripe customer ID
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.stripeCustomerId, subscription.customer as string))
        .limit(1);

      if (!user) {
        console.error("User not found for Stripe customer:", subscription.customer);
        return false;
      }

      // Update subscription
      await this.updateSubscriptionStatus(user.id, subscription.status, {
        currentPeriodStart: new Date((subscription as any).current_period_start * 1000),
        currentPeriodEnd: new Date((subscription as any).current_period_end * 1000),
      });

      // Log event
      await this.logSubscriptionEvent(user.id, 'subscription_updated', {
        stripeSubscriptionId: subscription.id,
        status: subscription.status,
      });

      return true;
    } catch (error) {
      console.error("Error handling subscription change:", error);
      return false;
    }
  }

  private async handleSubscriptionCanceled(subscription: Stripe.Subscription): Promise<boolean> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.stripeCustomerId, subscription.customer as string))
        .limit(1);

      if (!user) return false;

      await this.updateSubscriptionStatus(user.id, 'canceled');
      await this.logSubscriptionEvent(user.id, 'subscription_canceled', {
        stripeSubscriptionId: subscription.id,
      });

      return true;
    } catch (error) {
      console.error("Error handling subscription cancellation:", error);
      return false;
    }
  }

  private async handlePaymentSucceeded(invoice: Stripe.Invoice): Promise<boolean> {
    try {
      if (!(invoice as any).subscription) return true;

      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.stripeCustomerId, invoice.customer as string))
        .limit(1);

      if (!user) return false;

      // Record payment
      await db.insert(paymentHistory).values({
        userId: user.id,
        stripePaymentIntentId: (invoice as any).payment_intent as string,
        amount: invoice.amount_paid / 100, // Convert from cents
        currency: invoice.currency,
        status: 'succeeded',
        description: invoice.description || 'Subscription payment',
        paymentDate: new Date(invoice.created * 1000),
      });

      await this.logSubscriptionEvent(user.id, 'payment_succeeded', {
        amount: invoice.amount_paid / 100,
        invoiceId: invoice.id,
      });

      return true;
    } catch (error) {
      console.error("Error handling payment success:", error);
      return false;
    }
  }

  private async handlePaymentFailed(invoice: Stripe.Invoice): Promise<boolean> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.stripeCustomerId, invoice.customer as string))
        .limit(1);

      if (!user) return false;

      await this.logSubscriptionEvent(user.id, 'payment_failed', {
        amount: invoice.amount_due / 100,
        invoiceId: invoice.id,
      });

      return true;
    } catch (error) {
      console.error("Error handling payment failure:", error);
      return false;
    }
  }

  private async logSubscriptionEvent(userId: string, eventType: string, data: any): Promise<void> {
    try {
      await db.insert(subscriptionEvents).values({
        userId,
        eventType,
        eventData: data,
        processedAt: new Date(),
        isProcessed: true,
      });
    } catch (error) {
      console.error("Error logging subscription event:", error);
    }
  }

  // Utility methods
  async getUserSubscriptionTier(userId: string): Promise<string> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription) return 'free';

      const plan = await this.getPlanById(subscription.planId);
      return plan?.name || 'free';
    } catch (error) {
      console.error("Error getting user subscription tier:", error);
      return 'free';
    }
  }

  async isUserSubscriptionActive(userId: string): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);
      if (!subscription) return false;

      return subscription.status === 'active' && 
             subscription.currentPeriodEnd && 
             new Date() < subscription.currentPeriodEnd;
    } catch (error) {
      console.error("Error checking subscription status:", error);
      return false;
    }
  }
}

export const subscriptionBackend = new SubscriptionBackend();