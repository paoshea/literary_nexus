import { Router, Request, Response } from 'express';
import { marketplaceService, type ContentType, type AccessModel } from '../services/marketplace-service';
import { isAuthenticated } from '../middleware/auth';
import { z } from 'zod';
import Stripe from 'stripe';
import { aiCreditService } from '../services/ai-credit-service';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

const router = Router();

const createCreatorSchema = z.object({
  displayName: z.string().min(2).max(50),
  bio: z.string().max(500).optional(),
});

const createItemSchema = z.object({
  title: z.string().min(3).max(200),
  summary: z.string().min(10).max(500),
  description: z.string().max(5000).optional(),
  contentType: z.enum(['prompt', 'template', 'persona', 'workflow', 'bundle']),
  accessModel: z.enum(['one_time', 'subscription', 'credit', 'free_preview']).optional(),
  basePrice: z.string().optional(),
  creditCost: z.number().min(0).optional(),
  coverImageUrl: z.string().url().optional(),
  previewContent: z.string().max(2000).optional(),
  aiProvider: z.string().optional(),
  tierAccess: z.array(z.string()).optional(),
});

const updateItemSchema = createItemSchema.partial();

const createVersionSchema = z.object({
  versionNumber: z.string().regex(/^\d+\.\d+\.\d+$/, 'Version must be in format X.Y.Z'),
  payload: z.record(z.any()),
  changelog: z.string().max(1000).optional(),
  previewSample: z.string().max(2000).optional(),
});

const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().max(200).optional(),
  body: z.string().max(2000).optional(),
});

const searchSchema = z.object({
  query: z.string().optional(),
  contentType: z.enum(['prompt', 'template', 'persona', 'workflow', 'bundle']).optional(),
  categoryId: z.coerce.number().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  minRating: z.coerce.number().optional(),
  creatorId: z.coerce.number().optional(),
  accessModel: z.enum(['one_time', 'subscription', 'credit', 'free_preview']).optional(),
  sortBy: z.enum(['newest', 'popular', 'rating', 'price_low', 'price_high']).optional(),
  limit: z.coerce.number().min(1).max(100).optional(),
  offset: z.coerce.number().min(0).optional(),
});

