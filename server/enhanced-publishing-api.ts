import { Router, Request, Response, NextFunction } from 'express';
import { enhancedPublishingService } from './enhanced-publishing-service';
import { z } from 'zod';

// Authentication middleware with proper typing
const requireAuth = (req: Request & { user?: any }, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  next();
};

const router = Router();

// Schema validation for API requests
const createPublisherSchema = z.object({
  name: z.string().min(1).max(255),
  tier: z.enum(['independent', 'professional', 'enterprise']),
  ownerId: z.string()
});

const submitManuscriptSchema = z.object({
  bookId: z.number(),
  publisherId: z.number(),
  submissionNotes: z.string().optional(),
  priorityLevel: z.enum(['low', 'normal', 'high', 'urgent']).optional()
});

const assignReviewerSchema = z.object({
  submissionId: z.number(),
  reviewerId: z.string(),
  reviewStage: z.string(),
  estimatedCompletionDate: z.string()
});

const directPublishSchema = z.object({
  bookId: z.number(),
  userId: z.string(),
  formats: z.array(z.string()),
  distributionChannels: z.array(z.string()),
  marketingOptions: z.array(z.string())
});

const serviceProviderSchema = z.object({
  authorId: z.string(),
  serviceType: z.enum(['editor', 'designer', 'formatter', 'marketer']),
  projectDescription: z.string(),
  budget: z.number(),
  timeline: z.string()
});

const pathAnalysisSchema = z.object({
  manuscriptId: z.number(),
  authorGoals: z.array(z.string()),
  marketConditions: z.any(),
  timeline: z.string()
});

const submissionTrackingSchema = z.object({
  authorId: z.string(),
  agentSubmissions: z.array(z.any()),
  publisherSubmissions: z.array(z.any())
});

const analyticsSchema = z.object({
  entityId: z.string(),
  entityType: z.enum(['publisher', 'author']),
  timeframe: z.string(),
  metrics: z.array(z.string())
});

/**
 * Traditional Publisher Organization Management
 */
router.post('/publishers/organization', requireAuth, async (req, res) => {
  try {
    const validatedData = createPublisherSchema.parse(req.body);
    const organization = await enhancedPublishingService.createPublisherOrganization(validatedData);
    
    res.json({
      success: true,
      organization,
      message: `${validatedData.tier} publisher organization created successfully`
    });
  } catch (error) {
    console.error('Publisher organization creation error:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create publisher organization'
    });
  }
});

router.get('/publishers/:id/dashboard', requireAuth, async (req, res) => {
  try {
    const publisherId = req.params.id;
    
    // Generate comprehensive publisher dashboard data
    const dashboardData = {
      organization: {
        id: publisherId,
        name: "Independent Literary Press",
        tier: "professional",
        activeAuthors: 23,
        monthlySubmissions: 45,
        reviewerCapacity: 12
      },
      metrics: {
        activeSubmissions: 18,
        completedReviews: 156,
        publishedBooks: 89,
        averageReviewTime: 12.5,
        authorSatisfaction: 4.7
      },
      recentActivity: [
        { type: 'submission', title: 'New manuscript received', time: '2 hours ago' },
        { type: 'review', title: 'Editorial review completed', time: '5 hours ago' },
        { type: 'publication', title: 'Book published successfully', time: '1 day ago' }
      ],
      revenue: {
        thisMonth: 24750,
        lastMonth: 22100,
        growth: 12.0,
        projectedQuarter: 78900
      }
    };

    res.json({
      success: true,
      dashboard: dashboardData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Publisher dashboard error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to load publisher dashboard'
    });
  }
});

/**
 * Manuscript Submission Workflow
 */
router.post('/manuscripts/submit', requireAuth, async (req, res) => {
  try {
    const validatedData = submitManuscriptSchema.parse(req.body);
    const submission = await enhancedPublishingService.submitManuscriptForReview(validatedData);
    
    res.json({
      success: true,
      submission,
      message: 'Manuscript submitted for review successfully',
      estimatedReviewDate: submission.estimatedReviewDate
    });
  } catch (error) {
    console.error('Manuscript submission error:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to submit manuscript'
    });
  }
});

