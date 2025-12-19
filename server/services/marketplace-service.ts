import { db } from '../db';
import {
  aiContentCreators,
  aiContentItems,
  aiContentVersions,
  aiContentAssets,
  aiContentListings,
  aiContentCategories,
  aiContentItemCategories,
  aiContentTags,
  aiContentItemTags,
  aiContentPurchases,
  aiContentSubscriptions,
  aiContentReviews,
  aiContentReviewVotes,
  aiContentModerationQueue,
  aiContentPayouts,
  aiContentCollections,
  aiContentCollectionItems,
  aiContentAnalytics,
  aiContentFavorites,
  aiContentCreatorFollowers,
  users,
  type AiContentCreator,
  type AiContentItem,
  type AiContentVersion,
  type AiContentCategory,
  type AiContentPurchase,
  type AiContentReview,
  type AiContentCollection,
  type InsertAiContentCreator,
  type InsertAiContentItem,
  type InsertAiContentVersion,
  type InsertAiContentPurchase,
  type InsertAiContentReview,
} from '@shared/schema';
import { eq, and, desc, asc, sql, gte, lte, like, or, inArray } from 'drizzle-orm';

const PLATFORM_FEE_PERCENT = 20;
const DEFAULT_CREATOR_SHARE = 80;
const MIN_PAYOUT_AMOUNT = 10;

export type ContentType = 'prompt' | 'template' | 'persona' | 'workflow' | 'bundle' | 'summary' | 'analysis' | 'study_guide';
export type AccessModel = 'one_time' | 'subscription' | 'credit' | 'free_preview';
export type ItemStatus = 'draft' | 'pending_review' | 'published' | 'suspended' | 'rejected';

interface MarketplaceSearchParams {
  query?: string;
  contentType?: ContentType;
  categoryId?: number;
  tagIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  creatorId?: number;
  status?: ItemStatus;
  accessModel?: AccessModel;
  sortBy?: 'newest' | 'popular' | 'rating' | 'price_low' | 'price_high';
  limit?: number;
  offset?: number;
}

interface FeeCalculation {
  basePrice: number;
  platformFee: number;
  creatorRevenue: number;
  platformFeePercent: number;
  creatorSharePercent: number;
}

export class MarketplaceService {
  async createCreatorProfile(
    userId: string,
    displayName: string,
    bio?: string
  ): Promise<AiContentCreator> {
    const existing = await this.getCreatorByUserId(userId);
    if (existing) {
      throw new Error('User already has a creator profile');
    }

    const [creator] = await db
      .insert(aiContentCreators)
      .values({
        userId,
        displayName,
        bio,
        status: 'active',
        defaultRevenueShare: String(DEFAULT_CREATOR_SHARE),
      })
      .returning();

    return creator;
  }

  async getCreatorByUserId(userId: string): Promise<AiContentCreator | null> {
    const [creator] = await db
      .select()
      .from(aiContentCreators)
      .where(eq(aiContentCreators.userId, userId))
      .limit(1);
    return creator || null;
  }

  async getCreatorById(creatorId: number): Promise<AiContentCreator | null> {
    const [creator] = await db
      .select()
      .from(aiContentCreators)
      .where(eq(aiContentCreators.id, creatorId))
      .limit(1);
    return creator || null;
  }