router.get('/items', async (req: Request, res: Response) => {
  try {
    const params = searchSchema.parse(req.query);
    const result = await marketplaceService.searchItems({
      ...params,
      status: 'published',
    });
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/items/featured', async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    const items = await marketplaceService.getFeaturedItems(limit);
    res.json({ items });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/items/popular', async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    const items = await marketplaceService.getPopularItems(limit);
    res.json({ items });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/items/recent', async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    const items = await marketplaceService.getRecentItems(limit);
    res.json({ items });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/items/:slug', async (req: Request, res: Response) => {
  try {
    const item = await marketplaceService.getItemBySlug(req.params.slug);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    await marketplaceService.recordView(item.id);
    
    const creator = await marketplaceService.getCreatorById(item.creatorId);
    const reviews = await marketplaceService.getItemReviews(item.id, 5);
    const versions = await marketplaceService.getItemVersions(item.id);
    
    res.json({ 
      item, 
      creator,
      reviews,
      currentVersion: versions[0] || null,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/items/:id/access', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const itemId = parseInt(req.params.id);
    const userId = (req.user as any).id;
    
    const hasAccess = await marketplaceService.hasAccess(userId, itemId);
    const eligibility = await marketplaceService.checkPurchaseEligibility(userId, itemId);
    
    res.json({ hasAccess, eligibility });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/items/:id/reviews', async (req: Request, res: Response) => {
  try {
    const itemId = parseInt(req.params.id);
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = parseInt(req.query.offset as string) || 0;
    
    const reviews = await marketplaceService.getItemReviews(itemId, limit, offset);
    res.json({ reviews });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/categories', async (req: Request, res: Response) => {
  try {
    const categories = await marketplaceService.getCategories();
    res.json({ categories });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/creators/:id', async (req: Request, res: Response) => {
  try {
    const creatorId = parseInt(req.params.id);
    const creator = await marketplaceService.getCreatorById(creatorId);
    
    if (!creator) {
      return res.status(404).json({ error: 'Creator not found' });
    }
    
    const { items } = await marketplaceService.searchItems({
      creatorId,
      status: 'published',
      limit: 20,
    });
    
    res.json({ creator, items });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/me/creator', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const creator = await marketplaceService.getCreatorByUserId(userId);
    res.json({ creator });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/me/creator', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const data = createCreatorSchema.parse(req.body);
    
    const creator = await marketplaceService.createCreatorProfile(
      userId,
      data.displayName,
      data.bio
    );
    
    res.status(201).json({ creator });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.patch('/me/creator', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const creator = await marketplaceService.getCreatorByUserId(userId);
    
    if (!creator) {
      return res.status(404).json({ error: 'Creator profile not found' });
    }
    
    const updates = createCreatorSchema.partial().parse(req.body);
    const updated = await marketplaceService.updateCreatorProfile(creator.id, updates);
    
    res.json({ creator: updated });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/me/items', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const creator = await marketplaceService.getCreatorByUserId(userId);
    
    if (!creator) {
      return res.status(404).json({ error: 'Creator profile not found' });
    }
    
    const status = req.query.status as string | undefined;
    const items = await marketplaceService.getCreatorItems(
      creator.id, 
      status as any
    );
    
    res.json({ items });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/me/items', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const creator = await marketplaceService.getCreatorByUserId(userId);
    
    if (!creator) {
      return res.status(404).json({ error: 'You must create a creator profile first' });
    }
    
    const data = createItemSchema.parse(req.body);
    const item = await marketplaceService.createItem(creator.id, data);
    
    res.status(201).json({ item });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.patch('/me/items/:id', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const itemId = parseInt(req.params.id);
    
    const creator = await marketplaceService.getCreatorByUserId(userId);
    if (!creator) {
      return res.status(404).json({ error: 'Creator profile not found' });
    }
    
    const item = await marketplaceService.getItemById(itemId);
    if (!item || item.creatorId !== creator.id) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const updates = updateItemSchema.parse(req.body);
    const updated = await marketplaceService.updateItem(itemId, updates);
    
    res.json({ item: updated });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/me/items/:id/versions', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const itemId = parseInt(req.params.id);
    
    const creator = await marketplaceService.getCreatorByUserId(userId);
    if (!creator) {
      return res.status(404).json({ error: 'Creator profile not found' });
    }
    
    const item = await marketplaceService.getItemById(itemId);
    if (!item || item.creatorId !== creator.id) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const data = createVersionSchema.parse(req.body);
    const version = await marketplaceService.createVersion(
      itemId,
      userId,
      data.versionNumber,
      data.payload,
      data.changelog,
      data.previewSample
    );
    
    res.status(201).json({ version });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/me/items/:id/submit', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const itemId = parseInt(req.params.id);
    
    const creator = await marketplaceService.getCreatorByUserId(userId);
    if (!creator) {
      return res.status(404).json({ error: 'Creator profile not found' });
    }
    
    const item = await marketplaceService.getItemById(itemId);
    if (!item || item.creatorId !== creator.id) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const updated = await marketplaceService.submitForReview(itemId);
    res.json({ item: updated });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/me/analytics', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const creator = await marketplaceService.getCreatorByUserId(userId);
    
    if (!creator) {
      return res.status(404).json({ error: 'Creator profile not found' });
    }
    
    const analytics = await marketplaceService.getCreatorAnalytics(creator.id);
    res.json({ analytics });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/me/purchases', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const purchases = await marketplaceService.getUserPurchases(userId);
    res.json({ purchases });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/me/favorites', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const favorites = await marketplaceService.getUserFavorites(userId);
    res.json({ favorites });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/items/:id/favorite', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const itemId = parseInt(req.params.id);
    
    const isFavorited = await marketplaceService.toggleFavorite(userId, itemId);
    res.json({ isFavorited });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/items/:id/review', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const itemId = parseInt(req.params.id);
    const data = createReviewSchema.parse(req.body);
    
    const review = await marketplaceService.createReview(
      userId,
      itemId,
      data.rating,
      data.title,
      data.body
    );
    
    res.status(201).json({ review });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/creators/:id/follow', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const creatorId = parseInt(req.params.id);
    
    const isFollowing = await marketplaceService.toggleFollow(userId, creatorId);
    res.json({ isFollowing });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/items/:id/purchase', isAuthenticated,
  (_req, res) => res.status(501).json({ status: 'coming_soon', message: 'Purchasing is coming soon. Browsing remains available.' }),
  async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const user = req.user as any;
    const itemId = parseInt(req.params.id);
    const { purchaseType } = req.body;
    
    const eligibility = await marketplaceService.checkPurchaseEligibility(userId, itemId);
    if (!eligibility.eligible) {
      return res.status(400).json({ error: eligibility.reason });
    }
    
    const item = await marketplaceService.getItemById(itemId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const accessModel = purchaseType || item.accessModel;
    
    if (accessModel === 'free_preview') {
      const purchase = await marketplaceService.recordPurchase(userId, itemId, 'one_time' as const, 0, 0);
      return res.status(201).json({ purchase, success: true });
    }
    
    if (accessModel === 'credit') {
      const creditCost = item.creditCost || 0;
      if (creditCost > 0) {
        const creditResult = await aiCreditService.consumeAICredit(
          userId,
          'marketplace_purchase',
          'item_purchase',
          { cost: creditCost }
        );
        
        if (!creditResult.success) {
          return res.status(400).json({ error: creditResult.message || 'Insufficient AI credits' });
        }
      }
      
      const purchase = await marketplaceService.recordPurchase(userId, itemId, 'credit', 0, creditCost);
      return res.status(201).json({ purchase, success: true, creditsUsed: creditCost });
    }
    
    if (accessModel === 'one_time' || accessModel === 'subscription') {
      const priceCents = Math.round(Number(item.basePrice) * 100);
      
      if (priceCents > 0) {
        let customerId = user.stripeCustomerId;
        if (!customerId) {
          const customer = await stripe.customers.create({
            email: user.email || undefined,
            metadata: { userId }
          });
          customerId = customer.id;
        }
        
        const paymentIntent = await stripe.paymentIntents.create({
          amount: priceCents,
          currency: 'usd',
          customer: customerId,
          metadata: {
            userId,
            itemId: itemId.toString(),
            purchaseType: accessModel
          }
        });
        
        return res.status(200).json({
          requiresPayment: true,
          clientSecret: paymentIntent.client_secret,
          amount: priceCents / 100,
          itemId: item.id
        });
      }
      
      const purchase = await marketplaceService.recordPurchase(userId, itemId, accessModel, 0, 0);
      return res.status(201).json({ purchase, success: true });
    }
    
    return res.status(400).json({ error: 'Invalid access model' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/items/:id/confirm-purchase', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const itemId = parseInt(req.params.id);
    const { paymentIntentId } = req.body;
    
    if (!paymentIntentId) {
      return res.status(400).json({ error: 'Payment intent ID required' });
    }
    
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ error: 'Payment not completed' });
    }
    
    if (paymentIntent.metadata.userId !== userId || paymentIntent.metadata.itemId !== itemId.toString()) {
      return res.status(400).json({ error: 'Payment verification failed' });
    }
    
    const item = await marketplaceService.getItemById(itemId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    
    const pricePaid = paymentIntent.amount / 100;
    const purchase = await marketplaceService.recordPurchase(
      userId,
      itemId,
      item.accessModel as 'one_time' | 'subscription' | 'credit',
      pricePaid,
      0,
      paymentIntentId
    );
    
    res.status(201).json({ purchase, success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/admin/moderation', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    if (!user.isPlatformAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const status = (req.query.status as string) || 'pending';
    const queue = await marketplaceService.getModerrationQueue(status);
    res.json({ queue });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/admin/items/:id/approve', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    if (!user.isPlatformAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const itemId = parseInt(req.params.id);
    const item = await marketplaceService.approveItem(itemId, user.id);
    res.json({ item });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/admin/items/:id/reject', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    if (!user.isPlatformAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const itemId = parseInt(req.params.id);
    const { reason } = req.body;
    
    if (!reason) {
      return res.status(400).json({ error: 'Rejection reason is required' });
    }
    
    const item = await marketplaceService.rejectItem(itemId, user.id, reason);
    res.json({ item });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/admin/categories', isAuthenticated, async (req: Request, res: Response) => {
  try {
    const user = req.user as any;
    if (!user.isPlatformAdmin) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const { name, description, parentId, iconName } = req.body;
    const category = await marketplaceService.createCategory(name, description, parentId, iconName);
    res.status(201).json({ category });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
