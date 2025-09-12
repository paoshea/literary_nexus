import Stripe from 'stripe';
import { organizationService } from './organizationService';
import { db } from '../db';
import { organizations, organizationMemberships, users } from '../../shared/schema';
import { eq } from 'drizzle-orm';

// Initialize Stripe with secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

export interface EnterprisePlan {
  id: string;
  name: string;
  priceId: string;
  price: number;
  interval: 'month' | 'year';
  features: {
    maxAuthors: number;
    maxBooks: number;
    maxReaders: number;
    storageGB: number;
    whiteLabel: boolean;
    customDomain: boolean;
    apiAccess: boolean;
    ssoEnabled: boolean;
    prioritySupport: boolean;
  };
  limits: {
    monthlyUploads: number;
    apiCalls: number;
    customBranding: boolean;
    webhooks: number;
  };
}

export const ENTERPRISE_PLANS: EnterprisePlan[] = [
  {
    id: 'publisher-starter',
    name: 'Publisher Starter',
    priceId: 'price_starter_publisher',
    price: 99,
    interval: 'month',
    features: {
      maxAuthors: 10,
      maxBooks: 50,
      maxReaders: 1000,
      storageGB: 10,
      whiteLabel: false,
      customDomain: false,
      apiAccess: false,
      ssoEnabled: false,
      prioritySupport: false,
    },
    limits: {
      monthlyUploads: 20,
      apiCalls: 0,
      customBranding: false,
      webhooks: 1,
    },
  },
  {
    id: 'publisher-professional',
    name: 'Publisher Professional',
    priceId: 'price_professional_publisher',
    price: 299,
    interval: 'month',
    features: {
      maxAuthors: 50,
      maxBooks: 200,
      maxReaders: 5000,
      storageGB: 50,
      whiteLabel: true,
      customDomain: true,
      apiAccess: true,
      ssoEnabled: false,
      prioritySupport: true,
    },
    limits: {
      monthlyUploads: 100,
      apiCalls: 10000,
      customBranding: true,
      webhooks: 5,
    },
  },
  {
    id: 'publisher-enterprise',
    name: 'Publisher Enterprise',
    priceId: 'price_enterprise_publisher',
    price: 999,
    interval: 'month',
    features: {
      maxAuthors: -1, // unlimited
      maxBooks: -1,   // unlimited
      maxReaders: -1, // unlimited
      storageGB: 500,
      whiteLabel: true,
      customDomain: true,
      apiAccess: true,
      ssoEnabled: true,
      prioritySupport: true,
    },
    limits: {
      monthlyUploads: -1, // unlimited
      apiCalls: 100000,
      customBranding: true,
      webhooks: 20,
    },
  },
];

export class EnterpriseBillingService {

  /**
   * Create a new Stripe customer for organization
   */
  async createOrganizationCustomer(organizationId: number): Promise<Stripe.Customer> {
    const organization = await organizationService.getOrganization(organizationId);
    if (!organization) {
      throw new Error('Organization not found');
    }

    const customer = await stripe.customers.create({
      name: organization.name,
      email: organization.billingEmail,
      metadata: {
        organizationId: organizationId.toString(),
        organizationType: organization.type,
      },
    });

    // Update organization with Stripe customer ID
    await db.update(organizations)
      .set({ stripeCustomerId: customer.id })
      .where(eq(organizations.id, organizationId));

    return customer;
  }