  async updateCreatorProfile(
    creatorId: number,
    updates: Partial<Pick<AiContentCreator, 'displayName' | 'bio' | 'avatarUrl' | 'bannerUrl'>>
  ): Promise<AiContentCreator> {
    const [updated] = await db
      .update(aiContentCreators)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(aiContentCreators.id, creatorId))
      .returning();
    return updated;
  }

  async createItem(
    creatorId: number,
    data: {
      title: string;
      summary: string;
      description?: string;
      contentType: ContentType;
      accessModel?: AccessModel;
      basePrice?: string;
      creditCost?: number;
      coverImageUrl?: string;
      previewContent?: string;
      aiProvider?: string;
      tierAccess?: string[];
    }
  ): Promise<AiContentItem> {
    const slug = this.generateSlug(data.title);

    const [item] = await db
      .insert(aiContentItems)
      .values({
        creatorId,
        title: data.title,
        slug,
        summary: data.summary,
        description: data.description,
        contentType: data.contentType,
        accessModel: data.accessModel || 'one_time',
        basePrice: data.basePrice || '0',
        creditCost: data.creditCost || 0,
        coverImageUrl: data.coverImageUrl,
        previewContent: data.previewContent,
        aiProvider: data.aiProvider,
        tierAccess: data.tierAccess || ['free', 'reader', 'author', 'self_publisher', 'publisher'],
        status: 'draft',
      })
      .returning();

    await db.insert(aiContentListings).values({
      itemId: item.id,
      isFeatured: false,
      rankingScore: '0',
      popularityScore: '0',
      qualityScore: '0',
    });

    return item;
  }

  async getItemById(itemId: number): Promise<AiContentItem | null> {
    const [item] = await db
      .select()
      .from(aiContentItems)
      .where(eq(aiContentItems.id, itemId))
      .limit(1);
    return item || null;
  }

  async getItemBySlug(slug: string): Promise<AiContentItem | null> {
    const [item] = await db
      .select()
      .from(aiContentItems)
      .where(eq(aiContentItems.slug, slug))
      .limit(1);
    return item || null;
  }

  async updateItem(
    itemId: number,
    updates: Partial<Pick<AiContentItem, 
      'title' | 'summary' | 'description' | 'accessModel' | 'basePrice' | 
      'creditCost' | 'coverImageUrl' | 'previewContent' | 'aiProvider' | 'tierAccess'
    >>
  ): Promise<AiContentItem> {
    const updateData: any = { ...updates, updatedAt: new Date() };
    
    if (updates.title) {
      updateData.slug = this.generateSlug(updates.title);
    }

    const [updated] = await db
      .update(aiContentItems)
      .set(updateData)
      .where(eq(aiContentItems.id, itemId))
      .returning();
    return updated;
  }

  async createVersion(
    itemId: number,
    createdBy: string,
    versionNumber: string,
    payload: object,
    changelog?: string,
    previewSample?: string
  ): Promise<AiContentVersion> {
    const [version] = await db
      .insert(aiContentVersions)
      .values({
        itemId,
        versionNumber,
        payload,
        changelog,
        previewSample,
        createdBy,
        isActive: true,
      })
      .returning();

    await db
      .update(aiContentItems)
      .set({ currentVersionId: version.id, updatedAt: new Date() })
      .where(eq(aiContentItems.id, itemId));

    return version;
  }

  async getItemVersions(itemId: number): Promise<AiContentVersion[]> {
    return await db
      .select()
      .from(aiContentVersions)
      .where(eq(aiContentVersions.itemId, itemId))
      .orderBy(desc(aiContentVersions.createdAt));
  }

  async submitForReview(itemId: number): Promise<AiContentItem> {
    const item = await this.getItemById(itemId);
    if (!item) {
      throw new Error('Item not found');
    }

    if (item.status !== 'draft' && item.status !== 'rejected') {
      throw new Error('Item cannot be submitted for review in current status');
    }

    const versions = await this.getItemVersions(itemId);
    if (versions.length === 0) {
      throw new Error('Item must have at least one version before submission');
    }

    await db.insert(aiContentModerationQueue).values({
      itemId,
      moderationType: 'new_item',
      reason: 'New item submitted for review',
      priority: 'normal',
      status: 'pending',
    });

    const [updated] = await db
      .update(aiContentItems)
      .set({ status: 'pending_review', updatedAt: new Date() })
      .where(eq(aiContentItems.id, itemId))
      .returning();

    return updated;
  }

  async approveItem(itemId: number, reviewerId: string): Promise<AiContentItem> {
    const [updated] = await db
      .update(aiContentItems)
      .set({ 
        status: 'published', 
        publishedAt: new Date(),
        updatedAt: new Date() 
      })
      .where(eq(aiContentItems.id, itemId))
      .returning();

    await db
      .update(aiContentModerationQueue)
      .set({
        status: 'approved',
        reviewerId,
        resolvedAt: new Date(),
      })
      .where(and(
        eq(aiContentModerationQueue.itemId, itemId),
        eq(aiContentModerationQueue.status, 'pending')
      ));

    return updated;
  }

  async rejectItem(itemId: number, reviewerId: string, reason: string): Promise<AiContentItem> {
    const [updated] = await db
      .update(aiContentItems)
      .set({ 
        status: 'rejected', 
        rejectionReason: reason,
        updatedAt: new Date() 
      })
      .where(eq(aiContentItems.id, itemId))
      .returning();

    await db
      .update(aiContentModerationQueue)
      .set({
        status: 'rejected',
        reviewerId,
        resolutionNotes: reason,
        resolvedAt: new Date(),
      })
      .where(and(
        eq(aiContentModerationQueue.itemId, itemId),
        eq(aiContentModerationQueue.status, 'pending')
      ));

    return updated;
  }

  async searchItems(params: MarketplaceSearchParams): Promise<{
    items: (AiContentItem & { creator: AiContentCreator })[];
    total: number;
  }> {
    const { 
      query, 
      contentType, 
      categoryId,
      minPrice,
      maxPrice,
      minRating,
      creatorId,
      status = 'published',
      accessModel,
      sortBy = 'newest',
      limit = 20,
      offset = 0
    } = params;

    const conditions = [eq(aiContentItems.status, status)];

    if (query) {
      conditions.push(
        or(
          like(aiContentItems.title, `%${query}%`),
          like(aiContentItems.summary, `%${query}%`)
        ) as any
      );
    }

    if (contentType) {
      conditions.push(eq(aiContentItems.contentType, contentType));
    }

    if (creatorId) {
      conditions.push(eq(aiContentItems.creatorId, creatorId));
    }

    if (accessModel) {
      conditions.push(eq(aiContentItems.accessModel, accessModel));
    }

    if (minPrice !== undefined) {
      conditions.push(gte(aiContentItems.basePrice, String(minPrice)));
    }

    if (maxPrice !== undefined) {
      conditions.push(lte(aiContentItems.basePrice, String(maxPrice)));
    }

    if (minRating !== undefined) {
      conditions.push(gte(aiContentItems.averageRating, String(minRating)));
    }

    let orderBy;
    switch (sortBy) {
      case 'popular':
        orderBy = desc(aiContentItems.purchaseCount);
        break;
      case 'rating':
        orderBy = desc(aiContentItems.averageRating);
        break;
      case 'price_low':
        orderBy = asc(aiContentItems.basePrice);
        break;
      case 'price_high':
        orderBy = desc(aiContentItems.basePrice);
        break;
      default:
        orderBy = desc(aiContentItems.createdAt);
    }

    const items = await db
      .select({
        item: aiContentItems,
        creator: aiContentCreators,
      })
      .from(aiContentItems)
      .innerJoin(aiContentCreators, eq(aiContentItems.creatorId, aiContentCreators.id))
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(aiContentItems)
      .where(and(...conditions));

    return {
      items: items.map((row: { item: AiContentItem; creator: AiContentCreator }) => ({ ...row.item, creator: row.creator })),
      total: Number(countResult.count),
    };
  }

  async getCreatorItems(creatorId: number, status?: ItemStatus): Promise<AiContentItem[]> {
    const conditions = [eq(aiContentItems.creatorId, creatorId)];
    if (status) {
      conditions.push(eq(aiContentItems.status, status));
    }

    return await db
      .select()
      .from(aiContentItems)
      .where(and(...conditions))
      .orderBy(desc(aiContentItems.createdAt));
  }

  calculateFees(basePrice: number, creatorSharePercent: number = DEFAULT_CREATOR_SHARE): FeeCalculation {
    const platformFeePercent = 100 - creatorSharePercent;
    const platformFee = (basePrice * platformFeePercent) / 100;
    const creatorRevenue = basePrice - platformFee;

    return {
      basePrice,
      platformFee: Math.round(platformFee * 100) / 100,
      creatorRevenue: Math.round(creatorRevenue * 100) / 100,
      platformFeePercent,
      creatorSharePercent,
    };
  }

  async checkPurchaseEligibility(
    buyerId: string,
    itemId: number
  ): Promise<{ eligible: boolean; reason?: string; existingPurchase?: AiContentPurchase }> {
    const item = await this.getItemById(itemId);
    if (!item) {
      return { eligible: false, reason: 'Item not found' };
    }

    if (item.status !== 'published') {
      return { eligible: false, reason: 'Item is not available for purchase' };
    }

    const creator = await this.getCreatorById(item.creatorId);
    if (creator?.userId === buyerId) {
      return { eligible: false, reason: 'Cannot purchase your own item' };
    }

    const [existingPurchase] = await db
      .select()
      .from(aiContentPurchases)
      .where(and(
        eq(aiContentPurchases.itemId, itemId),
        eq(aiContentPurchases.buyerId, buyerId)
      ))
      .limit(1);

    if (existingPurchase && !existingPurchase.refundedAt) {
      if (item.accessModel === 'subscription' && existingPurchase.accessExpiresAt) {
        if (new Date(existingPurchase.accessExpiresAt) > new Date()) {
          return { eligible: false, reason: 'You already have access to this item', existingPurchase };
        }
      } else if (item.accessModel === 'one_time') {
        return { eligible: false, reason: 'You have already purchased this item', existingPurchase };
      }
    }

    return { eligible: true };
  }

  async recordPurchase(
    buyerId: string,
    itemId: number,
    purchaseType: 'one_time' | 'subscription' | 'credit',
    pricePaid: number,
    creditsUsed: number = 0,
    stripePaymentIntentId?: string,
    stripeSubscriptionId?: string
  ): Promise<AiContentPurchase> {
    const item = await this.getItemById(itemId);
    if (!item) {
      throw new Error('Item not found');
    }

    const creator = await this.getCreatorById(item.creatorId);
    const creatorShare = creator?.defaultRevenueShare 
      ? Number(creator.defaultRevenueShare) 
      : DEFAULT_CREATOR_SHARE;

    const fees = this.calculateFees(pricePaid, creatorShare);

    let accessExpiresAt: Date | undefined;
    if (purchaseType === 'subscription') {
      accessExpiresAt = new Date();
      accessExpiresAt.setMonth(accessExpiresAt.getMonth() + 1);
    }

    const [purchase] = await db
      .insert(aiContentPurchases)
      .values({
        itemId,
        buyerId,
        purchaseType,
        pricePaid: String(pricePaid),
        creditsUsed,
        platformFeeAmount: String(fees.platformFee),
        creatorRevenueAmount: String(fees.creatorRevenue),
        stripePaymentIntentId,
        stripeSubscriptionId,
        accessExpiresAt,
      })
      .returning();

    await db
      .update(aiContentItems)
      .set({ 
        purchaseCount: sql`${aiContentItems.purchaseCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(aiContentItems.id, itemId));

    await db
      .update(aiContentCreators)
      .set({
        totalSales: sql`${aiContentCreators.totalSales} + 1`,
        totalEarnings: sql`${aiContentCreators.totalEarnings} + ${fees.creatorRevenue}`,
        updatedAt: new Date(),
      })
      .where(eq(aiContentCreators.id, item.creatorId));

    const today = new Date().toISOString().split('T')[0];
    await db
      .insert(aiContentAnalytics)
      .values({
        itemId,
        date: today,
        purchases: 1,
        revenueUsd: String(pricePaid),
      })
      .onConflictDoUpdate({
        target: [aiContentAnalytics.itemId, aiContentAnalytics.date],
        set: {
          purchases: sql`${aiContentAnalytics.purchases} + 1`,
          revenueUsd: sql`${aiContentAnalytics.revenueUsd} + ${pricePaid}`,
        },
      });

    return purchase;
  }

  async getUserPurchases(buyerId: string): Promise<(AiContentPurchase & { item: AiContentItem })[]> {
    const purchases = await db
      .select({
        purchase: aiContentPurchases,
        item: aiContentItems,
      })
      .from(aiContentPurchases)
      .innerJoin(aiContentItems, eq(aiContentPurchases.itemId, aiContentItems.id))
      .where(eq(aiContentPurchases.buyerId, buyerId))
      .orderBy(desc(aiContentPurchases.createdAt));

    return purchases.map((row: { purchase: AiContentPurchase; item: AiContentItem }) => ({ ...row.purchase, item: row.item }));
  }

  async hasAccess(userId: string, itemId: number): Promise<boolean> {
    const item = await this.getItemById(itemId);
    if (!item) return false;

    if (item.accessModel === 'free_preview') return true;

    const creator = await this.getCreatorById(item.creatorId);
    if (creator?.userId === userId) return true;

    const [purchase] = await db
      .select()
      .from(aiContentPurchases)
      .where(and(
        eq(aiContentPurchases.itemId, itemId),
        eq(aiContentPurchases.buyerId, userId)
      ))
      .limit(1);

    if (!purchase || purchase.refundedAt) return false;

    if (item.accessModel === 'subscription' && purchase.accessExpiresAt) {
      return new Date(purchase.accessExpiresAt) > new Date();
    }

    return true;
  }

  async createReview(
    buyerId: string,
    itemId: number,
    rating: number,
    title?: string,
    body?: string
  ): Promise<AiContentReview> {
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    const hasAccess = await this.hasAccess(buyerId, itemId);
    if (!hasAccess) {
      throw new Error('You must purchase the item before reviewing');
    }

    const [purchase] = await db
      .select()
      .from(aiContentPurchases)
      .where(and(
        eq(aiContentPurchases.itemId, itemId),
        eq(aiContentPurchases.buyerId, buyerId)
      ))
      .limit(1);

    const [review] = await db
      .insert(aiContentReviews)
      .values({
        itemId,
        buyerId,
        purchaseId: purchase?.id,
        rating,
        title,
        body,
        isVerifiedPurchase: !!purchase,
      })
      .returning();

    await this.updateItemRating(itemId);

    return review;
  }

  async updateItemRating(itemId: number): Promise<void> {
    const [result] = await db
      .select({
        avgRating: sql<number>`avg(${aiContentReviews.rating})`,
        reviewCount: sql<number>`count(*)`,
      })
      .from(aiContentReviews)
      .where(eq(aiContentReviews.itemId, itemId));

    await db
      .update(aiContentItems)
      .set({
        averageRating: result.avgRating ? String(result.avgRating) : null,
        reviewCount: Number(result.reviewCount),
        updatedAt: new Date(),
      })
      .where(eq(aiContentItems.id, itemId));
  }

  async getItemReviews(itemId: number, limit = 20, offset = 0): Promise<AiContentReview[]> {
    return await db
      .select()
      .from(aiContentReviews)
      .where(eq(aiContentReviews.itemId, itemId))
      .orderBy(desc(aiContentReviews.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async toggleFavorite(userId: string, itemId: number): Promise<boolean> {
    const [existing] = await db
      .select()
      .from(aiContentFavorites)
      .where(and(
        eq(aiContentFavorites.userId, userId),
        eq(aiContentFavorites.itemId, itemId)
      ))
      .limit(1);

    if (existing) {
      await db
        .delete(aiContentFavorites)
        .where(eq(aiContentFavorites.id, existing.id));
      return false;
    } else {
      await db.insert(aiContentFavorites).values({ userId, itemId });
      return true;
    }
  }

  async getUserFavorites(userId: string): Promise<AiContentItem[]> {
    const favorites = await db
      .select({ item: aiContentItems })
      .from(aiContentFavorites)
      .innerJoin(aiContentItems, eq(aiContentFavorites.itemId, aiContentItems.id))
      .where(eq(aiContentFavorites.userId, userId))
      .orderBy(desc(aiContentFavorites.createdAt));

    return favorites.map((f: { item: AiContentItem }) => f.item);
  }

  async toggleFollow(userId: string, creatorId: number): Promise<boolean> {
    const creator = await this.getCreatorById(creatorId);
    if (!creator) {
      throw new Error('Creator not found');
    }

    if (creator.userId === userId) {
      throw new Error('Cannot follow yourself');
    }

    const [existing] = await db
      .select()
      .from(aiContentCreatorFollowers)
      .where(and(
        eq(aiContentCreatorFollowers.creatorId, creatorId),
        eq(aiContentCreatorFollowers.followerId, userId)
      ))
      .limit(1);

    if (existing) {
      await db
        .delete(aiContentCreatorFollowers)
        .where(eq(aiContentCreatorFollowers.id, existing.id));
      
      await db
        .update(aiContentCreators)
        .set({ followerCount: sql`${aiContentCreators.followerCount} - 1` })
        .where(eq(aiContentCreators.id, creatorId));
      
      return false;
    } else {
      await db.insert(aiContentCreatorFollowers).values({ creatorId, followerId: userId });
      
      await db
        .update(aiContentCreators)
        .set({ followerCount: sql`${aiContentCreators.followerCount} + 1` })
        .where(eq(aiContentCreators.id, creatorId));
      
      return true;
    }
  }

  async getCategories(): Promise<AiContentCategory[]> {
    return await db
      .select()
      .from(aiContentCategories)
      .orderBy(aiContentCategories.sortOrder, aiContentCategories.name);
  }

  async createCategory(
    name: string,
    description?: string,
    parentId?: number,
    iconName?: string
  ): Promise<AiContentCategory> {
    const slug = this.generateSlug(name);
    
    const [category] = await db
      .insert(aiContentCategories)
      .values({
        name,
        slug,
        description,
        parentId,
        iconName,
      })
      .returning();

    return category;
  }

  async getModerrationQueue(status: string = 'pending'): Promise<any[]> {
    return await db
      .select({
        moderation: aiContentModerationQueue,
        item: aiContentItems,
      })
      .from(aiContentModerationQueue)
      .leftJoin(aiContentItems, eq(aiContentModerationQueue.itemId, aiContentItems.id))
      .where(eq(aiContentModerationQueue.status, status))
      .orderBy(desc(aiContentModerationQueue.createdAt));
  }

  async getCreatorAnalytics(creatorId: number, startDate?: Date, endDate?: Date): Promise<{
    totalRevenue: number;
    totalSales: number;
    totalViews: number;
    averageRating: number;
    itemStats: any[];
  }> {
    const creator = await this.getCreatorById(creatorId);
    if (!creator) {
      throw new Error('Creator not found');
    }

    const items = await this.getCreatorItems(creatorId);
    const itemIds = items.map(i => i.id);

    let analyticsQuery = db
      .select({
        totalViews: sql<number>`sum(${aiContentAnalytics.views})`,
        totalPurchases: sql<number>`sum(${aiContentAnalytics.purchases})`,
        totalRevenue: sql<number>`sum(${aiContentAnalytics.revenueUsd})`,
      })
      .from(aiContentAnalytics)
      .where(inArray(aiContentAnalytics.itemId, itemIds.length > 0 ? itemIds : [0]));

    const [analytics] = await analyticsQuery;

    const itemStats = items.map(item => ({
      id: item.id,
      title: item.title,
      purchaseCount: item.purchaseCount,
      viewCount: item.viewCount,
      averageRating: item.averageRating,
      status: item.status,
    }));

    return {
      totalRevenue: Number(creator.totalEarnings) || 0,
      totalSales: creator.totalSales || 0,
      totalViews: Number(analytics.totalViews) || 0,
      averageRating: Number(creator.averageRating) || 0,
      itemStats,
    };
  }

  async recordView(itemId: number): Promise<void> {
    await db
      .update(aiContentItems)
      .set({ viewCount: sql`${aiContentItems.viewCount} + 1` })
      .where(eq(aiContentItems.id, itemId));

    const today = new Date().toISOString().split('T')[0];
    await db
      .insert(aiContentAnalytics)
      .values({
        itemId,
        date: today,
        views: 1,
      })
      .onConflictDoUpdate({
        target: [aiContentAnalytics.itemId, aiContentAnalytics.date],
        set: {
          views: sql`${aiContentAnalytics.views} + 1`,
        },
      });
  }

  async getFeaturedItems(limit = 10): Promise<AiContentItem[]> {
    return await db
      .select()
      .from(aiContentItems)
      .where(and(
        eq(aiContentItems.status, 'published'),
        eq(aiContentItems.isFeatured, true)
      ))
      .orderBy(desc(aiContentItems.purchaseCount))
      .limit(limit);
  }

  async getPopularItems(limit = 10): Promise<AiContentItem[]> {
    return await db
      .select()
      .from(aiContentItems)
      .where(eq(aiContentItems.status, 'published'))
      .orderBy(desc(aiContentItems.purchaseCount))
      .limit(limit);
  }

  async getRecentItems(limit = 10): Promise<AiContentItem[]> {
    return await db
      .select()
      .from(aiContentItems)
      .where(eq(aiContentItems.status, 'published'))
      .orderBy(desc(aiContentItems.publishedAt))
      .limit(limit);
  }

  private generateSlug(title: string): string {
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    const uniqueSuffix = Date.now().toString(36);
    return `${baseSlug}-${uniqueSuffix}`;
  }
}

export const marketplaceService = new MarketplaceService();
