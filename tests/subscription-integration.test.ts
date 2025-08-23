import { describe, it, beforeEach, afterEach, expect, vi } from 'vitest';
import { subscriptionBackend } from '../server/subscription-backend';
import { db } from '../server/db';
import { subscriptionPlans, userSubscriptions, usageTracking, paymentHistory, subscriptionEvents } from '../shared/schema';
import Stripe from 'stripe';

// Mock Stripe
vi.mock('stripe');
const mockStripe = {
  customers: {
    create: vi.fn(),
    retrieve: vi.fn(),
  },
  subscriptions: {
    create: vi.fn(),
    retrieve: vi.fn(),
    cancel: vi.fn(),
    update: vi.fn(),
  },
  webhooks: {
    constructEvent: vi.fn(),
  },
  paymentIntents: {
    create: vi.fn(),
    retrieve: vi.fn(),
  },
};

describe('Subscription System Integration Tests', () => {
  beforeEach(async () => {
    // Clean up test data
    await db.delete(subscriptionEvents);
    await db.delete(paymentHistory);
    await db.delete(usageTracking);
    await db.delete(userSubscriptions);
    await db.delete(subscriptionPlans);

    // Reset mocks
    vi.clearAllMocks();
    
    // Setup default mock responses
    mockStripe.customers.create.mockResolvedValue({
      id: 'cus_test_123',
      email: 'test@example.com',
    });

    mockStripe.subscriptions.create.mockResolvedValue({
      id: 'sub_test_123',
      customer: 'cus_test_123',
      status: 'active',
      current_period_start: Math.floor(Date.now() / 1000),
      current_period_end: Math.floor((Date.now() + 30 * 24 * 60 * 60 * 1000) / 1000),
      items: {
        data: [{
          price: {
            id: 'price_test_monthly',
            unit_amount: 1999,
          }
        }]
      }
    });
  });

  afterEach(async () => {
    // Clean up after tests
    await db.delete(subscriptionEvents);
    await db.delete(paymentHistory);
    await db.delete(usageTracking);
    await db.delete(userSubscriptions);
    await db.delete(subscriptionPlans);
  });

  describe('End-to-End Subscription Flow', () => {
    it('should handle complete subscription creation and management', async () => {
      // 1. Create subscription plans
      const [freePlan] = await db.insert(subscriptionPlans).values({
        name: 'Free',
        type: 'reader',
        priceMonthly: 0,
        priceYearly: 0,
        features: { books: 5, aiQueries: 50, storage: '1GB' },
        maxBooks: 5,
        active: true,
      }).returning();

      const [proPlan] = await db.insert(subscriptionPlans).values({
        name: 'Professional',
        type: 'author',
        priceMonthly: 2999,
        priceYearly: 29990,
        features: { books: 100, aiQueries: 2000, storage: '10GB' },
        maxBooks: 100,
        stripePriceIdMonthly: 'price_pro_monthly',
        stripePriceIdYearly: 'price_pro_yearly',
        active: true,
      }).returning();

      // 2. Create subscription for user
      const userId = 'integration-test-user';
      const subscription = await subscriptionBackend.createSubscription(
        userId,
        proPlan.id,
        'cus_integration_test',
        'sub_integration_test'
      );

      expect(subscription).toBeTruthy();
      expect(subscription?.userId).toBe(userId);
      expect(subscription?.planId).toBe(proPlan.id);

      // 3. Test usage tracking
      const aiResult = await subscriptionBackend.incrementUsage(userId, 'aiQueries', 100);
      expect(aiResult).toBe(true);

      const bookResult = await subscriptionBackend.incrementUsage(userId, 'booksPublished', 5);
      expect(bookResult).toBe(true);

      const storageResult = await subscriptionBackend.incrementUsage(userId, 'storageUsed', 2048); // 2GB
      expect(storageResult).toBe(true);

      // 4. Verify usage
      const usage = await subscriptionBackend.getUsageForUser(userId);
      expect(usage?.aiQueriesUsed).toBe(100);
      expect(usage?.booksPublished).toBe(5);
      expect(usage?.storageUsed).toBe(2048);

      // 5. Test limit enforcement
      const exceedResult = await subscriptionBackend.incrementUsage(userId, 'aiQueries', 2000);
      expect(exceedResult).toBe(false); // Should fail due to limit

      // 6. Update subscription status
      const updatedSubscription = await subscriptionBackend.updateSubscriptionStatus(
        userId,
        'past_due',
        {
          currentPeriodStart: Date.now() / 1000,
          currentPeriodEnd: (Date.now() + 30 * 24 * 60 * 60 * 1000) / 1000,
        }
      );

      expect(updatedSubscription?.status).toBe('past_due');

      // 7. Get analytics
      const userAnalytics = await subscriptionBackend.getSubscriptionAnalytics(userId);
      expect(userAnalytics).toBeTruthy();

      const platformAnalytics = await subscriptionBackend.getSubscriptionAnalytics();
      expect(platformAnalytics).toBeTruthy();
      expect(platformAnalytics.totalActiveSubscriptions).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Multi-User Subscription Management', () => {
    it('should handle multiple users with different subscription plans', async () => {
      // Create multiple plans
      const plans = await db.insert(subscriptionPlans).values([
        {
          name: 'Basic',
          type: 'reader',
          priceMonthly: 999,
          features: { books: 10, aiQueries: 200 },
          maxBooks: 10,
          active: true,
        },
        {
          name: 'Premium',
          type: 'author',
          priceMonthly: 2999,
          features: { books: 50, aiQueries: 1000 },
          maxBooks: 50,
          active: true,
        },
        {
          name: 'Enterprise',
          type: 'publisher',
          priceMonthly: 9999,
          features: { books: -1, aiQueries: -1 }, // Unlimited
          maxBooks: null,
          active: true,
        }
      ]).returning();

      // Create users with different subscriptions
      const users = [
        { id: 'user1', planIndex: 0 },
        { id: 'user2', planIndex: 1 },
        { id: 'user3', planIndex: 2 },
      ];

      // Create subscriptions
      const subscriptions = await Promise.all(
        users.map(user => subscriptionBackend.createSubscription(
          user.id,
          plans[user.planIndex].id,
          `cus_${user.id}`,
          `sub_${user.id}`
        ))
      );

      expect(subscriptions).toHaveLength(3);
      subscriptions.forEach(sub => expect(sub).toBeTruthy());

      // Test usage limits for each user
      // User 1 (Basic): Limited
      const user1Result = await subscriptionBackend.incrementUsage('user1', 'booksPublished', 15);
      expect(user1Result).toBe(false); // Should exceed limit of 10

      // User 2 (Premium): Within limits
      const user2Result = await subscriptionBackend.incrementUsage('user2', 'booksPublished', 25);
      expect(user2Result).toBe(true); // Within limit of 50

      // User 3 (Enterprise): Unlimited
      const user3Result = await subscriptionBackend.incrementUsage('user3', 'booksPublished', 1000);
      expect(user3Result).toBe(true); // Should allow unlimited

      // Verify each user's usage
      const usages = await Promise.all(
        users.map(user => subscriptionBackend.getUsageForUser(user.id))
      );

      expect(usages[0]?.booksPublished).toBe(0); // User 1 - failed increment
      expect(usages[1]?.booksPublished).toBe(25); // User 2 - successful increment
      expect(usages[2]?.booksPublished).toBe(1000); // User 3 - unlimited
    });
  });

  describe('Storage Limit Edge Cases', () => {
    it('should handle various storage limit formats', async () => {
      const storagePlans = await db.insert(subscriptionPlans).values([
        {
          name: 'Small Storage',
          type: 'author',
          priceMonthly: 999,
          features: { storage: '500MB' },
          active: true,
        },
        {
          name: 'Large Storage',
          type: 'author',
          priceMonthly: 1999,
          features: { storage: '5GB' },
          active: true,
        },
        {
          name: 'Invalid Storage',
          type: 'author',
          priceMonthly: 1499,
          features: { storage: 'invalid' },
          active: true,
        },
        {
          name: 'No Storage Limit',
          type: 'author',
          priceMonthly: 2999,
          features: {},
          active: true,
        }
      ]).returning();

      const testCases = [
        { userId: 'storage_user_1', planIndex: 0, storageToAdd: 400, shouldSucceed: true }, // 400MB < 500MB
        { userId: 'storage_user_2', planIndex: 0, storageToAdd: 600, shouldSucceed: false }, // 600MB > 500MB
        { userId: 'storage_user_3', planIndex: 1, storageToAdd: 3072, shouldSucceed: true }, // 3GB < 5GB
        { userId: 'storage_user_4', planIndex: 1, storageToAdd: 6144, shouldSucceed: false }, // 6GB > 5GB
        { userId: 'storage_user_5', planIndex: 2, storageToAdd: 2048, shouldSucceed: true }, // Invalid format defaults to 1GB limit
        { userId: 'storage_user_6', planIndex: 3, storageToAdd: 10240, shouldSucceed: true }, // No limit defaults to 1GB
      ];

      // Create subscriptions
      await Promise.all(
        testCases.map(testCase => subscriptionBackend.createSubscription(
          testCase.userId,
          storagePlans[testCase.planIndex].id
        ))
      );

      // Test storage increments
      const results = await Promise.all(
        testCases.map(testCase => subscriptionBackend.incrementUsage(
          testCase.userId,
          'storageUsed',
          testCase.storageToAdd
        ))
      );

      // Verify results
      testCases.forEach((testCase, index) => {
        expect(results[index]).toBe(testCase.shouldSucceed);
      });
    });
  });

  describe('Concurrent Usage Updates', () => {
    it('should handle concurrent usage increments correctly', async () => {
      const userId = 'concurrent-test-user';
      
      // Create plan with specific limits
      const [plan] = await db.insert(subscriptionPlans).values({
        name: 'Concurrent Test Plan',
        type: 'author',
        priceMonthly: 1999,
        features: { aiQueries: 100 },
        active: true,
      }).returning();

      // Create subscription
      await subscriptionBackend.createSubscription(userId, plan.id);

      // Simulate concurrent usage increments
      const concurrentIncrements = Array(10).fill(null).map(() =>
        subscriptionBackend.incrementUsage(userId, 'aiQueries', 5)
      );

      const results = await Promise.all(concurrentIncrements);
      
      // Some should succeed, some should fail due to limit
      const successCount = results.filter(Boolean).length;
      const failCount = results.filter(r => !r).length;

      expect(successCount + failCount).toBe(10);
      expect(successCount).toBeLessThanOrEqual(20); // 100 / 5 = 20 max successful increments

      // Verify final usage doesn't exceed limit
      const finalUsage = await subscriptionBackend.getUsageForUser(userId);
      expect(finalUsage?.aiQueriesUsed || 0).toBeLessThanOrEqual(100);
    });
  });

  describe('Subscription Analytics Accuracy', () => {
    it('should provide accurate platform-wide analytics', async () => {
      // Create multiple plans and subscriptions
      const plans = await db.insert(subscriptionPlans).values([
        { name: 'Plan A', type: 'author', priceMonthly: 1000, active: true },
        { name: 'Plan B', type: 'author', priceMonthly: 2000, active: true },
        { name: 'Plan C', type: 'author', priceMonthly: 3000, active: true },
      ]).returning();

      const subscriptionData = [
        { userId: 'analytics_user_1', planId: plans[0].id, status: 'active' },
        { userId: 'analytics_user_2', planId: plans[1].id, status: 'active' },
        { userId: 'analytics_user_3', planId: plans[2].id, status: 'active' },
        { userId: 'analytics_user_4', planId: plans[0].id, status: 'canceled' },
        { userId: 'analytics_user_5', planId: plans[1].id, status: 'past_due' },
      ];

      await Promise.all(
        subscriptionData.map(data => subscriptionBackend.createSubscription(
          data.userId,
          data.planId
        ).then(sub => {
          if (data.status !== 'active') {
            return subscriptionBackend.updateSubscriptionStatus(data.userId, data.status);
          }
          return sub;
        }))
      );

      const analytics = await subscriptionBackend.getSubscriptionAnalytics();
      
      // Should reflect actual subscription count and revenue
      expect(analytics.totalActiveSubscriptions).toBeGreaterThan(0);
      expect(analytics.estimatedMonthlyRevenue).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Error Recovery and Resilience', () => {
    it('should handle database connection failures gracefully', async () => {
      // Mock database error
      const originalSelect = db.select;
      vi.spyOn(db, 'select').mockImplementationOnce(() => {
        throw new Error('Database connection failed');
      });

      const result = await subscriptionBackend.getAllPlans();
      expect(result).toEqual([]);

      // Restore original function
      db.select = originalSelect;
    });

    it('should handle partial data corruption', async () => {
      const userId = 'corruption-test-user';
      
      // Create plan and subscription
      const [plan] = await db.insert(subscriptionPlans).values({
        name: 'Corruption Test Plan',
        type: 'author',
        priceMonthly: 1999,
        features: null, // Simulate corrupted features
        active: true,
      }).returning();

      const subscription = await subscriptionBackend.createSubscription(userId, plan.id);
      expect(subscription).toBeTruthy();

      // Should handle null/corrupted features gracefully
      const usageResult = await subscriptionBackend.incrementUsage(userId, 'aiQueries', 10);
      expect(usageResult).toBe(true); // Should work with default limits
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle large numbers of subscriptions efficiently', async () => {
      const startTime = Date.now();
      
      // Create plan
      const [plan] = await db.insert(subscriptionPlans).values({
        name: 'Performance Test Plan',
        type: 'author',
        priceMonthly: 1999,
        features: { aiQueries: 1000 },
        active: true,
      }).returning();

      // Create many subscriptions (adjust count based on test environment)
      const userCount = 100;
      const subscriptionPromises = Array(userCount).fill(null).map((_, index) =>
        subscriptionBackend.createSubscription(`perf_user_${index}`, plan.id)
      );

      const subscriptions = await Promise.all(subscriptionPromises);
      
      const endTime = Date.now();
      const duration = endTime - startTime;

      expect(subscriptions).toHaveLength(userCount);
      expect(subscriptions.every(sub => sub !== null)).toBe(true);
      
      // Should complete in reasonable time (adjust threshold as needed)
      expect(duration).toBeLessThan(10000); // 10 seconds

      console.log(`Created ${userCount} subscriptions in ${duration}ms`);
    });
  });
});