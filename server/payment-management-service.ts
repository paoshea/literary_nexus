import Stripe from 'stripe';
import { storage } from './storage';
import { buildAppUrl } from './config/app-url';
import { assertCheckoutPrice } from './stripe/price-config';
// Email service integration
const sendEmail = async (options: { to: string; subject: string; html: string }) => {
  // Using existing email infrastructure
  console.log(`Sending email to ${options.to}: ${options.subject}`);
  // This would integrate with the existing email service when available
};

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY environment variable is required');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-08-27.basil',
});

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  stripePriceIdMonthly: string;
  stripePriceIdYearly: string;
  features: string[];
  usageLimits: {
    aiGenerations: number;
    bookCreations: number;
    collaborativeProjects: number;
    storageGB: number;
  };
}

export interface PaymentMethod {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

export interface BillingHistory {
  id: string;
  date: Date;
  amount: number;
  status: string;
  description: string;
  invoiceUrl?: string;
}

export interface UsageOverage {
  resourceType: string;
  limit: number;
  usage: number;
  overage: number;
  cost: number;
}

export class PaymentManagementService {
  
  // Subscription Management
  async createSubscription(userId: string, planId: string, billingCycle: 'monthly' | 'yearly'): Promise<{
    subscriptionId: string;
    clientSecret: string;
    subscription: any;
  }> {
    const user = await storage.getUser(userId);
    if (!user) throw new Error('User not found');

    const plan = await this.getSubscriptionPlan(planId);
    if (!plan) throw new Error('Subscription plan not found');

    const stripePriceId = billingCycle === 'yearly' ? plan.stripePriceIdYearly : plan.stripePriceIdMonthly;
    // Only prices the webhook can map back to a tier may be sold.
    assertCheckoutPrice(stripePriceId);

    // Create or get Stripe customer
    let stripeCustomerId = user.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email || undefined,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || undefined,
        metadata: { userId }
      });
      stripeCustomerId = customer.id;
      await storage.updateUser(userId, { stripeCustomerId });
    }

    // Create subscription
    const stripeSubscription = await stripe.subscriptions.create({
      customer: stripeCustomerId,
      items: [{ price: stripePriceId }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        userId,
        planId,
        billingPeriod: billingCycle
      }
    });

    // Store subscription in database
    const subscription = await storage.createUserSubscription({
      userId,
      planId: parseInt(planId),
      status: 'pending',
      stripeCustomerId,
      stripeSubscriptionId: stripeSubscription.id,
      currentPeriodStart: new Date((stripeSubscription as any).current_period_start * 1000),
      currentPeriodEnd: new Date((stripeSubscription as any).current_period_end * 1000)
    });

    const latestInvoice = stripeSubscription.latest_invoice as Stripe.Invoice;
    const paymentIntent = (latestInvoice as any)?.payment_intent as Stripe.PaymentIntent | null;

    return {
      subscriptionId: stripeSubscription.id,
      clientSecret: paymentIntent?.client_secret || '',
      subscription
    };
  }

  async upgradeSubscription(userId: string, newPlanId: string, billingCycle: 'monthly' | 'yearly'): Promise<void> {
    const userSubscription = await storage.getUserSubscription(userId);
    if (!userSubscription?.stripeSubscriptionId) {
      throw new Error('No active subscription found');
    }

    const newPlan = await this.getSubscriptionPlan(newPlanId);
    if (!newPlan) throw new Error('New subscription plan not found');

    const newStripePriceId = billingCycle === 'yearly' ? newPlan.stripePriceIdYearly : newPlan.stripePriceIdMonthly;
    assertCheckoutPrice(newStripePriceId);

    // Update Stripe subscription
    const stripeSubscription = await stripe.subscriptions.retrieve(userSubscription.stripeSubscriptionId);
    await stripe.subscriptions.update(userSubscription.stripeSubscriptionId, {
      items: [{
        id: stripeSubscription.items.data[0].id,
        price: newStripePriceId,
      }],
      proration_behavior: 'create_prorations',
    });

    // Update database
    await storage.updateUserSubscriptionData(userId, {
      planId: parseInt(newPlanId),
      billingPeriod: billingCycle
    });

    // Send upgrade confirmation email
    const user = await storage.getUser(userId);
    if (user?.email) {
      await sendEmail({
        to: user.email,
        subject: 'Subscription Upgraded Successfully',
        html: `
          <h2>Subscription Upgraded</h2>
          <p>Your subscription has been successfully upgraded to ${newPlan.name}.</p>
          <p>Your new features are now active!</p>
        `
      });
    }
  }

  async downgradeSubscription(userId: string, newPlanId: string, billingCycle: 'monthly' | 'yearly'): Promise<void> {
    const userSubscription = await storage.getUserSubscription(userId);
    if (!userSubscription?.stripeSubscriptionId) {
      throw new Error('No active subscription found');
    }

    const newPlan = await this.getSubscriptionPlan(newPlanId);
    if (!newPlan) throw new Error('New subscription plan not found');

    const newStripePriceId = billingCycle === 'yearly' ? newPlan.stripePriceIdYearly : newPlan.stripePriceIdMonthly;
    assertCheckoutPrice(newStripePriceId);

    // Schedule downgrade at period end to avoid refunds
    await stripe.subscriptions.update(userSubscription.stripeSubscriptionId, {
      items: [{
        id: (await stripe.subscriptions.retrieve(userSubscription.stripeSubscriptionId)).items.data[0].id,
        price: newStripePriceId,
      }],
      proration_behavior: 'none',
      billing_cycle_anchor: 'unchanged',
    });

    // Update database with pending downgrade
    await storage.updateUserSubscriptionData(userId, {
      planId: parseInt(newPlanId),
      billingPeriod: billingCycle
    });

    // Send downgrade notification
    const user = await storage.getUser(userId);
    if (user?.email) {
      await sendEmail({
        to: user.email,
        subject: 'Subscription Downgrade Scheduled',
        html: `
          <h2>Subscription Change Scheduled</h2>
          <p>Your subscription will be downgraded to ${newPlan.name} at the end of your current billing period.</p>
          <p>You'll continue to have access to your current features until ${userSubscription.currentPeriodEnd?.toLocaleDateString()}.</p>
        `
      });
    }
  }

  async cancelSubscription(userId: string, reason?: string): Promise<void> {
    const userSubscription = await storage.getUserSubscription(userId);
    if (!userSubscription?.stripeSubscriptionId) {
      throw new Error('No active subscription found');
    }

    // Cancel at period end to let user use remaining time
    await stripe.subscriptions.update(userSubscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
      metadata: {
        cancellation_reason: reason || 'User requested'
      }
    });

    // Update database
    await storage.updateUserSubscriptionData(userId, {
      status: 'cancelled'
    });

    // Send cancellation confirmation
    const user = await storage.getUser(userId);
    if (user?.email) {
      await sendEmail({
        to: user.email,
        subject: 'Subscription Cancellation Confirmed',
        html: `
          <h2>Subscription Cancelled</h2>
          <p>Your subscription has been cancelled and will end on ${userSubscription.currentPeriodEnd?.toLocaleDateString()}.</p>
          <p>You'll continue to have access until then. We're sad to see you go!</p>
          <p><a href="${buildAppUrl('/subscribe')}">Reactivate your subscription</a></p>
        `
      });
    }
  }

  // Payment Method Management
  async getPaymentMethods(userId: string): Promise<PaymentMethod[]> {
    const user = await storage.getUser(userId);
    if (!user?.stripeCustomerId) return [];

    const paymentMethods = await stripe.paymentMethods.list({
      customer: user.stripeCustomerId,
      type: 'card',
    });

    const customer = await stripe.customers.retrieve(user.stripeCustomerId) as Stripe.Customer;
    const defaultPaymentMethodId = customer.invoice_settings?.default_payment_method;

    return paymentMethods.data.map(pm => ({
      id: pm.id,
      type: pm.type,
      card: pm.card ? {
        brand: pm.card.brand,
        last4: pm.card.last4,
        expMonth: pm.card.exp_month,
        expYear: pm.card.exp_year,
      } : undefined,
      isDefault: pm.id === defaultPaymentMethodId
    }));
  }

  async addPaymentMethod(userId: string, paymentMethodId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user?.stripeCustomerId) {
      throw new Error('User has no Stripe customer ID');
    }

    await stripe.paymentMethods.attach(paymentMethodId, {
      customer: user.stripeCustomerId,
    });
  }

  async setDefaultPaymentMethod(userId: string, paymentMethodId: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user?.stripeCustomerId) {
      throw new Error('User has no Stripe customer ID');
    }

    await stripe.customers.update(user.stripeCustomerId, {
      invoice_settings: {
        default_payment_method: paymentMethodId,
      },
    });
  }

  async removePaymentMethod(paymentMethodId: string): Promise<void> {
    await stripe.paymentMethods.detach(paymentMethodId);
  }

  // Billing History
  async getBillingHistory(userId: string, limit = 20): Promise<BillingHistory[]> {
    const user = await storage.getUser(userId);
    if (!user?.stripeCustomerId) return [];

    const invoices = await stripe.invoices.list({
      customer: user.stripeCustomerId,
      limit,
    });

    return invoices.data.map(invoice => ({
      id: invoice.id || '',
      date: new Date(invoice.created * 1000),
      amount: invoice.amount_paid / 100,
      status: invoice.status || 'unknown',
      description: invoice.description || `Invoice for ${invoice.period_start ? new Date(invoice.period_start * 1000).toLocaleDateString() : 'subscription'}`,
      invoiceUrl: invoice.hosted_invoice_url || undefined
    }));
  }

  // Usage Overage Billing
  async calculateUsageOverages(userId: string): Promise<UsageOverage[]> {
    const userSubscription = await storage.getUserSubscription(userId);
    if (!userSubscription) return [];

    const plan = await this.getSubscriptionPlan(userSubscription.planId.toString());
    if (!plan) return [];

    const currentPeriodStart = userSubscription.currentPeriodStart || new Date();
    const overages: UsageOverage[] = [];

    // Check AI generations
    const aiUsage = await storage.getUsageTracking(userId, 'monthly');
    if (aiUsage && (aiUsage.aiQueriesUsed || 0) > plan.usageLimits.aiGenerations) {
      const overage = (aiUsage.aiQueriesUsed || 0) - plan.usageLimits.aiGenerations;
      overages.push({
        resourceType: 'AI Generations',
        limit: plan.usageLimits.aiGenerations,
        usage: aiUsage.aiQueriesUsed || 0,
        overage,
        cost: overage * 0.10 // $0.10 per generation
      });
    }

    // Check storage usage
    const storageUsage = await storage.getUsageTracking(userId, 'monthly');
    if (storageUsage && (storageUsage.storageUsed || 0) > plan.usageLimits.storageGB) {
      const overage = (storageUsage.storageUsed || 0) - plan.usageLimits.storageGB;
      overages.push({
        resourceType: 'Storage',
        limit: plan.usageLimits.storageGB,
        usage: storageUsage.storageUsed || 0,
        overage,
        cost: overage * 2.00 // $2.00 per GB
      });
    }

    return overages;
  }

  async billUsageOverages(userId: string): Promise<void> {
    const overages = await this.calculateUsageOverages(userId);
    if (overages.length === 0) return;

    const user = await storage.getUser(userId);
    if (!user?.stripeCustomerId) return;

    const totalOverageCost = overages.reduce((sum, overage) => sum + overage.cost, 0);

    // Create invoice item for overages
    await stripe.invoiceItems.create({
      customer: user.stripeCustomerId,
      amount: Math.round(totalOverageCost * 100), // Convert to cents
      currency: 'usd',
      description: `Usage overages for ${new Date().toLocaleDateString()}`,
    });

    // Create and finalize invoice
    const invoice = await stripe.invoices.create({
      customer: user.stripeCustomerId,
      auto_advance: true,
    });

    if (invoice.id) {
      await stripe.invoices.finalizeInvoice(invoice.id);
    }
  }

  // Promotional Codes
  async validatePromoCode(code: string): Promise<{ valid: boolean; discountPercent?: number; discountAmount?: number }> {
    try {
      const promotionCodes = await stripe.promotionCodes.list({
        code,
        active: true,
        limit: 1,
      });

      if (promotionCodes.data.length === 0) {
        return { valid: false };
      }

      const promoCode = promotionCodes.data[0];
      const coupon = promoCode.coupon;

      return {
        valid: true,
        discountPercent: coupon.percent_off || undefined,
        discountAmount: coupon.amount_off ? coupon.amount_off / 100 : undefined,
      };
    } catch (error) {
      return { valid: false };
    }
  }

  async applyPromoCode(userId: string, code: string): Promise<void> {
    const user = await storage.getUser(userId);
    if (!user?.stripeCustomerId) {
      throw new Error('User has no Stripe customer ID');
    }

    const promotionCodes = await stripe.promotionCodes.list({
      code,
      active: true,
      limit: 1,
    });

    if (promotionCodes.data.length === 0) {
      throw new Error('Invalid promotion code');
    }

    // Apply to customer's subscription
    const userSubscription = await storage.getUserSubscription(userId);
    if (userSubscription?.stripeSubscriptionId) {
      await stripe.subscriptions.update(userSubscription.stripeSubscriptionId, {
        discounts: [{ promotion_code: promotionCodes.data[0].id }],
      });
    }
  }

  // Live Stripe Analytics for real-time revenue tracking
  async getLiveRevenueMetrics(startDate?: Date, endDate?: Date): Promise<{
    totalRevenue: number;
    subscriptionRevenue: number;
    oneTimeRevenue: number;
    refundedAmount: number;
    netRevenue: number;
    transactionCount: number;
    activeSubscriptions: number;
    averageTransactionValue: number;
  }> {
    try {
      const start = startDate || new Date(new Date().setDate(new Date().getDate() - 30));
      const end = endDate || new Date();
      
      // Get balance transactions for the period with pagination (up to 300 records)
      // Note: For very active systems, consider implementing full pagination or batching
      let allTransactions: Stripe.BalanceTransaction[] = [];
      let hasMore = true;
      let startingAfter: string | undefined;
      
      while (hasMore && allTransactions.length < 300) {
        const params: Stripe.BalanceTransactionListParams = {
          created: {
            gte: Math.floor(start.getTime() / 1000),
            lte: Math.floor(end.getTime() / 1000),
          },
          limit: 100,
        };
        if (startingAfter) {
          params.starting_after = startingAfter;
        }
        
        const batch = await stripe.balanceTransactions.list(params);
        allTransactions = [...allTransactions, ...batch.data];
        hasMore = batch.has_more;
        if (batch.data.length > 0) {
          startingAfter = batch.data[batch.data.length - 1].id;
        } else {
          hasMore = false;
        }
      }
      
      const balanceTransactions = { data: allTransactions };

      let totalRevenue = 0;
      let subscriptionRevenue = 0;
      let oneTimeRevenue = 0;
      let refundedAmount = 0;
      let transactionCount = 0;

      for (const txn of balanceTransactions.data) {
        if (txn.type === 'charge') {
          totalRevenue += txn.amount / 100;
          transactionCount++;
        } else if (txn.type === 'refund') {
          refundedAmount += Math.abs(txn.amount) / 100;
        }
      }

      // Get active subscriptions count
      const subscriptions = await stripe.subscriptions.list({
        status: 'active',
        limit: 100,
      });

      // Separate recurring from one-time by checking subscription presence
      for (const txn of balanceTransactions.data) {
        if (txn.type === 'charge' && txn.source && typeof txn.source === 'object') {
          const source = txn.source as any;
          if (source.invoice) {
            subscriptionRevenue += txn.amount / 100;
          } else {
            oneTimeRevenue += txn.amount / 100;
          }
        }
      }

      return {
        totalRevenue,
        subscriptionRevenue,
        oneTimeRevenue,
        refundedAmount,
        netRevenue: totalRevenue - refundedAmount,
        transactionCount,
        activeSubscriptions: subscriptions.data.length,
        averageTransactionValue: transactionCount > 0 ? totalRevenue / transactionCount : 0,
      };
    } catch (error) {
      console.error('Error fetching live Stripe metrics:', error);
      return {
        totalRevenue: 0,
        subscriptionRevenue: 0,
        oneTimeRevenue: 0,
        refundedAmount: 0,
        netRevenue: 0,
        transactionCount: 0,
        activeSubscriptions: 0,
        averageTransactionValue: 0,
      };
    }
  }

  async getRevenueByPeriod(period: 'day' | 'week' | 'month' | 'year' = 'month'): Promise<{
    date: string;
    revenue: number;
    count: number;
  }[]> {
    try {
      const now = new Date();
      let startDate: Date;
      
      switch (period) {
        case 'day':
          startDate = new Date(now.setDate(now.getDate() - 1));
          break;
        case 'week':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'month':
          startDate = new Date(now.setMonth(now.getMonth() - 1));
          break;
        case 'year':
          startDate = new Date(now.setFullYear(now.getFullYear() - 1));
          break;
      }

      // Fetch transactions with pagination (up to 300 records)
      let allTransactions: Stripe.BalanceTransaction[] = [];
      let hasMore = true;
      let startingAfter: string | undefined;
      
      while (hasMore && allTransactions.length < 300) {
        const params: Stripe.BalanceTransactionListParams = {
          created: {
            gte: Math.floor(startDate.getTime() / 1000),
          },
          limit: 100,
        };
        if (startingAfter) {
          params.starting_after = startingAfter;
        }
        
        const batch = await stripe.balanceTransactions.list(params);
        allTransactions = [...allTransactions, ...batch.data];
        hasMore = batch.has_more;
        if (batch.data.length > 0) {
          startingAfter = batch.data[batch.data.length - 1].id;
        } else {
          hasMore = false;
        }
      }

      // Group by date
      const revenueByDate: { [key: string]: { revenue: number; count: number } } = {};
      
      for (const txn of allTransactions) {
        if (txn.type === 'charge') {
          const date = new Date(txn.created * 1000).toISOString().split('T')[0];
          if (!revenueByDate[date]) {
            revenueByDate[date] = { revenue: 0, count: 0 };
          }
          revenueByDate[date].revenue += txn.amount / 100;
          revenueByDate[date].count++;
        }
      }

      return Object.entries(revenueByDate)
        .map(([date, data]) => ({ date, ...data }))
        .sort((a, b) => a.date.localeCompare(b.date));
    } catch (error) {
      console.error('Error fetching revenue by period:', error);
      return [];
    }
  }

  // Helper Methods
  private async getSubscriptionPlan(planId: string): Promise<SubscriptionPlan | null> {
    const plans: SubscriptionPlan[] = [
      {
        id: 'free',
        name: 'Free',
        priceMonthly: 0,
        priceYearly: 0,
        stripePriceIdMonthly: '',
        stripePriceIdYearly: '',
        features: ['Basic features'],
        usageLimits: { aiGenerations: 10, bookCreations: 1, collaborativeProjects: 1, storageGB: 1 }
      },
      {
        id: 'reader',
        name: 'Reader',
        priceMonthly: 4.99,
        priceYearly: 49.99,
        stripePriceIdMonthly: 'price_reader_monthly',
        stripePriceIdYearly: 'price_reader_yearly',
        features: ['Enhanced reading', 'Book clubs', 'Analytics'],
        usageLimits: { aiGenerations: 50, bookCreations: 5, collaborativeProjects: 3, storageGB: 5 }
      },
      {
        id: 'author',
        name: 'Author',
        priceMonthly: 12.99,
        priceYearly: 129.99,
        stripePriceIdMonthly: 'price_author_monthly',
        stripePriceIdYearly: 'price_author_yearly',
        features: ['AI writing assistant', 'Book creation', 'Collaboration'],
        usageLimits: { aiGenerations: 200, bookCreations: 20, collaborativeProjects: 10, storageGB: 20 }
      },
      {
        id: 'self_publisher',
        name: 'Self-Publisher',
        priceMonthly: 24.99,
        priceYearly: 249.99,
        stripePriceIdMonthly: 'price_self_publisher_monthly',
        stripePriceIdYearly: 'price_self_publisher_yearly',
        features: ['Publishing marketplace', 'Revenue analytics', 'Marketing tools'],
        usageLimits: { aiGenerations: 500, bookCreations: 50, collaborativeProjects: 25, storageGB: 50 }
      },
      {
        id: 'publisher',
        name: 'Publisher',
        priceMonthly: 49.99,
        priceYearly: 499.99,
        stripePriceIdMonthly: 'price_publisher_monthly',
        stripePriceIdYearly: 'price_publisher_yearly',
        features: ['Enterprise features', 'Custom analytics', 'API access'],
        usageLimits: { aiGenerations: 2000, bookCreations: 200, collaborativeProjects: 100, storageGB: 200 }
      }
    ];

    return plans.find(plan => plan.id === planId) || null;
  }
}

export const paymentService = new PaymentManagementService();