  /**
   * Create subscription for organization
   */
  async createOrganizationSubscription(
    organizationId: number,
    planId: string,
    userId: string
  ): Promise<{ subscription: Stripe.Subscription; clientSecret: string }> {
    // Verify user has admin access
    const userRole = await organizationService.getUserRole(organizationId, userId);
    if (!userRole || !['owner', 'admin'].includes(userRole)) {
      throw new Error('Insufficient permissions to manage billing');
    }

    const organization = await organizationService.getOrganization(organizationId);
    if (!organization) {
      throw new Error('Organization not found');
    }

    const plan = ENTERPRISE_PLANS.find(p => p.id === planId);
    if (!plan) {
      throw new Error('Invalid plan selected');
    }

    // Get or create Stripe customer
    let customerId = organization.stripeCustomerId;
    if (!customerId) {
      const customer = await this.createOrganizationCustomer(organizationId);
      customerId = customer.id;
    }

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{
        price: plan.priceId,
      }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        organizationId: organizationId.toString(),
        planId,
        userId,
      },
    });

    // Update organization subscription info
    await db.update(organizations)
      .set({
        stripeSubscriptionId: subscription.id,
        subscriptionTier: plan.name.toLowerCase().replace(' ', '_'),
        subscriptionStatus: subscription.status,
        settings: {
          ...(organization.settings as object || {}),
          features: plan.features,
          limits: plan.limits,
        },
      })
      .where(eq(organizations.id, organizationId));

    const latestInvoice = subscription.latest_invoice as any;
    const clientSecret = typeof latestInvoice?.payment_intent === 'string' 
      ? latestInvoice.payment_intent 
      : latestInvoice?.payment_intent?.client_secret;
    if (!clientSecret) {
      throw new Error('Failed to get payment intent client secret');
    }

    return {
      subscription,
      clientSecret,
    };
  }

  /**
   * Update organization subscription
   */
  async updateOrganizationSubscription(
    organizationId: number,
    newPlanId: string,
    userId: string
  ): Promise<Stripe.Subscription> {
    // Verify user has admin access
    const userRole = await organizationService.getUserRole(organizationId, userId);
    if (!userRole || !['owner', 'admin'].includes(userRole)) {
      throw new Error('Insufficient permissions to manage billing');
    }

    const organization = await organizationService.getOrganization(organizationId);
    if (!organization?.stripeSubscriptionId) {
      throw new Error('No active subscription found');
    }

    const newPlan = ENTERPRISE_PLANS.find(p => p.id === newPlanId);
    if (!newPlan) {
      throw new Error('Invalid plan selected');
    }

    // Get current subscription
    const subscription = await stripe.subscriptions.retrieve(organization.stripeSubscriptionId);
    
    // Update subscription item
    const updatedSubscription = await stripe.subscriptions.update(organization.stripeSubscriptionId, {
      items: [{
        id: subscription.items.data[0].id,
        price: newPlan.priceId,
      }],
      proration_behavior: 'create_prorations',
      metadata: {
        organizationId: organizationId.toString(),
        planId: newPlanId,
        userId,
      },
    });

    // Update organization settings
    await db.update(organizations)
      .set({
        subscriptionTier: newPlan.name.toLowerCase().replace(' ', '_'),
        subscriptionStatus: updatedSubscription.status,
        settings: {
          ...(organization.settings as object || {}),
          features: newPlan.features,
          limits: newPlan.limits,
        },
      })
      .where(eq(organizations.id, organizationId));

    return updatedSubscription;
  }

  /**
   * Cancel organization subscription
   */
  async cancelOrganizationSubscription(
    organizationId: number,
    userId: string,
    immediate: boolean = false
  ): Promise<Stripe.Subscription> {
    const userRole = await organizationService.getUserRole(organizationId, userId);
    if (!userRole || !['owner', 'admin'].includes(userRole)) {
      throw new Error('Insufficient permissions to manage billing');
    }

    const organization = await organizationService.getOrganization(organizationId);
    if (!organization?.stripeSubscriptionId) {
      throw new Error('No active subscription found');
    }

    let canceledSubscription;
    
    if (immediate) {
      // Cancel immediately
      canceledSubscription = await stripe.subscriptions.cancel(organization.stripeSubscriptionId);
    } else {
      // Cancel at period end
      canceledSubscription = await stripe.subscriptions.update(organization.stripeSubscriptionId, {
        cancel_at_period_end: true,
      });
    }

    // Update organization status
    await db.update(organizations)
      .set({
        subscriptionStatus: immediate ? 'canceled' : 'cancel_at_period_end',
      })
      .where(eq(organizations.id, organizationId));

    return canceledSubscription;
  }

  /**
   * Get organization billing details
   */
  async getOrganizationBilling(organizationId: number): Promise<{
    customer?: Stripe.Customer;
    subscription?: Stripe.Subscription;
    invoices: Stripe.Invoice[];
    paymentMethods: Stripe.PaymentMethod[];
    plan?: EnterprisePlan;
  }> {
    const organization = await organizationService.getOrganization(organizationId);
    if (!organization) {
      throw new Error('Organization not found');
    }

    const result: any = {
      invoices: [],
      paymentMethods: [],
    };

    // Get customer if exists
    if (organization.stripeCustomerId) {
      result.customer = await stripe.customers.retrieve(organization.stripeCustomerId);
      
      // Get invoices
      const invoices = await stripe.invoices.list({
        customer: organization.stripeCustomerId,
        limit: 10,
      });
      result.invoices = invoices.data;

      // Get payment methods
      const paymentMethods = await stripe.paymentMethods.list({
        customer: organization.stripeCustomerId,
        type: 'card',
      });
      result.paymentMethods = paymentMethods.data;
    }

    // Get subscription if exists
    if (organization.stripeSubscriptionId) {
      result.subscription = await stripe.subscriptions.retrieve(organization.stripeSubscriptionId);
      
      // Find matching plan
      if (result.subscription.items.data[0]?.price?.id) {
        result.plan = ENTERPRISE_PLANS.find(p => 
          p.priceId === result.subscription.items.data[0].price.id
        );
      }
    }

    return result;
  }

  /**
   * Handle Stripe webhooks for organizations
   */
  async handleWebhook(event: Stripe.Event): Promise<void> {
    try {
      switch (event.type) {
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
        case 'invoice.payment_succeeded':
        case 'invoice.payment_failed':
          await this.handleSubscriptionEvent(event);
          break;
        
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Error handling webhook:', error);
      throw error;
    }
  }

  /**
   * Handle subscription-related webhook events
   */
  private async handleSubscriptionEvent(event: Stripe.Event): Promise<void> {
    const subscription = event.data.object as Stripe.Subscription;
    const organizationId = subscription.metadata?.organizationId;

    if (!organizationId) {
      console.warn('No organizationId in subscription metadata');
      return;
    }

    const organization = await organizationService.getOrganization(parseInt(organizationId));
    if (!organization) {
      console.warn(`Organization ${organizationId} not found`);
      return;
    }

    switch (event.type) {
      case 'customer.subscription.updated':
        await db.update(organizations)
          .set({
            subscriptionStatus: subscription.status,
          })
          .where(eq(organizations.id, parseInt(organizationId)));
        break;

      case 'customer.subscription.deleted':
        await db.update(organizations)
          .set({
            subscriptionStatus: 'canceled',
            subscriptionTier: 'starter',
          })
          .where(eq(organizations.id, parseInt(organizationId)));
        break;

      case 'invoice.payment_succeeded':
        // Update subscription status and extend billing period
        await db.update(organizations)
          .set({
            subscriptionStatus: 'active',
          })
          .where(eq(organizations.id, parseInt(organizationId)));
        break;

      case 'invoice.payment_failed':
        // Mark subscription as past due
        await db.update(organizations)
          .set({
            subscriptionStatus: 'past_due',
          })
          .where(eq(organizations.id, parseInt(organizationId)));
        break;
    }
  }

  /**
   * Check if organization meets usage limits
   */
  async checkUsageLimits(organizationId: number): Promise<{
    withinLimits: boolean;
    usage: Record<string, number>;
    limits: Record<string, number>;
    warnings: string[];
  }> {
    const organization = await organizationService.getOrganization(organizationId);
    if (!organization) {
      throw new Error('Organization not found');
    }

    const settings = organization.settings as any || {};
    const limits = settings.limits || {};
    
    // Get current usage (simplified - would integrate with actual usage tracking)
    const members = await organizationService.getOrganizationMembers(organizationId);
    const authorCount = members.filter(m => ['author', 'admin', 'owner'].includes(m.role)).length;
    
    const usage: { [key: string]: number } = {
      authors: authorCount,
      books: 0, // Would get from books table
      readers: members.filter(m => m.role === 'reader').length,
      storage: 0, // Would calculate storage usage
    };

    const warnings: string[] = [];
    const checks = [
      { key: 'authors', limit: limits.maxAuthors },
      { key: 'books', limit: limits.maxBooks },
      { key: 'readers', limit: limits.maxReaders },
      { key: 'storage', limit: limits.storageGB },
    ];

    let withinLimits = true;

    for (const check of checks) {
      const usageValue = usage[check.key] || 0;
      if (check.limit > 0 && usageValue >= check.limit) {
        withinLimits = false;
        warnings.push(`${check.key} limit exceeded: ${usageValue}/${check.limit}`);
      } else if (check.limit > 0 && usageValue >= check.limit * 0.8) {
        warnings.push(`${check.key} approaching limit: ${usageValue}/${check.limit}`);
      }
    }

    return {
      withinLimits,
      usage,
      limits,
      warnings,
    };
  }

  /**
   * Get available enterprise plans
   */
  getAvailablePlans(): EnterprisePlan[] {
    return ENTERPRISE_PLANS;
  }

  /**
   * Get plan details by ID
   */
  getPlanById(planId: string): EnterprisePlan | undefined {
    return ENTERPRISE_PLANS.find(plan => plan.id === planId);
  }
}

export const enterpriseBillingService = new EnterpriseBillingService();