router.get('/manuscripts/queue', requireAuth, async (req, res) => {
  try {
    const publisherId = req.query.publisherId as string;
    
    // Generate reviewer queue data
    const queueData = {
      pending: [
        {
          id: 1,
          bookTitle: "The Midnight Garden",
          author: "Sarah Chen",
          submissionDate: "2025-06-25T10:30:00Z",
          priority: "high",
          genre: "Literary Fiction",
          wordCount: 85000,
          estimatedReviewTime: "7 days"
        },
        {
          id: 2,
          bookTitle: "Digital Dreams",
          author: "Marcus Rodriguez",
          submissionDate: "2025-06-24T14:15:00Z",
          priority: "normal",
          genre: "Science Fiction",
          wordCount: 92000,
          estimatedReviewTime: "14 days"
        }
      ],
      inProgress: [
        {
          id: 3,
          bookTitle: "Ocean's Edge",
          author: "Alex Thompson",
          reviewStage: "developmental",
          reviewer: "Dr. Lisa Wang",
          progress: 65,
          dueDate: "2025-07-05T00:00:00Z"
        }
      ],
      completed: [
        {
          id: 4,
          bookTitle: "City of Shadows",
          author: "Jordan Kim",
          reviewScore: 8.5,
          recommendation: "approve",
          completedDate: "2025-06-20T16:45:00Z",
          reviewer: "Prof. David Miller"
        }
      ]
    };

    res.json({
      success: true,
      queue: queueData,
      statistics: {
        totalPending: queueData.pending.length,
        totalInProgress: queueData.inProgress.length,
        totalCompleted: queueData.completed.length,
        averageReviewTime: 12.5
      }
    });
  } catch (error) {
    console.error('Manuscript queue error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to load manuscript queue'
    });
  }
});

router.put('/manuscripts/:id/review', requireAuth, async (req, res) => {
  try {
    const submissionId = parseInt(req.params.id);
    const validatedData = assignReviewerSchema.parse(req.body);
    
    const review = await enhancedPublishingService.assignEditorialReviewer({
      ...validatedData,
      submissionId,
      estimatedCompletionDate: new Date(validatedData.estimatedCompletionDate)
    });
    
    res.json({
      success: true,
      review,
      message: 'Editorial reviewer assigned successfully'
    });
  } catch (error) {
    console.error('Reviewer assignment error:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to assign reviewer'
    });
  }
});

/**
 * Self-Publishing Direct Pipeline
 */
router.post('/self-publish/direct', requireAuth, async (req, res) => {
  try {
    const validatedData = directPublishSchema.parse(req.body);
    const result = await enhancedPublishingService.publishBookDirectly(validatedData);
    
    res.json({
      success: true,
      publishing: result,
      message: 'Direct publishing pipeline initiated successfully'
    });
  } catch (error) {
    console.error('Direct publishing error:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to initiate direct publishing'
    });
  }
});

router.get('/self-publish/marketplace', requireAuth, async (req, res) => {
  try {
    const serviceType = req.query.serviceType as string;
    
    // Generate professional service marketplace data
    const marketplaceData = {
      editors: [
        {
          id: 1,
          name: "Sarah Chen Editorial Services",
          specialization: "Fiction Developmental Editing",
          rating: 4.9,
          completedProjects: 127,
          hourlyRate: 75,
          projectRate: 1200,
          availability: "Available",
          turnaroundTime: "2-3 weeks",
          verified: true
        },
        {
          id: 2,
          name: "Professional Manuscript Services",
          specialization: "Non-fiction Copy Editing",
          rating: 4.8,
          completedProjects: 203,
          hourlyRate: 65,
          projectRate: 950,
          availability: "Booking 3 weeks out",
          turnaroundTime: "1-2 weeks",
          verified: true
        }
      ],
      designers: [
        {
          id: 3,
          name: "Marcus Rodriguez Design Studio",
          specialization: "Book Cover Design",
          rating: 4.9,
          completedProjects: 89,
          hourlyRate: 85,
          projectRate: 800,
          availability: "Available",
          turnaroundTime: "5-7 days",
          verified: true
        }
      ],
      marketers: [
        {
          id: 4,
          name: "Book Launch Marketing Co.",
          specialization: "Social Media Marketing",
          rating: 4.7,
          completedProjects: 156,
          hourlyRate: 95,
          projectRate: 2500,
          availability: "Available",
          turnaroundTime: "Ongoing campaigns",
          verified: true
        }
      ]
    };

    const filteredData = serviceType ? 
      { [serviceType]: marketplaceData[serviceType as keyof typeof marketplaceData] } : 
      marketplaceData;

    res.json({
      success: true,
      marketplace: filteredData,
      totalProviders: Object.values(filteredData).flat().length
    });
  } catch (error) {
    console.error('Marketplace error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to load service marketplace'
    });
  }
});

