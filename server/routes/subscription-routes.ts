import { Router } from 'express';
import { subscriptionBackend } from '../subscription-backend';
import { subscriptionSeeder } from '../seed-subscription-data';
import { isAuthenticated, isAuthenticatedWithBypass } from '../replitAuth';
import { generalRateLimit } from '../rate-limiter';
import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import { platformAdminGuard } from '../security/route-policy';
import { storage } from '../storage';

export const subscriptionRoutes = Router();

// Public endpoints (with rate limiting)
subscriptionRoutes.get('/plans', generalRateLimit, async (req: Request, res: Response) => {
  try {
    const plans = await subscriptionBackend.getAllPlans();
    res.json({ success: true, data: plans });
  } catch (error) {
    console.error('Error fetching subscription plans:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch subscription plans' });
  }
});

// Authenticated endpoints
subscriptionRoutes.get('/user-tier', isAuthenticated, async (req, res) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const user = authReq.user;
    const subscription = await subscriptionBackend.getUserSubscription(user.id);
    const currentTier = user.subscriptionTier || 'free';

    res.json({
      success: true,
      data: {
        tier: currentTier,
        subscription: subscription,
      },
    });
  } catch (error) {
    console.error('Error fetching user tier:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch user tier' });
  }
});

subscriptionRoutes.post('/increment-usage', isAuthenticated, async (req, res) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { resourceType, amount = 1 } = req.body;
    const user = authReq.user;

    if (!resourceType) {
      return res.status(400).json({ success: false, error: 'Resource type is required' });
    }

    const result = await subscriptionBackend.incrementUsage(user.id, resourceType, amount);

    if (!result) {
      return res.status(403).json({ success: false, error: 'Usage limit exceeded' });
    }

    res.json({ success: true, data: { message: 'Usage incremented successfully' } });
  } catch (error) {
    console.error('Error incrementing usage:', error);
    res.status(500).json({ success: false, error: 'Failed to increment usage' });
  }
});

subscriptionRoutes.get('/usage/:resourceType', isAuthenticated, async (req, res) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { resourceType } = req.params;
    const user = authReq.user;

    const usage = await subscriptionBackend.getUsageForUser(user.id, resourceType);
    res.json({ success: true, data: usage });
  } catch (error) {
    console.error('Error fetching usage:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch usage' });
  }
});

subscriptionRoutes.get('/usage', isAuthenticated, async (req, res) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const user = authReq.user;
    const usage = await subscriptionBackend.getUsageForUser(user.id);
    res.json({ success: true, data: usage });
  } catch (error) {
    console.error('Error fetching usage:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch usage' });
  }
});

subscriptionRoutes.get('/payment-history', isAuthenticated, async (req, res) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const user = authReq.user;
    const limit = parseInt(req.query.limit as string) || 10;

    const paymentHistory = await subscriptionBackend.getPaymentHistory(user.id, limit);
    res.json({ success: true, data: paymentHistory });
  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch payment history' });
  }
});

subscriptionRoutes.get('/analytics', isAuthenticated, async (req, res) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const user = authReq.user;

    // Platform owners get platform-wide analytics, others get their own
    if (user.platformRole === 'platform_owner' && req.query.scope === 'platform') {
      const analytics = await subscriptionBackend.getSubscriptionAnalytics();
      res.json({ success: true, data: analytics });
    } else {
      const analytics = await subscriptionBackend.getSubscriptionAnalytics(user.id);
      res.json({ success: true, data: analytics });
    }
  } catch (error) {
    console.error('Error fetching subscription analytics:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch subscription analytics' });
  }
});

// Stripe integration endpoints
subscriptionRoutes.post('/create-subscription', isAuthenticated, async (req, res) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const { planId, paymentMethodId } = req.body;
    const user = authReq.user;

    if (!planId || !paymentMethodId) {
      return res.status(400).json({ success: false, error: 'Plan ID and payment method ID are required' });
    }

    const plan = await subscriptionBackend.getPlanById(planId);
    if (!plan) {
      return res.status(404).json({ success: false, error: 'Plan not found' });
    }

    // Create subscription (mocked Stripe IDs)
    const subscription = await subscriptionBackend.createSubscription(
      user.id,
      planId,
      `cus_${user.id}_${Date.now()}`,
      `sub_${user.id}_${Date.now()}`
    );

    res.json({
      success: true,
      data: {
        subscription,
        message: 'Subscription created successfully',
      },
    });
  } catch (error) {
    console.error('Error creating subscription:', error);
    res.status(500).json({ success: false, error: 'Failed to create subscription' });
  }
});

subscriptionRoutes.post('/cancel-subscription', isAuthenticated, async (req, res) => {
  try {
    const authReq = req as AuthenticatedRequest;
    if (!authReq.user) return res.status(401).json({ success: false, error: 'Unauthorized' });

    const user = authReq.user;
    const subscription = await subscriptionBackend.getUserSubscription(user.id);

    if (!subscription) {
      return res.status(404).json({ success: false, error: 'No active subscription found' });
    }

    // Update subscription status
    await subscriptionBackend.updateSubscriptionStatus(user.id, 'canceled');

    res.json({ success: true, data: { message: 'Subscription canceled successfully' } });
  } catch (error) {
    console.error('Error canceling subscription:', error);
    res.status(500).json({ success: false, error: 'Failed to cancel subscription' });
  }
});

// Webhook endpoint (no authentication required, but should validate webhook signature in production)
subscriptionRoutes.post('/webhook', async (req: Request, res: Response) => {
  try {
    const event = req.body as any;

    // In production, validate the webhook signature here
    console.log('Received webhook event:', event.type);

    // Handle different event types
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        console.log('Subscription event:', event.type, event.data?.object?.id);
        break;
      case 'customer.subscription.deleted':
        console.log('Subscription canceled:', event.data?.object?.id);
        break;
      case 'invoice.payment_succeeded':
        console.log('Payment succeeded:', event.data?.object?.id);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ success: true, received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ success: false, error: 'Webhook processing failed' });
  }
});

// Development and testing endpoints
if (process.env.NODE_ENV !== 'production') {
  const admin = platformAdminGuard(isAuthenticated, id => storage.getUser(id));
  subscriptionRoutes.post('/seed-data', admin, async (req: Request, res: Response) => {
    try {
      const result = await subscriptionSeeder.seedAll();
      res.json({
        success: true,
        data: result,
        message: 'Subscription data seeded successfully',
      });
    } catch (error) {
      console.error('Error seeding subscription data:', error);
      res.status(500).json({ success: false, error: 'Failed to seed subscription data' });
    }
  });

  subscriptionRoutes.delete('/cleanup-data', admin, async (req: Request, res: Response) => {
    try {
      await subscriptionSeeder.cleanup();
      res.json({ success: true, message: 'Subscription data cleaned up successfully' });
    } catch (error) {
      console.error('Error cleaning up subscription data:', error);
      res.status(500).json({ success: false, error: 'Failed to cleanup subscription data' });
    }
  });

  subscriptionRoutes.get('/test-analytics', admin, async (req: Request, res: Response) => {
    try {
      const analytics = await subscriptionSeeder.getSubscriptionAnalytics();
      res.json({ success: true, data: analytics });
    } catch (error) {
      console.error('Error generating test analytics:', error);
      res.status(500).json({ success: false, error: 'Failed to generate test analytics' });
    }
  });
}

export default subscriptionRoutes;
