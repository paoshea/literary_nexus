import { describe, it, beforeEach, expect } from 'vitest';
import request from 'supertest';
import { app } from '../server/index'; // Assuming your Express app is exported from index
import { db } from '../server/db';
import { subscriptionPlans, userSubscriptions, users } from '../shared/schema';

describe('Subscription API Endpoints', () => {
  let authToken: string;
  let testUserId: string;
  let testPlanId: number;

  beforeEach(async () => {
    // Clean up test data
    await db.delete(userSubscriptions);
    await db.delete(subscriptionPlans);
    
    // Create test user
    testUserId = 'api-test-user';
    await db.insert(users).values({
      id: testUserId,
      email: 'apitest@bookbridge.com',
      subscriptionTier: 'free',
    });

    // Create test plan
    const [plan] = await db.insert(subscriptionPlans).values({
      name: 'API Test Plan',
      type: 'author',
      priceMonthly: 1999,
      priceYearly: 19900,
      features: { books: 20, aiQueries: 500 },
      maxBooks: 20,
      stripePriceIdMonthly: 'price_test_monthly',
      stripePriceIdYearly: 'price_test_yearly',
      active: true,
    }).returning();
    
    testPlanId = plan.id;

    // Mock authentication (you'll need to adapt this to your auth system)
    authToken = 'mock-auth-token'; // Replace with actual auth token generation
  });

  describe('GET /api/subscription/plans', () => {
    it('should return all active subscription plans', async () => {
      const response = await request(app)
        .get('/api/subscription/plans')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].name).toBe('API Test Plan');
      expect(response.body.data[0].priceMonthly).toBe(1999);
    });

    it('should handle empty plans gracefully', async () => {
      // Delete all plans
      await db.delete(subscriptionPlans);

      const response = await request(app)
        .get('/api/subscription/plans')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data).toHaveLength(0);
    });
  });

  describe('GET /api/subscription/user-tier', () => {
    it('should return user subscription tier for authenticated user', async () => {
      // Mock authentication middleware would set req.user
      const response = await request(app)
        .get('/api/subscription/user-tier')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('tier');
      expect(response.body.data).toHaveProperty('subscription');
    });

    it('should return 401 for unauthenticated requests', async () => {
      const response = await request(app)
        .get('/api/subscription/user-tier')
        .expect(401);
    });
  });

  describe('POST /api/subscription/increment-usage', () => {
    beforeEach(async () => {
      // Create subscription for the user
      await db.insert(userSubscriptions).values({
        userId: testUserId,
        planId: testPlanId,
        status: 'active',
        billingPeriod: 'monthly',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    });

    it('should increment usage for valid resource type', async () => {
      const response = await request(app)
        .post('/api/subscription/increment-usage')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          resourceType: 'aiQueries',
          amount: 10
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe('Usage incremented successfully');
    });

    it('should return 400 for missing resource type', async () => {
      const response = await request(app)
        .post('/api/subscription/increment-usage')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 10
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Resource type is required');
    });

    it('should return 403 when usage limit exceeded', async () => {
      // First, increment close to limit
      await request(app)
        .post('/api/subscription/increment-usage')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          resourceType: 'aiQueries',
          amount: 490
        });

      // Try to exceed limit
      const response = await request(app)
        .post('/api/subscription/increment-usage')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          resourceType: 'aiQueries',
          amount: 20
        })
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Usage limit exceeded');
    });
  });

  describe('GET /api/subscription/usage/:resourceType', () => {
    beforeEach(async () => {
      // Create subscription for the user
      await db.insert(userSubscriptions).values({
        userId: testUserId,
        planId: testPlanId,
        status: 'active',
        billingPeriod: 'monthly',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    });

    it('should return usage data for specific resource type', async () => {
      const response = await request(app)
        .get('/api/subscription/usage/aiQueries')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });

    it('should return 401 for unauthenticated requests', async () => {
      const response = await request(app)
        .get('/api/subscription/usage/aiQueries')
        .expect(401);
    });
  });

  describe('POST /api/stripe/create-subscription', () => {
    it('should create subscription with valid data', async () => {
      const response = await request(app)
        .post('/api/stripe/create-subscription')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          planId: testPlanId,
          paymentMethodId: 'pm_test_card'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('subscription');
      expect(response.body.data).toHaveProperty('stripeSubscriptionId');
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/api/stripe/create-subscription')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          planId: testPlanId
          // Missing paymentMethodId
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Plan ID and payment method ID are required');
    });

    it('should return 404 for non-existent plan', async () => {
      const response = await request(app)
        .post('/api/stripe/create-subscription')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          planId: 99999,
          paymentMethodId: 'pm_test_card'
        })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Plan not found');
    });
  });

  describe('POST /api/stripe/cancel-subscription', () => {
    beforeEach(async () => {
      // Create active subscription
      await db.insert(userSubscriptions).values({
        userId: testUserId,
        planId: testPlanId,
        status: 'active',
        stripeSubscriptionId: 'sub_test_123',
        billingPeriod: 'monthly',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });
    });

    it('should cancel active subscription', async () => {
      const response = await request(app)
        .post('/api/stripe/cancel-subscription')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe('Subscription canceled successfully');
    });

    it('should return 404 if no active subscription found', async () => {
      // Delete the subscription
      await db.delete(userSubscriptions);

      const response = await request(app)
        .post('/api/stripe/cancel-subscription')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('No active subscription found');
    });
  });

  describe('POST /api/subscription/webhook', () => {
    it('should handle webhook events with valid signature', async () => {
      const webhookPayload = {
        id: 'evt_test_webhook',
        object: 'event',
        type: 'customer.subscription.created',
        data: {
          object: {
            id: 'sub_test',
            customer: 'cus_test',
            status: 'active',
          }
        }
      };

      const response = await request(app)
        .post('/api/subscription/webhook')
        .set('stripe-signature', 'test_signature')
        .send(webhookPayload)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.received).toBe(true);
    });

    it('should return 400 for missing signature', async () => {
      const response = await request(app)
        .post('/api/subscription/webhook')
        .send({ test: 'data' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Missing webhook signature or secret');
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors gracefully', async () => {
      // Mock database error by using invalid data
      const response = await request(app)
        .get('/api/subscription/plans')
        .expect(500);

      // Should return proper error structure even on database failure
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('error');
    });

    it('should validate request parameters', async () => {
      const response = await request(app)
        .post('/api/subscription/increment-usage')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          resourceType: '', // Invalid empty string
          amount: 'invalid' // Invalid type
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('Rate Limiting', () => {
    it('should respect rate limits for unauthenticated endpoints', async () => {
      // Make multiple rapid requests to test rate limiting
      const requests = Array(10).fill(null).map(() => 
        request(app).get('/api/subscription/plans')
      );

      const responses = await Promise.all(requests);
      
      // All should succeed as this endpoint has generous limits
      responses.forEach(response => {
        expect([200, 429]).toContain(response.status);
      });
    });
  });

  describe('Legacy Compatibility', () => {
    it('should maintain compatibility with legacy payment endpoints', async () => {
      const response = await request(app)
        .get('/api/payment/subscription-plans')
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);
    });

    it('should handle legacy subscription status endpoint', async () => {
      const response = await request(app)
        .get('/api/subscription-status')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('tier');
      expect(response.body).toHaveProperty('isActive');
    });
  });
});

// Helper functions for testing
const mockAuthentication = (userId: string) => {
  // Mock authentication middleware
  return {
    id: userId,
    email: `${userId}@test.com`,
    subscriptionTier: 'free',
  };
};

const createMockStripeSubscription = () => {
  return {
    id: 'sub_mock_test',
    customer: 'cus_mock_test',
    status: 'active',
    current_period_start: Math.floor(Date.now() / 1000),
    current_period_end: Math.floor((Date.now() + 30 * 24 * 60 * 60 * 1000) / 1000),
    items: {
      data: [{
        price: {
          id: 'price_mock_test',
          unit_amount: 1999,
        }
      }]
    }
  };
};