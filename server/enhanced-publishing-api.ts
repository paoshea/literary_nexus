import { Router } from 'express';
import { EnhancedPublishingService } from './enhanced-publishing-service';
import { DatabaseStorage } from './storage';
import { z } from 'zod';

// Enhanced Publishing API Routes for Dual-Path Publishing Ecosystem
export function createEnhancedPublishingAPI(storage: DatabaseStorage): Router {
  const router = Router();
  const publishingService = new EnhancedPublishingService(storage);

  // =============================================================================
  // TRADITIONAL PUBLISHER ORGANIZATION ENDPOINTS
  // =============================================================================

  // Create Publisher Organization
  router.post('/publisher/organizations', async (req, res) => {
    try {
      const createOrgSchema = z.object({
        name: z.string().min(1),
        tier: z.enum(['independent', 'professional', 'enterprise']),
        ownerId: z.string(),
        monthlyFee: z.number().positive(),
        authorLimit: z.number().optional(),
        reviewerLimit: z.number().optional(),
        submissionLimit: z.number().optional(),
      });

      const data = createOrgSchema.parse(req.body);
      const result = await publishingService.createPublisherOrganization(data);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid request data' });
    }
  });

  // Get Publisher Dashboard
  router.get('/publisher/organizations/:id/dashboard', async (req, res) => {
    try {
      const publisherId = parseInt(req.params.id);
      const result = await publishingService.getPublisherDashboard(publisherId);

      if (result.success) {
        res.json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to load dashboard' });
    }
  });

  // Add Author to Publisher
  router.post('/publisher/organizations/:id/authors', async (req, res) => {
    try {
      const publisherId = parseInt(req.params.id);
      const addAuthorSchema = z.object({
        authorId: z.string(),
        contractType: z.enum(['traditional', 'hybrid', 'service']),
        royaltyRate: z.number().optional(),
        advanceAmount: z.number().optional(),
        territoryRights: z.array(z.string()).optional(),
        genres: z.array(z.string()).optional(),
        exclusivity: z.boolean().optional(),
      });

      const data = addAuthorSchema.parse(req.body);
      const result = await publishingService.addAuthorToPublisher({
        ...data,
        publisherId,
      });

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid request data' });
    }
  });

  // =============================================================================
  // SELF-PUBLISHING PROJECT MANAGEMENT ENDPOINTS
  // =============================================================================

  // Create Self-Publishing Project
  router.post('/self-publishing/projects', async (req, res) => {
    try {
      const createProjectSchema = z.object({
        userId: z.string(),
        bookId: z.number().optional(),
        pathType: z.enum(['self_publishing', 'hybrid']),
        budget: z.number().min(0),
        timeline: z.any(),
        marketingPlan: z.any().optional(),
      });

      const data = createProjectSchema.parse(req.body);
      const result = await publishingService.createSelfPublishingProject({
        ...data,
        timeline: data.timeline || {}
      });

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid request data' });
    }
  });

  // Find Service Providers
  router.get('/self-publishing/service-providers', async (req, res) => {
    try {
      const findProvidersSchema = z.object({
        serviceType: z.enum(['editor', 'designer', 'formatter', 'marketer']),
        genre: z.string().optional(),
        budget: z.number().optional(),
        timeline: z.number().optional(),
        language: z.string().optional(),
      });

      const criteria = findProvidersSchema.parse(req.query);
      const result = await publishingService.findServiceProviders(criteria);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid search criteria' });
    }
  });

  // Book Service
  router.post('/self-publishing/service-bookings', async (req, res) => {
    try {
      const bookServiceSchema = z.object({
        projectId: z.number(),
        providerId: z.number(),
        clientId: z.string(),
        serviceType: z.string(),
        description: z.string(),
        deadline: z.string().transform(str => new Date(str)),
        requirements: z.any(),
      });

      const data = bookServiceSchema.parse(req.body);
      const result = await publishingService.bookService({
        ...data,
        requirements: data.requirements || {}
      });

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid booking data' });
    }
  });

  // =============================================================================
  // TRADITIONAL PUBLISHING SUPPORT ENDPOINTS
  // =============================================================================

  // Create Query Letter
  router.post('/traditional-publishing/query-letters', async (req, res) => {
    try {
      const createQuerySchema = z.object({
        userId: z.string(),
        bookId: z.number().optional(),
        title: z.string(),
        content: z.string(),
        genre: z.string(),
        wordCount: z.number(),
        targetAudience: z.string(),
        comparableBooks: z.array(z.string()).optional(),
        hook: z.string().optional(),
        synopsis: z.string().optional(),
        authorBio: z.string().optional(),
      });

      const data = createQuerySchema.parse(req.body);
      const result = await publishingService.createQueryLetter(data);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid query letter data' });
    }
  });

  // Find Literary Agents
  router.get('/traditional-publishing/literary-agents', async (req, res) => {
    try {
      const findAgentsSchema = z.object({
        genres: z.string().transform(str => str.split(',')),
        openToSubmissions: z.string().optional().transform(str => str === 'true'),
        recentSales: z.string().optional().transform(str => str === 'true'),
      });

      const criteria = findAgentsSchema.parse(req.query);
      const result = await publishingService.findLiteraryAgents(criteria);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid search criteria' });
    }
  });

  // Submit Query
  router.post('/traditional-publishing/query-submissions', async (req, res) => {
    try {
      const submitQuerySchema = z.object({
        userId: z.string(),
        queryLetterId: z.number(),
        agentId: z.number().optional(),
        publisherName: z.string().optional(),
        documents: z.array(z.any()),
        notes: z.string().optional(),
      });

      const data = submitQuerySchema.parse(req.body);
      const result = await publishingService.submitQuery(data);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid submission data' });
    }
  });

  // =============================================================================
  // MARKET INTELLIGENCE ENDPOINTS
  // =============================================================================

  // Get Market Intelligence
  router.get('/market-intelligence/:genre', async (req, res) => {
    try {
      const { genre } = req.params;
      const { subgenre } = req.query;
      
      const result = await publishingService.getMarketIntelligence(
        genre, 
        subgenre as string
      );

      if (result.success) {
        res.json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to get market intelligence' });
    }
  });

  // Get Publishing Analytics
  router.get('/analytics/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const timeframe = req.query.timeframe as 'week' | 'month' | 'quarter' | 'year' || 'month';
      
      const result = await publishingService.getPublishingAnalytics(userId, timeframe);

      if (result.success) {
        res.json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to get analytics' });
    }
  });

  // =============================================================================
  // REVENUE OPTIMIZATION ENDPOINTS
  // =============================================================================

  // Optimize Pricing
  router.post('/revenue-optimization/pricing/:bookId', async (req, res) => {
    try {
      const bookId = parseInt(req.params.bookId);
      const { currentPrice } = req.body;

      const result = await publishingService.optimizePricing(bookId, currentPrice);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to optimize pricing' });
    }
  });

  // Generate Business Plan
  router.post('/business-intelligence/business-plan/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      const { goals } = req.body;

      const result = await publishingService.generateBusinessPlan(userId, goals);

      if (result.success) {
        res.json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to generate business plan' });
    }
  });

  // =============================================================================
  // SUBSCRIPTION AND PLAN MANAGEMENT ENDPOINTS
  // =============================================================================

  // Get Self-Publishing Plans
  router.get('/self-publishing/plans', async (req, res) => {
    try {
      const plans = await storage.getSelfPublishingPlans();
      res.json({ success: true, plans });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to get plans' });
    }
  });

  // Create Self-Publishing Subscription
  router.post('/self-publishing/subscriptions', async (req, res) => {
    try {
      const createSubSchema = z.object({
        userId: z.string(),
        planId: z.number(),
        stripeSubscriptionId: z.string().optional(),
        status: z.string(),
        currentPeriodStart: z.string().transform(str => new Date(str)),
        currentPeriodEnd: z.string().transform(str => new Date(str)),
      });

      const data = createSubSchema.parse(req.body);
      const subscription = await storage.createSelfPublishingSubscription(data);
      
      res.json({ success: true, subscription });
    } catch (error) {
      res.status(400).json({ success: false, error: 'Invalid subscription data' });
    }
  });

  // Get User Publishing Dashboard
  router.get('/dashboard/:userId', async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Get user's publishing projects, subscriptions, and analytics
      const projects = await storage.getUserPublishingProjects(userId);
      const subscription = await storage.getSelfPublishingSubscription(userId);
      const analytics = await publishingService.getPublishingAnalytics(userId, 'month');
      
      const recentActivity = (projects || []).slice(0, 5).map((p: any) => ({
        id: p.id,
        type: p.status === 'published' ? 'published' : p.status === 'in_review' ? 'review' : 'draft',
        title: p.title || 'Untitled Project',
        description: p.status === 'published'
          ? `"${p.title}" was published`
          : p.status === 'in_review'
          ? `"${p.title}" is under review`
          : `"${p.title}" draft updated`,
        timestamp: p.updatedAt || p.createdAt || new Date().toISOString(),
        status: p.status || 'draft',
      }));

      const dashboard = {
        projects: projects || [],
        subscription: subscription || null,
        analytics: analytics.success ? analytics.analytics : null,
        recentActivity,
      };

      res.json({ success: true, dashboard });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to load dashboard' });
    }
  });

  // =============================================================================
  // WORKFLOW TEMPLATE ENDPOINTS
  // =============================================================================

  // Get Publishing Workflow Templates
  router.get('/workflows/templates', async (req, res) => {
    try {
      const { pathType, budget } = req.query;
      
      const templates = {
        self_publishing: {
          basic: [
            { step: 'manuscript_review', title: 'Manuscript Review', duration: 7 },
            { step: 'basic_editing', title: 'Basic Editing', duration: 14 },
            { step: 'cover_design', title: 'Cover Design', duration: 10 },
            { step: 'formatting', title: 'Formatting', duration: 5 },
            { step: 'publishing', title: 'Publishing', duration: 3 },
          ],
          professional: [
            { step: 'manuscript_review', title: 'Manuscript Review', duration: 7 },
            { step: 'developmental_editing', title: 'Developmental Editing', duration: 21 },
            { step: 'line_editing', title: 'Line Editing', duration: 14 },
            { step: 'professional_cover', title: 'Professional Cover Design', duration: 14 },
            { step: 'formatting', title: 'Professional Formatting', duration: 7 },
            { step: 'marketing_setup', title: 'Marketing Setup', duration: 10 },
            { step: 'publishing', title: 'Publishing & Launch', duration: 5 },
          ],
          premium: [
            { step: 'manuscript_review', title: 'Manuscript Review', duration: 7 },
            { step: 'developmental_editing', title: 'Developmental Editing', duration: 21 },
            { step: 'line_editing', title: 'Line Editing', duration: 14 },
            { step: 'copy_editing', title: 'Copy Editing', duration: 10 },
            { step: 'proofreading', title: 'Proofreading', duration: 7 },
            { step: 'premium_cover', title: 'Premium Cover Design', duration: 14 },
            { step: 'formatting', title: 'Professional Formatting', duration: 7 },
            { step: 'marketing_campaign', title: 'Marketing Campaign', duration: 21 },
            { step: 'publishing', title: 'Publishing & Launch', duration: 5 },
            { step: 'promotion', title: 'Post-Launch Promotion', duration: 30 },
          ],
        },
        traditional: [
          { step: 'manuscript_preparation', title: 'Manuscript Preparation', duration: 14 },
          { step: 'query_letter_creation', title: 'Query Letter Creation', duration: 7 },
          { step: 'agent_research', title: 'Agent Research', duration: 10 },
          { step: 'submission_tracking', title: 'Submission Tracking', duration: 90 },
          { step: 'response_management', title: 'Response Management', duration: 30 },
        ],
        hybrid: [
          { step: 'manuscript_preparation', title: 'Manuscript Preparation', duration: 14 },
          { step: 'dual_path_setup', title: 'Dual Path Setup', duration: 7 },
          { step: 'traditional_submissions', title: 'Traditional Submissions', duration: 90 },
          { step: 'self_publishing_backup', title: 'Self-Publishing Backup', duration: 45 },
          { step: 'strategy_evaluation', title: 'Strategy Evaluation', duration: 30 },
        ],
      };

      const selectedTemplate = templates[pathType as keyof typeof templates] || templates.self_publishing.basic;
      
      res.json({ success: true, template: selectedTemplate });
    } catch (error) {
      res.status(500).json({ success: false, error: 'Failed to get workflow templates' });
    }
  });

  return router;
}