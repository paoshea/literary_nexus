import { describe, it, beforeEach, expect } from 'vitest';
import { subscriptionBackend } from '../server/subscription-backend';
import { db } from '../server/db';
import { subscriptionPlans, userSubscriptions, usageTracking, users } from '../shared/schema';

// Mock environment variables for testing
process.env.STRIPE_SECRET_KEY = 'sk_test_12345';

describe('Subscription System Tests', () => {
  beforeEach(async () => {
    // Clean up test data
    await db.delete(usageTracking);
    await db.delete(userSubscriptions);
    await db.delete(subscriptionPlans);
  });

  describe('Subscription Plans Management', () => {
    it('should retrieve all active subscription plans', async () => {
      // Create test plans
      const testPlans = [
        {
          name: 'Free',
          type: 'reader',
          priceMonthly: 0,
          priceYearly: 0,
          features: { books: 5, aiQueries: 50 },
          active: true,
        },
        {
          name: 'Author Pro',
          type: 'author',
          priceMonthly: 1999, // $19.99
          priceYearly: 19900, // $199.00
          features: { books: 50, aiQueries: 1000 },
          active: true,
        },
      ];

      await db.insert(subscriptionPlans).values(testPlans);

      const plans = await subscriptionBackend.getAllPlans();
      expect(plans).toHaveLength(2);
      expect(plans[0].name).toBe('Free');
      expect(plans[1].name).toBe('Author Pro');
    });

    it('should retrieve specific plan by ID', async () => {
      const [insertedPlan] = await db.insert(subscriptionPlans).values({
        name: 'Test Plan',
        type: 'author',
        priceMonthly: 999,
        features: { books: 10 },
        active: true,
      }).returning();

      const plan = await subscriptionBackend.getPlanById(insertedPlan.id);
      expect(plan).toBeTruthy();
      expect(plan?.name).toBe('Test Plan');
      expect(plan?.priceMonthly).toBe(999);
    });
  });

  describe('User Subscription Management', () => {
    let testUserId: string;
    let testPlanId: number;

    beforeEach(async () => {
      testUserId = 'test-user-123';
      
      // Create test plan
      const [plan] = await db.insert(subscriptionPlans).values({
        name: 'Test Plan',
        type: 'author',
        priceMonthly: 1999,
        features: { books: 20, aiQueries: 500 },
        active: true,
      }).returning();
      
      testPlanId = plan.id;
    });

    it('should create user subscription', async () => {
      const subscription = await subscriptionBackend.createSubscription(
        testUserId,
        testPlanId,
        'cus_test123',
        'sub_test123'
      );

      expect(subscription).toBeTruthy();
      expect(subscription?.userId).toBe(testUserId);
      expect(subscription?.planId).toBe(testPlanId);
      expect(subscription?.status).toBe('active');
      expect(subscription?.stripeCustomerId).toBe('cus_test123');
      expect(subscription?.stripeSubscriptionId).toBe('sub_test123');
    });

    it('should retrieve user subscription', async () => {
      // Create subscription first
      await subscriptionBackend.createSubscription(
        testUserId,
        testPlanId,
        'cus_test123',
        'sub_test123'
      );

      const subscription = await subscriptionBackend.getUserSubscription(testUserId);
      expect(subscription).toBeTruthy();
      expect(subscription?.userId).toBe(testUserId);
      expect(subscription?.planId).toBe(testPlanId);
    });

    it('should update subscription status', async () => {
      // Create subscription first
      await subscriptionBackend.createSubscription(
        testUserId,
        testPlanId,
        'cus_test123',
        'sub_test123'
      );

      const updatedSubscription = await subscriptionBackend.updateSubscriptionStatus(
        testUserId,
        'canceled'
      );

      expect(updatedSubscription).toBeTruthy();
      expect(updatedSubscription?.status).toBe('canceled');
    });
  });

  describe('Usage Tracking', () => {
    let testUserId: string;
    let testPlanId: number;

    beforeEach(async () => {
      testUserId = 'test-user-usage';
      
      // Create test plan with limits
      const [plan] = await db.insert(subscriptionPlans).values({
        name: 'Limited Plan',
        type: 'author',
        priceMonthly: 999,
        features: { aiQueries: 100, books: 5, storage: '1GB' },
        maxBooks: 5,
        active: true,
      }).returning();
      
      testPlanId = plan.id;

      // Create subscription
      await subscriptionBackend.createSubscription(testUserId, testPlanId);
    });

    it('should increment usage within limits', async () => {
      const result = await subscriptionBackend.incrementUsage(testUserId, 'aiQueries', 10);
      expect(result).toBe(true);

      const usage = await subscriptionBackend.getUsageForUser(testUserId);
      expect(usage?.aiQueriesUsed).toBe(10);
    });

    it('should prevent usage when limit exceeded', async () => {
      // First, increment to near the limit
      await subscriptionBackend.incrementUsage(testUserId, 'aiQueries', 95);

      // Try to exceed the limit (100 total, already used 95, trying to add 10 more)
      const result = await subscriptionBackend.incrementUsage(testUserId, 'aiQueries', 10);
      expect(result).toBe(false);

      const usage = await subscriptionBackend.getUsageForUser(testUserId);
      expect(usage?.aiQueriesUsed).toBe(95); // Should remain at 95
    });

    it('should handle multiple resource types', async () => {
      await subscriptionBackend.incrementUsage(testUserId, 'aiQueries', 50);
      await subscriptionBackend.incrementUsage(testUserId, 'booksPublished', 2);
      await subscriptionBackend.incrementUsage(testUserId, 'storageUsed', 512); // 512MB

      const usage = await subscriptionBackend.getUsageForUser(testUserId);
      expect(usage?.aiQueriesUsed).toBe(50);
      expect(usage?.booksPublished).toBe(2);
      expect(usage?.storageUsed).toBe(512);
    });

    it('should create usage record if none exists', async () => {
      // Verify no usage record exists initially
      let usage = await subscriptionBackend.getUsageForUser(testUserId);
      expect(usage).toBeNull();

      // Increment usage
      const result = await subscriptionBackend.incrementUsage(testUserId, 'aiQueries', 5);
      expect(result).toBe(true);

      // Verify usage record was created
      usage = await subscriptionBackend.getUsageForUser(testUserId);
      expect(usage).toBeTruthy();
      expect(usage?.aiQueriesUsed).toBe(5);
    });
  });

  describe('Plan Limits Parsing', () => {
    it('should parse storage limits correctly', async () => {
      const planWithGB = await db.insert(subscriptionPlans).values({
        name: 'GB Plan',
        type: 'author',
        priceMonthly: 999,
        features: { storage: '5GB', aiQueries: 1000 },
        active: true,
      }).returning();

      const planWithMB = await db.insert(subscriptionPlans).values({
        name: 'MB Plan',
        type: 'author',
        priceMonthly: 499,
        features: { storage: '500MB', aiQueries: 500 },
        active: true,
      }).returning();

      // Test the private method indirectly through usage increment
      const testUserId1 = 'user-gb-test';
      const testUserId2 = 'user-mb-test';
      
      await subscriptionBackend.createSubscription(testUserId1, planWithGB[0].id);
      await subscriptionBackend.createSubscription(testUserId2, planWithMB[0].id);

      // For GB plan: should allow up to 5GB (5120MB)
      const gbResult = await subscriptionBackend.incrementUsage(testUserId1, 'storageUsed', 3000);
      expect(gbResult).toBe(true);

      // For MB plan: should allow up to 500MB
      const mbResult = await subscriptionBackend.incrementUsage(testUserId2, 'storageUsed', 400);
      expect(mbResult).toBe(true);

      // Should fail if exceeding limits
      const gbExceed = await subscriptionBackend.incrementUsage(testUserId1, 'storageUsed', 3000);
      expect(gbExceed).toBe(false);

      const mbExceed = await subscriptionBackend.incrementUsage(testUserId2, 'storageUsed', 200);
      expect(mbExceed).toBe(false);
    });
  });

  describe('Analytics and Reporting', () => {
    let testUserId: string;

    beforeEach(async () => {
      testUserId = 'analytics-test-user';
    });

    it('should return subscription analytics for specific user', async () => {
      // Create plan and subscription
      const [plan] = await db.insert(subscriptionPlans).values({
        name: 'Analytics Test Plan',
        type: 'author',
        priceMonthly: 1999,
        features: { books: 20 },
        active: true,
      }).returning();

      await subscriptionBackend.createSubscription(testUserId, plan.id);

      const analytics = await subscriptionBackend.getSubscriptionAnalytics(testUserId);
      expect(analytics).toBeTruthy();
      expect(analytics.userId).toBe(testUserId);
      expect(analytics.planId).toBe(plan.id);
    });

    it('should return platform-wide analytics when no user specified', async () => {
      const analytics = await subscriptionBackend.getSubscriptionAnalytics();
      expect(analytics).toBeTruthy();
      expect(analytics).toHaveProperty('totalActiveSubscriptions');
      expect(analytics).toHaveProperty('estimatedMonthlyRevenue');
    });
  });

  describe('Error Handling', () => {
    it('should handle non-existent user gracefully', async () => {
      const subscription = await subscriptionBackend.getUserSubscription('non-existent-user');
      expect(subscription).toBeNull();
    });

    it('should handle non-existent plan gracefully', async () => {
      const plan = await subscriptionBackend.getPlanById(99999);
      expect(plan).toBeNull();
    });

    it('should handle invalid resource types gracefully', async () => {
      const testUserId = 'error-test-user';
      
      // Create plan and subscription
      const [plan] = await db.insert(subscriptionPlans).values({
        name: 'Error Test Plan',
        type: 'author',
        priceMonthly: 999,
        features: { books: 10 },
        active: true,
      }).returning();

      await subscriptionBackend.createSubscription(testUserId, plan.id);

      const result = await subscriptionBackend.incrementUsage(testUserId, 'invalidResourceType', 1);
      expect(result).toBe(false);
    });

    it('should handle subscription creation for non-existent plan', async () => {
      const subscription = await subscriptionBackend.createSubscription(
        'test-user',
        99999, // Non-existent plan ID
        'cus_test',
        'sub_test'
      );
      
      // Should still create subscription record even if plan doesn't exist
      // The plan validation would happen at a higher level
      expect(subscription).toBeTruthy();
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete subscription lifecycle', async () => {
      const testUserId = 'lifecycle-test-user';
      
      // 1. Create plan
      const [plan] = await db.insert(subscriptionPlans).values({
        name: 'Lifecycle Test Plan',
        type: 'author',
        priceMonthly: 1999,
        priceYearly: 19900,
        features: { books: 25, aiQueries: 750, storage: '2GB' },
        maxBooks: 25,
        active: true,
      }).returning();

      // 2. Create subscription
      const subscription = await subscriptionBackend.createSubscription(
        testUserId,
        plan.id,
        'cus_lifecycle_test',
        'sub_lifecycle_test'
      );
      expect(subscription).toBeTruthy();

      // 3. Use some resources
      await subscriptionBackend.incrementUsage(testUserId, 'aiQueries', 100);
      await subscriptionBackend.incrementUsage(testUserId, 'booksPublished', 3);
      await subscriptionBackend.incrementUsage(testUserId, 'storageUsed', 1024); // 1GB

      // 4. Verify usage
      const usage = await subscriptionBackend.getUsageForUser(testUserId);
      expect(usage?.aiQueriesUsed).toBe(100);
      expect(usage?.booksPublished).toBe(3);
      expect(usage?.storageUsed).toBe(1024);

      // 5. Try to exceed limits
      const exceedResult = await subscriptionBackend.incrementUsage(testUserId, 'aiQueries', 700);
      expect(exceedResult).toBe(false);

      // 6. Update subscription status
      const canceledSubscription = await subscriptionBackend.updateSubscriptionStatus(
        testUserId,
        'canceled'
      );
      expect(canceledSubscription?.status).toBe('canceled');

      // 7. Verify final state
      const finalSubscription = await subscriptionBackend.getUserSubscription(testUserId);
      expect(finalSubscription?.status).toBe('canceled');
    });
  });
});

// Test utilities
export const createTestUser = async (userId: string) => {
  await db.insert(users).values({
    id: userId,
    email: `${userId}@test.com`,
    subscriptionTier: 'free',
  });
};

export const createTestPlan = async (overrides = {}) => {
  const defaultPlan = {
    name: 'Test Plan',
    type: 'author',
    priceMonthly: 999,
    features: { books: 10, aiQueries: 200 },
    maxBooks: 10,
    active: true,
    ...overrides,
  };

  const [plan] = await db.insert(subscriptionPlans).values(defaultPlan).returning();
  return plan;
};

export const cleanupTestData = async () => {
  await db.delete(usageTracking);
  await db.delete(userSubscriptions);
  await db.delete(subscriptionPlans);
  // Note: We don't delete users as they might be needed for other tests
};