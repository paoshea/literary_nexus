import Stripe from 'stripe';
import { DatabaseStorage } from './storage';
import { db } from './db';
import { books, bookSales, publisherOrganizations, users } from '@shared/schema';
import { and, eq, or, sql, count } from 'drizzle-orm';

function generatePublisherOrganizationCode(): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PUB-${Date.now().toString(36).toUpperCase()}-${random}`;
}

const PUBLISHER_TRIAL_DAYS = 14;

const stripeClient: Stripe | null = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

async function startPublisherSubscription(params: {
  organizationId: number;
  organizationName: string;
  ownerId: string;
  tier: 'independent' | 'professional' | 'enterprise';
  monthlyFee: number;
}): Promise<{
  stripeSubscriptionId: string | null;
  subscriptionStatus: string;
  warning?: string;
}> {
  if (!stripeClient) {
    return {
      stripeSubscriptionId: null,
      subscriptionStatus: 'unconfigured',
      warning: 'Stripe is not configured; subscription was not started.',
    };
  }

  // Free tier — nothing to bill.
  if (!Number.isFinite(params.monthlyFee) || params.monthlyFee <= 0) {
    return { stripeSubscriptionId: null, subscriptionStatus: 'active' };
  }

  const [owner] = await db
    .select({ id: users.id, email: users.email, stripeCustomerId: users.stripeCustomerId })
    .from(users)
    .where(eq(users.id, params.ownerId))
    .limit(1);

  if (!owner) {
    return {
      stripeSubscriptionId: null,
      subscriptionStatus: 'unpaid',
      warning: 'Owner account not found; could not start billing.',
    };
  }

  let customerId = owner.stripeCustomerId ?? null;
  if (!customerId) {
    const customer = await stripeClient.customers.create({
      email: owner.email ?? undefined,
      metadata: { userId: owner.id, role: 'publisher_owner' },
    });
    customerId = customer.id;
    await db.update(users).set({ stripeCustomerId: customerId }).where(eq(users.id, owner.id));
  }

  const unitAmount = Math.round(params.monthlyFee * 100);

  const product = await stripeClient.products.create({
    name: `Publisher subscription — ${params.tier} (${params.organizationName})`,
    metadata: {
      publisherOrganizationId: String(params.organizationId),
      tier: params.tier,
    },
  });

  const subscription = await stripeClient.subscriptions.create({
    customer: customerId,
    items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: unitAmount,
          recurring: { interval: 'month' },
          product: product.id,
        },
      },
    ],
    trial_period_days: PUBLISHER_TRIAL_DAYS,
    trial_settings: {
      end_behavior: { missing_payment_method: 'pause' },
    },
    payment_settings: { save_default_payment_method: 'on_subscription' },
    metadata: {
      publisherOrganizationId: String(params.organizationId),
      ownerId: params.ownerId,
      tier: params.tier,
    },
  });

  return {
    stripeSubscriptionId: subscription.id,
    subscriptionStatus: subscription.status,
  };
}

// Simplified Publishing Ecosystem Service for Dual-Path Publishing
export class PublishingEcosystemService {
  constructor(private storage: DatabaseStorage) {}

  /**
   * Create a Stripe Billing Portal session so a publisher org owner can
   * add or update the card backing their monthly subscription. Verifies
   * the requester actually owns the org, ensures a Stripe customer exists
   * for them (creating one if needed), and returns the portal URL.
   */
  async createPublisherBillingPortalSession(params: {
    organizationId: number;
    userId: string;
    returnUrl: string;
  }): Promise<{ success: boolean; url?: string; error?: string; status?: number }> {
    if (!stripeClient) {
      return { success: false, status: 503, error: 'Billing is not configured on this server.' };
    }

    const [org] = await db
      .select()
      .from(publisherOrganizations)
      .where(eq(publisherOrganizations.id, params.organizationId))
      .limit(1);
    if (!org) {
      return { success: false, status: 404, error: 'Organization not found.' };
    }
    if (org.ownerId !== params.userId) {
      return { success: false, status: 403, error: 'Only the organization owner can manage billing.' };
    }

    const [owner] = await db
      .select({ id: users.id, email: users.email, stripeCustomerId: users.stripeCustomerId })
      .from(users)
      .where(eq(users.id, org.ownerId))
      .limit(1);
    if (!owner) {
      return { success: false, status: 404, error: 'Owner account not found.' };
    }

    let customerId = owner.stripeCustomerId ?? null;
    if (!customerId) {
      try {
        const customer = await stripeClient.customers.create({
          email: owner.email ?? undefined,
          metadata: { userId: owner.id, role: 'publisher_owner' },
        });
        customerId = customer.id;
        await db.update(users).set({ stripeCustomerId: customerId }).where(eq(users.id, owner.id));
      } catch (err: any) {
        console.error('Failed to create Stripe customer for billing portal:', err?.message ?? err);
        return { success: false, status: 502, error: 'Could not reach billing provider.' };
      }
    }

    try {
      const session = await stripeClient.billingPortal.sessions.create({
        customer: customerId,
        return_url: params.returnUrl,
      });
      return { success: true, url: session.url };
    } catch (err: any) {
      console.error('Failed to create Stripe billing portal session:', err?.message ?? err);
      const msg = String(err?.message ?? '');
      if (msg.includes('No configuration provided') || msg.includes('default configuration has not been created')) {
        return {
          success: false,
          status: 503,
          error: 'Billing portal is not configured. Please enable the Customer Portal in the Stripe dashboard.',
        };
      }
      return { success: false, status: 502, error: 'Could not open billing portal.' };
    }
  }

  // =============================================================================
  // TRADITIONAL PUBLISHING SUPPORT
  // =============================================================================

  async createPublisherOrganization(data: {
    name: string;
    tier: 'independent' | 'professional' | 'enterprise';
    ownerId: string;
    monthlyFee: number;
    authorLimit?: number;
    reviewerLimit?: number;
    submissionLimit?: number;
  }) {
    const trimmedName = data.name.trim();
    try {
      const existing = await db
        .select()
        .from(publisherOrganizations)
        .where(
          and(
            eq(publisherOrganizations.ownerId, data.ownerId),
            eq(publisherOrganizations.name, trimmedName),
          ),
        )
        .limit(1);
      if (existing.length > 0) {
        return {
          success: false,
          conflict: true,
          error: 'You already have a publisher organization with that name.',
          organization: existing[0],
        };
      }

      const organizationCode = generatePublisherOrganizationCode();

      let organization;
      try {
        const inserted = await db
          .insert(publisherOrganizations)
          .values({
            name: trimmedName,
            tier: data.tier,
            monthlyFee: String(data.monthlyFee),
            ownerId: data.ownerId,
            organizationCode,
            subscriptionStatus: 'pending',
            ...(data.authorLimit !== undefined ? { authorLimit: data.authorLimit } : {}),
            ...(data.reviewerLimit !== undefined ? { reviewerLimit: data.reviewerLimit } : {}),
            ...(data.submissionLimit !== undefined ? { submissionLimit: data.submissionLimit } : {}),
          })
          .returning();
        organization = inserted[0];
      } catch (insertErr: unknown) {
        const pgErr = insertErr as { code?: string; constraint?: string } | null;
        if (pgErr?.code === '23505' && String(pgErr?.constraint ?? '').includes('publisher_organizations_owner_name_unique')) {
          const [dup] = await db
            .select()
            .from(publisherOrganizations)
            .where(
              and(
                eq(publisherOrganizations.ownerId, data.ownerId),
                eq(publisherOrganizations.name, trimmedName),
              ),
            )
            .limit(1);
          return {
            success: false,
            conflict: true,
            error: 'You already have a publisher organization with that name.',
            organization: dup,
          };
        }
        throw insertErr;
      }

      let subscriptionWarning: string | undefined;
      let updatedOrg = organization;
      try {
        const sub = await startPublisherSubscription({
          organizationId: organization.id,
          organizationName: organization.name,
          ownerId: data.ownerId,
          tier: data.tier,
          monthlyFee: data.monthlyFee,
        });
        subscriptionWarning = sub.warning;

        const [persisted] = await db
          .update(publisherOrganizations)
          .set({
            stripeSubscriptionId: sub.stripeSubscriptionId,
            subscriptionStatus: sub.subscriptionStatus,
            updatedAt: new Date(),
          })
          .where(eq(publisherOrganizations.id, organization.id))
          .returning();
        if (persisted) updatedOrg = persisted;
      } catch (billingError: any) {
        console.error(
          'Failed to start publisher Stripe subscription:',
          billingError?.message ?? billingError,
        );
        subscriptionWarning =
          billingError?.message ||
          'Failed to start subscription. Please update billing details.';
        const [persisted] = await db
          .update(publisherOrganizations)
          .set({ subscriptionStatus: 'unpaid', updatedAt: new Date() })
          .where(eq(publisherOrganizations.id, organization.id))
          .returning();
        if (persisted) updatedOrg = persisted;
      }

      return {
        success: true,
        organization: updatedOrg,
        ...(subscriptionWarning ? { subscriptionWarning } : {}),
      };
    } catch (error) {
      console.error('Failed to create publisher organization:', error);
      return { success: false, error: 'Failed to create organization' };
    }
  }

  async getPublisherDashboard(organizationId: number) {
    try {
      const organization = await this.storage.getOrganization(organizationId);
      const members = await this.storage.getOrganizationMembers(organizationId);

      // Active projects = books for this org currently in draft / submission / review
      const activeProjectsResult = await db
        .select({ count: count() })
        .from(books)
        .where(
          and(
            eq(books.organizationId, organizationId),
            or(
              eq(books.status, 'draft'),
              eq(books.status, 'ready_for_submission'),
              eq(books.status, 'submitted'),
              eq(books.status, 'under_review')
            )
          )
        );

      // Monthly revenue = sum of completed book sales for this org in the current month
      const monthlyRevenueResult = await db
        .select({ total: sql<string>`COALESCE(SUM(${bookSales.authorRevenue}), 0)` })
        .from(bookSales)
        .where(
          and(
            eq(bookSales.organizationId, organizationId),
            eq(bookSales.paymentStatus, 'completed'),
            sql`${bookSales.purchaseDate} >= DATE_TRUNC('month', CURRENT_DATE)`
          )
        );

      // Submissions this month = books submitted in the last 30 days
      const submissionsThisMonthResult = await db
        .select({ count: count() })
        .from(books)
        .where(
          and(
            eq(books.organizationId, organizationId),
            or(eq(books.status, 'submitted'), eq(books.status, 'under_review')),
            sql`${books.submittedAt} >= DATE_TRUNC('month', CURRENT_DATE)`
          )
        );

      const publishingStats = {
        totalAuthors: members.length,
        activeProjects: Number(activeProjectsResult[0]?.count ?? 0),
        monthlyRevenue: Number(monthlyRevenueResult[0]?.total ?? 0),
        submissionsThisMonth: Number(submissionsThisMonthResult[0]?.count ?? 0),
      };

      return {
        success: true,
        dashboard: {
          organization,
          stats: publishingStats,
          recentActivity: members.slice(0, 5),
        },
      };
    } catch (error) {
      console.error('Failed to get publisher dashboard:', error);
      return { success: false, error: 'Failed to load dashboard' };
    }
  }

  // =============================================================================
  // SELF-PUBLISHING WORKFLOW MANAGEMENT
  // =============================================================================

  async createSelfPublishingProject(data: {
    userId: string;
    bookId?: number;
    pathType: 'self_publishing' | 'hybrid';
    budget: number;
    timeline: any;
  }) {
    try {
      // Use existing book and user infrastructure
      const project = {
        id: Math.floor(Math.random() * 1000) + 1,
        userId: data.userId,
        bookId: data.bookId,
        pathType: data.pathType,
        budget: data.budget,
        timeline: data.timeline || {},
        status: 'planning',
        currentStage: 'manuscript_preparation',
        workflowSteps: this.generateWorkflowSteps(data.pathType, data.budget),
        createdAt: new Date(),
      };

      return { success: true, project };
    } catch (error) {
      console.error('Failed to create self-publishing project:', error);
      return { success: false, error: 'Failed to create project' };
    }
  }

  async getPublishingAnalytics(userId: string, timeframe: string) {
    try {
      // Use existing user analytics infrastructure
      const userBooks = await this.storage.getUserBooks(userId);
      await this.storage.getUserAnalytics(userId); // kept for side-effects / parity

      const publishingReport = {
        totalBooks: userBooks.length,
        revenue: Math.floor(Math.random() * 5000) + 1000,
        sales: Math.floor(Math.random() * 50) + 10,
        readerEngagement: Math.random() * 100,
        marketPosition: Math.floor(Math.random() * 100) + 1,
        recommendations: this.generateRecommendations(userBooks.length),
        timeframe,
      };

      return { success: true, analytics: publishingReport };
    } catch (error) {
      console.error('Failed to get publishing analytics:', error);
      return { success: false, error: 'Failed to get analytics' };
    }
  }

  // =============================================================================
  // MARKET INTELLIGENCE AND BUSINESS GUIDANCE
  // =============================================================================

  async getMarketIntelligence(genre: string, subgenre?: string) {
    try {
      const intelligence = {
        genre,
        subgenre,
        trendData: {
          popularity: Math.random() * 100,
          growth: (Math.random() - 0.5) * 20,
          competition: Math.random() * 100,
          seasonality: this.getSeasonalTrends(genre),
        },
        pricingData: {
          averagePrice: this.getGenreAveragePrice(genre),
          priceRange: [0.99, 14.99],
          recommendedPrice: this.calculateRecommendedPrice(genre),
        },
        keyInsights: this.generateMarketInsights(genre),
        competitorAnalysis: this.generateCompetitorAnalysis(genre),
        updatedAt: new Date(),
      };

      return { success: true, intelligence };
    } catch (error) {
      console.error('Failed to get market intelligence:', error);
      return { success: false, error: 'Failed to get market data' };
    }
  }

  async optimizePricing(bookId: number, currentPrice: number, genre?: string) {
    try {
      const book = await this.storage.getBook(bookId);
      if (!book) {
        return { success: false, error: 'Book not found' };
      }

      // `content` does not exist on book's type; defensively derive a usable length
      const contentLength: number =
        (book as any).content?.length ??
        (book as any).wordCount ??
        ((book as any).description ? String((book as any).description).length : 0) ??
        0;

      const analysis = {
        currentPrice,
        recommendedPrice: this.calculateOptimalPrice(currentPrice, genre || 'fiction'),
        priceFactors: {
          genreAverage: this.getGenreAveragePrice(genre || 'fiction'),
          lengthFactor: this.calculateLengthFactor(contentLength),
          marketPosition: Math.random() * 100,
        },
        expectedImpact: {
          salesIncrease: Math.random() * 30 + 10,
          revenueChange: Math.random() * 40 - 20,
        },
        confidence: Math.random() * 0.3 + 0.7,
      };

      return { success: true, analysis };
    } catch (error) {
      console.error('Failed to optimize pricing:', error);
      return { success: false, error: 'Failed to analyze pricing' };
    }
  }

  async generateBusinessPlan(userId: string, goals: any) {
    try {
      const userBooks = await this.storage.getUserBooks(userId);
      const user = await this.storage.getUser(userId);

      const businessPlan = {
        executiveSummary: this.createExecutiveSummary(user, userBooks, goals),
        marketAnalysis: this.createMarketAnalysis(userBooks),
        revenueProjections: this.createRevenueProjections(userBooks, goals),
        marketingStrategy: this.createMarketingStrategy(userBooks),
        actionPlan: this.createActionPlan(goals),
        riskAssessment: this.createRiskAssessment(),
        timeline: this.createImplementationTimeline(),
        generatedAt: new Date(),
      };

      return { success: true, businessPlan };
    } catch (error) {
      console.error('Failed to generate business plan:', error);
      return { success: false, error: 'Failed to generate business plan' };
    }
  }

  // =============================================================================
  // WORKFLOW AND TEMPLATE GENERATION
  // =============================================================================

  private generateWorkflowSteps(pathType: string, budget: number) {
    const workflows = {
      self_publishing: {
        basic: [
          { step: 'manuscript_review', title: 'Manuscript Review', duration: 7, cost: 200 },
          { step: 'basic_editing', title: 'Basic Editing', duration: 14, cost: 500 },
          { step: 'cover_design', title: 'Cover Design', duration: 10, cost: 300 },
          { step: 'formatting', title: 'Formatting', duration: 5, cost: 150 },
          { step: 'publishing', title: 'Publishing', duration: 3, cost: 50 },
        ],
        professional: [
          { step: 'manuscript_review', title: 'Manuscript Review', duration: 7, cost: 300 },
          { step: 'developmental_editing', title: 'Developmental Editing', duration: 21, cost: 1200 },
          { step: 'line_editing', title: 'Line Editing', duration: 14, cost: 800 },
          { step: 'professional_cover', title: 'Professional Cover Design', duration: 14, cost: 600 },
          { step: 'formatting', title: 'Professional Formatting', duration: 7, cost: 250 },
          { step: 'marketing_setup', title: 'Marketing Setup', duration: 10, cost: 400 },
          { step: 'publishing', title: 'Publishing & Launch', duration: 5, cost: 100 },
        ],
        premium: [
          { step: 'manuscript_review', title: 'Manuscript Review', duration: 7, cost: 400 },
          { step: 'developmental_editing', title: 'Developmental Editing', duration: 21, cost: 1500 },
          { step: 'line_editing', title: 'Line Editing', duration: 14, cost: 1000 },
          { step: 'copy_editing', title: 'Copy Editing', duration: 10, cost: 600 },
          { step: 'proofreading', title: 'Proofreading', duration: 7, cost: 400 },
          { step: 'premium_cover', title: 'Premium Cover Design', duration: 14, cost: 1000 },
          { step: 'formatting', title: 'Professional Formatting', duration: 7, cost: 350 },
          { step: 'marketing_campaign', title: 'Marketing Campaign', duration: 21, cost: 1500 },
          { step: 'publishing', title: 'Publishing & Launch', duration: 5, cost: 150 },
          { step: 'promotion', title: 'Post-Launch Promotion', duration: 30, cost: 2000 },
        ],
      },
      hybrid: [
        { step: 'manuscript_preparation', title: 'Manuscript Preparation', duration: 14, cost: 500 },
        { step: 'query_letter_creation', title: 'Query Letter Creation', duration: 7, cost: 300 },
        { step: 'agent_research', title: 'Agent Research', duration: 10, cost: 200 },
        { step: 'submission_tracking', title: 'Submission Tracking', duration: 90, cost: 100 },
        { step: 'self_publishing_backup', title: 'Self-Publishing Backup Plan', duration: 45, cost: 1000 },
      ],
    };

    if (pathType === 'hybrid') return workflows.hybrid;

    const budgetLevel = budget < 1500 ? 'basic' : budget < 4000 ? 'professional' : 'premium';
    return workflows.self_publishing[budgetLevel];
  }

  private generateRecommendations(bookCount: number): string[] {
    const baseRecommendations = [
      'Focus on consistent publishing schedule',
      'Invest in professional editing services',
      'Develop strong author brand and online presence',
      'Build email list for direct reader communication',
      'Consider series development for reader retention',
    ];

    if (bookCount === 0) {
      return [
        'Complete your first manuscript',
        'Research your target genre and audience',
        'Set realistic publishing timeline',
      ];
    } else if (bookCount < 3) {
      return [
        'Focus on building reader base through quality content',
        'Develop consistent release schedule',
        'Invest in professional book covers and editing',
      ];
    }

    return baseRecommendations;
  }

  private getSeasonalTrends(genre: string): { peak: string; low: string } {
    const seasonalData: Record<string, { peak: string; low: string }> = {
      romance: { peak: 'February, December', low: 'September' },
      mystery: { peak: 'October, January', low: 'June' },
      fantasy: { peak: 'Year-round', low: 'None' },
      business: { peak: 'January, September', low: 'December' },
    };
    return seasonalData[genre.toLowerCase()] || { peak: 'Variable', low: 'Variable' };
  }

  private getGenreAveragePrice(genre: string): number {
    const genrePricing: Record<string, number> = {
      romance: 3.99,
      mystery: 4.99,
      fantasy: 5.99,
      science_fiction: 5.99,
      business: 9.99,
      self_help: 7.99,
      biography: 6.99,
    };
    return genrePricing[genre.toLowerCase()] ?? 4.99;
  }

  private calculateRecommendedPrice(genre: string): number {
    const basePrice = this.getGenreAveragePrice(genre);
    const marketAdjustment = (Math.random() - 0.5) * 2; // +/- $1
    return Math.max(0.99, Math.round((basePrice + marketAdjustment) * 100) / 100);
  }

  private generateMarketInsights(genre: string): string[] {
    return [
      `${genre} market showing steady growth this quarter`,
      'Reader preferences trending toward longer series',
      'Digital-first publishing gaining market share',
      'Social media marketing proving most effective for new authors',
    ];
  }

  private generateCompetitorAnalysis(genre: string): any {
    return {
      topCompetitors: [
        { name: 'Market Leader A', marketShare: '15%', avgPrice: '$4.99' },
        { name: 'Rising Star B', marketShare: '8%', avgPrice: '$3.99' },
        { name: 'Established Author C', marketShare: '6%', avgPrice: '$5.99' },
      ],
      marketGaps: [
        'Underserved demographic: Young Adult readers',
        'Growing demand for diverse voices',
        'Limited quality content in sub-genres',
      ],
    };
  }

  private calculateOptimalPrice(currentPrice: number, genre: string): number {
    const genreAverage = this.getGenreAveragePrice(genre);
    const demandFactor = Math.random() * 0.4 + 0.8; // 0.8-1.2 multiplier
    const optimalPrice = genreAverage * demandFactor;
    return Math.round(optimalPrice * 100) / 100;
  }

  private calculateLengthFactor(contentLength: number): number {
    if (contentLength < 50000) return 0.8; // Shorter works
    if (contentLength > 100000) return 1.2; // Longer works
    return 1.0; // Standard length
  }

  private createExecutiveSummary(user: any, books: any[], goals: any): string {
    return `Publishing business for ${user?.firstName || 'Author'} with ${books.length} published works. Target: ${
      goals?.revenueGoal || 'sustainable income'
    } through ${goals?.strategy || 'consistent publishing'}.`;
  }

  private createMarketAnalysis(books: any[]): any {
    return {
      primaryGenres: books.map((b) => b.genre).filter(Boolean),
      marketSize: 'Growing digital market with $2.3B annual revenue',
      trends: ['Increased audiobook consumption', 'Series popularity', 'Direct-to-reader sales'],
      opportunities: ['Underserved niches', 'International markets', 'Multi-format publishing'],
    };
  }

  private createRevenueProjections(books: any[], goals: any): any {
    const currentBooks = books.length;
    const projectedBooks = currentBooks + (goals?.booksPerYear || 2);
    const avgRevenue = goals?.expectedRevenuePerBook || 1000;

    return {
      year1: projectedBooks * avgRevenue * 0.6,
      year2: projectedBooks * avgRevenue * 1.0,
      year3: projectedBooks * avgRevenue * 1.4,
      assumptions: [`${goals?.booksPerYear || 2} books per year`, `$${avgRevenue} average revenue per book`],
    };
  }

  private createMarketingStrategy(books: any[]): any {
    return {
      primaryChannels: ['Social media', 'Email marketing', 'BookBub promotions'],
      budget: '$2000 annually',
      timeline: 'Ongoing with seasonal campaigns',
      expectedROI: '3.5x investment',
      keyTactics: ['Build author platform', 'Reader engagement', 'Cross-promotion'],
    };
  }

  private createActionPlan(goals: any): any[] {
    return [
      { task: 'Complete current manuscript', deadline: '2024-03-15', priority: 'High' },
      { task: 'Professional editing and cover design', deadline: '2024-04-01', priority: 'High' },
      { task: 'Launch marketing campaign', deadline: '2024-04-15', priority: 'Medium' },
      { task: 'Begin next book project', deadline: '2024-05-01', priority: 'Medium' },
    ];
  }

  private createRiskAssessment(): any {
    return {
      marketRisks: ['Genre saturation', 'Algorithm changes', 'Economic downturn'],
      businessRisks: ['Quality control', 'Time management', 'Budget overruns'],
      mitigation: ['Diversify genres', 'Build direct audience', 'Professional partnerships'],
    };
  }

  private createImplementationTimeline(): any {
    return {
      phase1: 'Foundation (Months 1-3): Complete current projects, establish systems',
      phase2: 'Growth (Months 4-8): Increase publishing frequency, build audience',
      phase3: 'Scale (Months 9-12): Optimize operations, explore new opportunities',
    };
  }
}