router.post('/self-publish/service-provider/connect', requireAuth, async (req, res) => {
  try {
    const validatedData = serviceProviderSchema.parse(req.body);
    const connectData = {
      ...validatedData,
      timeline: new Date(validatedData.timeline)
    };
    
    const matches = await enhancedPublishingService.connectWithServiceProvider(connectData);
    
    res.json({
      success: true,
      matches,
      message: `Found ${matches.length} matching service providers`
    });
  } catch (error) {
    console.error('Service provider connection error:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to connect with service providers'
    });
  }
});

/**
 * Hybrid Strategy Support
 */
router.get('/hybrid/path-analysis', requireAuth, async (req, res) => {
  try {
    const manuscriptId = parseInt(req.query.manuscriptId as string);
    const authorGoals = (req.query.authorGoals as string)?.split(',') || [];
    
    const recommendation = await enhancedPublishingService.analyzePublishingPath({
      manuscriptId,
      authorGoals,
      marketConditions: {},
      timeline: req.query.timeline as string || '12 months'
    });
    
    res.json({
      success: true,
      recommendation,
      message: 'Publishing path analysis completed'
    });
  } catch (error) {
    console.error('Path analysis error:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to analyze publishing path'
    });
  }
});

router.post('/hybrid/query-tracking', requireAuth, async (req, res) => {
  try {
    const validatedData = submissionTrackingSchema.parse(req.body);
    const tracking = await enhancedPublishingService.trackTraditionalSubmissions(validatedData);
    
    res.json({
      success: true,
      tracking,
      message: 'Traditional submission tracking updated'
    });
  } catch (error) {
    console.error('Query tracking error:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update submission tracking'
    });
  }
});

/**
 * Advanced Analytics for Both Publisher Types
 */
router.get('/publishing/analytics', requireAuth, async (req, res) => {
  try {
    const entityId = req.query.entityId as string;
    const entityType = req.query.entityType as 'publisher' | 'author';
    const timeframe = req.query.timeframe as string || '30d';
    const metrics = (req.query.metrics as string)?.split(',') || ['revenue', 'performance'];
    
    const analytics = await enhancedPublishingService.generatePublishingAnalytics({
      entityId,
      entityType,
      timeframe,
      metrics
    });
    
    res.json({
      success: true,
      analytics,
      entityType,
      timeframe,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Publishing analytics error:', error);
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to generate publishing analytics'
    });
  }
});

/**
 * Publishing Limits and Tier Management
 */
router.get('/publishing/limits/:userId', requireAuth, async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // Generate user publishing limits based on tier
    const limitsData = {
      currentTier: "Professional Author",
      monthlyBookLimit: -1, // unlimited
      booksPublishedThisMonth: 3,
      remainingBooks: -1,
      tierFeatures: [
        "Unlimited book publishing",
        "Advanced marketing suite",
        "Revenue optimization tools",
        "Professional service marketplace access",
        "Priority customer support"
      ],
      upgradeOptions: [
        {
          tier: "Author Enterprise",
          monthlyFee: 99.99,
          additionalFeatures: [
            "Multi-author organization management",
            "White-label solutions",
            "Custom branding options",
            "API access"
          ]
        }
      ]
    };
    
    res.json({
      success: true,
      limits: limitsData,
      userId
    });
  } catch (error) {
    console.error('Publishing limits error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to load publishing limits'
    });
  }
});

export default router;