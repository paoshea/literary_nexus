import { storage } from "./storage";

export class UsageLimitError extends Error {
  constructor(message: string, public limitType: string, public currentUsage: number, public limit: number) {
    super(message);
    this.name = 'UsageLimitError';
  }
}

export interface UsageCheck {
  allowed: boolean;
  currentUsage: number;
  limit: number;
  message?: string;
}

export class UsageLimitService {
  
  /**
   * Check if user can publish a new book
   */
  static async checkBookPublishingLimit(userId: string): Promise<UsageCheck> {
    try {
      // Check if user is Platform Owner - they have unlimited access
      const user = await storage.getUserById(userId);
      if (user && (user.platformRole === 'platform_owner' || user.subscriptionTier === 'platform_owner')) {
        return {
          allowed: true,
          currentUsage: 0,
          limit: -1
        };
      }

      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return {
          allowed: false,
          currentUsage: 0,
          limit: 0,
          message: "No active subscription found. Please subscribe to a plan to publish books."
        };
      }

      const plan = await storage.getSubscriptionPlan(subscription.planId);
      if (!plan) {
        return {
          allowed: false,
          currentUsage: 0,
          limit: 0,
          message: "Invalid subscription plan."
        };
      }

      // Check if plan allows unlimited books
      if (plan.maxBooks === -1) {
        return {
          allowed: true,
          currentUsage: 0,
          limit: -1
        };
      }

      // Check if plan has no book limit (null means no limit set)
      if (plan.maxBooks === null || plan.maxBooks === 0) {
        return {
          allowed: false,
          currentUsage: 0,
          limit: 0,
          message: "Your current plan does not include book publishing. Please upgrade your subscription."
        };
      }

      // Get current month's usage
      const usage = await storage.getUsageTracking(userId, 'monthly');
      const currentUsage = usage?.booksPublished || 0;

      const allowed = currentUsage < plan.maxBooks;
      
      return {
        allowed,
        currentUsage,
        limit: plan.maxBooks,
        message: allowed ? undefined : `You've reached your monthly book publishing limit of ${plan.maxBooks}. Upgrade your plan for more books.`
      };

    } catch (error) {
      console.error('Error checking book publishing limit:', error);
      return {
        allowed: false,
        currentUsage: 0,
        limit: 0,
        message: "Error checking usage limits. Please try again."
      };
    }
  }

  /**
   * Check if user can use AI features
   */
  static async checkAIQueryLimit(userId: string, queriesRequested: number = 1): Promise<UsageCheck> {
    try {
      // Check if user is Platform Owner - they have unlimited access
      const user = await storage.getUserById(userId);
      if (user && (user.platformRole === 'platform_owner' || user.subscriptionTier === 'platform_owner')) {
        return {
          allowed: true,
          currentUsage: 0,
          limit: -1
        };
      }

      // Check if user is a Founding Member - they also have unlimited AI access
      const isFoundingMember = user && (user.isFoundingAuthor || user.isFoundingReader || user.lifetimeMembership);
      if (isFoundingMember) {
        console.log(`🌟 Founding member unlimited AI access granted for user ${userId}`);
        return {
          allowed: true,
          currentUsage: 0,
          limit: -1
        };
      }

      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return {
          allowed: false,
          currentUsage: 0,
          limit: 0,
          message: "No active subscription found. Please subscribe to access AI features."
        };
      }

      const plan = await storage.getSubscriptionPlan(subscription.planId);
      if (!plan || !plan.features || typeof plan.features !== 'object') {
        return {
          allowed: false,
          currentUsage: 0,
          limit: 0,
          message: "AI features are not included in your current plan."
        };
      }

      const features = plan.features as { aiQueries?: number | boolean; bookPublishing?: number | boolean; analyticsAccess?: boolean };
      if (!features.aiQueries) {
        return {
          allowed: false,
          currentUsage: 0,
          limit: 0,
          message: "AI features are not included in your current plan."
        };
      }

      // Check if plan allows unlimited AI queries
      if (typeof features.aiQueries === 'number' && features.aiQueries === -1) {
        return {
          allowed: true,
          currentUsage: 0,
          limit: -1
        };
      }

      // Get current month's usage
      const usage = await storage.getUsageTracking(userId, 'monthly');
      const currentUsage = usage?.aiQueriesUsed || 0;
      const monthlyLimit = typeof features.aiQueries === 'number' ? features.aiQueries : 0;

      const allowed = (currentUsage + queriesRequested) <= monthlyLimit;
      
      return {
        allowed,
        currentUsage,
        limit: monthlyLimit,
        message: allowed ? undefined : `You've reached your monthly AI query limit of ${monthlyLimit}. Upgrade your plan for more AI assistance.`
      };

    } catch (error) {
      console.error('Error checking AI query limit:', error);
      return {
        allowed: false,
        currentUsage: 0,
        limit: 0,
        message: "Error checking AI usage limits. Please try again."
      };
    }
  }

  /**
   * Check storage limits (for file uploads)
   */
  static async checkStorageLimit(userId: string, additionalStorageMB: number): Promise<UsageCheck> {
    try {
      // Check if user is Platform Owner - they have unlimited access
      const user = await storage.getUserById(userId);
      if (user && (user.platformRole === 'platform_owner' || user.subscriptionTier === 'platform_owner')) {
        return {
          allowed: true,
          currentUsage: 0,
          limit: -1
        };
      }

      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return {
          allowed: false,
          currentUsage: 0,
          limit: 0,
          message: "No active subscription found."
        };
      }

      const plan = await storage.getSubscriptionPlan(subscription.planId);
      if (!plan) {
        return {
          allowed: false,
          currentUsage: 0,
          limit: 0,
          message: "Invalid subscription plan."
        };
      }

      // Define storage limits by plan type (in MB)
      const storageLimits = {
        'Basic Author': 500, // 500MB
        'Professional Author': 2000, // 2GB
        'Enterprise Author': -1, // Unlimited
        'Free Reader': 50, // 50MB
        'Premium Reader': 200 // 200MB
      };

      const storageLimit = storageLimits[plan.name as keyof typeof storageLimits] || 100;

      // Unlimited storage
      if (storageLimit === -1) {
        return {
          allowed: true,
          currentUsage: 0,
          limit: -1
        };
      }

      const usage = await storage.getUsageTracking(userId, 'monthly');
      const currentUsage = usage?.storageUsed || 0;

      const allowed = (currentUsage + additionalStorageMB) <= storageLimit;
      
      return {
        allowed,
        currentUsage,
        limit: storageLimit,
        message: allowed ? undefined : `Adding ${additionalStorageMB}MB would exceed your storage limit of ${storageLimit}MB. Current usage: ${currentUsage}MB.`
      };

    } catch (error) {
      console.error('Error checking storage limit:', error);
      return {
        allowed: false,
        currentUsage: 0,
        limit: 0,
        message: "Error checking storage limits. Please try again."
      };
    }
  }

  /**
   * Record usage after successful operation
   */
  static async recordBookPublication(userId: string): Promise<void> {
    try {
      const usage = await storage.getUsageTracking(userId, 'monthly');
      const currentBooks = usage?.booksPublished || 0;
      
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      await storage.updateUsageTracking({
        userId,
        subscriptionId: usage?.subscriptionId || 1,
        period: 'monthly',
        periodStart,
        periodEnd,
        booksPublished: currentBooks + 1,
        aiQueriesUsed: usage?.aiQueriesUsed || 0,
        storageUsed: usage?.storageUsed || 0,
        readerEngagements: usage?.readerEngagements || 0
      });
    } catch (error) {
      console.error('Error recording book publication usage:', error);
    }
  }

  /**
   * Record AI query usage
   */
  static async recordAIQuery(userId: string, queriesUsed: number = 1): Promise<void> {
    try {
      // Get user's subscription to include subscription ID
      const subscription = await storage.getUserSubscription(userId);
      if (!subscription) {
        console.error('No subscription found for user when recording AI usage:', userId);
        return;
      }

      const usage = await storage.getUsageTracking(userId, 'monthly');
      const currentQueries = usage?.aiQueriesUsed || 0;
      
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

      await storage.updateUsageTracking({
        userId,
        subscriptionId: subscription.id,
        period: 'monthly',
        periodStart,
        periodEnd,
        booksPublished: usage?.booksPublished || 0,
        aiQueriesUsed: currentQueries + queriesUsed,
        storageUsed: usage?.storageUsed || 0,
        readerEngagements: usage?.readerEngagements || 0
      });
    } catch (error) {
      console.error('Error recording AI query usage:', error);
    }
  }

  /**
   * Record storage usage
   */
  static async recordStorageUsage(userId: string, additionalStorageMB: number): Promise<void> {
    try {
      // Get user's subscription to include subscription ID
      const subscription = await storage.getUserSubscription(userId);
      if (!subscription) {
        console.error('No subscription found for user when recording storage usage:', userId);
        return;
      }

      const usage = await storage.getUsageTracking(userId, 'monthly');
      const currentStorage = usage?.storageUsed || 0;
      
      const now = new Date();
      const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      await storage.updateUsageTracking({
        userId,
        subscriptionId: subscription.id,
        period: 'monthly',
        periodStart,
        periodEnd,
        booksPublished: usage?.booksPublished || 0,
        aiQueriesUsed: usage?.aiQueriesUsed || 0,
        storageUsed: currentStorage + additionalStorageMB,
        readerEngagements: usage?.readerEngagements || 0
      });
    } catch (error) {
      console.error('Error recording storage usage:', error);
    }
  }

  /**
   * Get detailed usage summary for user dashboard
   */
  static async getUserUsageSummary(userId: string): Promise<{
    bookPublishing: UsageCheck;
    aiQueries: UsageCheck;
    storage: UsageCheck;
    planName: string;
    subscriptionStatus: string;
  } | null> {
    try {
      const subscription = await storage.getUserSubscription(userId);
      
      if (!subscription) {
        return null;
      }

      const plan = await storage.getSubscriptionPlan(subscription.planId);
      if (!plan) {
        return null;
      }

      const [bookCheck, aiCheck, storageCheck] = await Promise.all([
        this.checkBookPublishingLimit(userId),
        this.checkAIQueryLimit(userId, 0),
        this.checkStorageLimit(userId, 0)
      ]);

      return {
        bookPublishing: bookCheck,
        aiQueries: aiCheck,
        storage: storageCheck,
        planName: plan.name,
        subscriptionStatus: subscription.status || 'unknown'
      };

    } catch (error) {
      console.error('Error getting usage summary:', error);
      return null;
    }
  }
}