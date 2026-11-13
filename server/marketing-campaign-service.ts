import { db } from "./db";
import { 
  marketingCampaigns, 
  campaignTemplates, 
  campaignRecipients, 
  campaignAnalytics, 
  abTestVariants,
  audienceSegments,
  campaignConversions,
  users,
  books,
  type MarketingCampaign,
  type CampaignTemplate,
  type CampaignRecipient,
  type AbTestVariant,
  type AudienceSegment,
  type CampaignConversion,
  type InsertMarketingCampaign,
  type InsertCampaignTemplate,
  type InsertAbTestVariant,
  type InsertAudienceSegment,
  type InsertCampaignConversion
} from "../shared/schema";
import { eq, and, desc, sql, inArray, like, or, gte, lte } from "drizzle-orm";
import { emailService } from "./email-service";
import crypto from "crypto";
import { getAppBaseUrl } from './config/app-url';

const TIER_CAMPAIGN_LIMITS: Record<string, number> = {
  free: 0,
  reader: 0,
  author: 5,
  self_publisher: 20,
  publisher: -1, // unlimited
  founders: -1,
  platform_owner: -1
};

const TIER_TEMPLATE_ACCESS: Record<string, string[]> = {
  free: [],
  reader: [],
  author: ["book_launch", "newsletter", "chapter_alert"],
  self_publisher: ["book_launch", "newsletter", "chapter_alert", "promotion", "event", "review_request"],
  publisher: ["book_launch", "newsletter", "chapter_alert", "promotion", "event", "review_request", "custom"],
  founders: ["book_launch", "newsletter", "chapter_alert", "promotion", "event", "review_request", "custom"],
  platform_owner: ["book_launch", "newsletter", "chapter_alert", "promotion", "event", "review_request", "custom"]
};

const TIER_AB_TEST_VARIANTS: Record<string, number> = {
  free: 0,
  reader: 0,
  author: 0,
  self_publisher: 2,
  publisher: 5,
  enterprise: 5,
  founders: 5,
  platform_owner: 10, // Unrestricted - highest tier
  admin: 10
};

export interface CampaignCreateInput {
  name: string;
  campaignType: string;
  subject?: string;
  previewText?: string;
  content?: string;
  htmlContent?: string;
  templateId?: number;
  targetAudience?: Record<string, any>;
  scheduledAt?: Date;
  settings?: Record<string, any>;
  bookId?: number;
}

export interface CampaignMetrics {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  unsubscribed: number;
  openRate: number;
  clickRate: number;
}

export interface AudienceCriteria {
  type: "all_followers" | "tier" | "book_readers" | "engagement" | "custom";
  tierFilter?: string[];
  bookIds?: number[];
  engagementLevel?: "active" | "dormant" | "new";
  customEmails?: string[];
}

export class MarketingCampaignService {
  
  async assertTierAccess(userId: string, feature: "create_campaign" | "use_template" | "ab_test"): Promise<void> {
    const user = await db.select({ subscriptionTier: users.subscriptionTier })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    const tier = user[0]?.subscriptionTier || "free";
    
    if (feature === "create_campaign") {
      const limit = TIER_CAMPAIGN_LIMITS[tier] ?? 0;
      if (limit === 0) {
        throw new Error("Marketing campaigns require an Author tier or higher subscription");
      }
      if (limit > 0) {
        const thisMonth = new Date();
        thisMonth.setDate(1);
        thisMonth.setHours(0, 0, 0, 0);
        
        const campaignCount = await db.select({ count: sql<number>`count(*)` })
          .from(marketingCampaigns)
          .where(and(
            eq(marketingCampaigns.userId, userId),
            gte(marketingCampaigns.createdAt, thisMonth)
          ));
        
        if ((campaignCount[0]?.count || 0) >= limit) {
          throw new Error(`Campaign limit reached (${limit}/month). Upgrade your subscription for more campaigns.`);
        }
      }
    }
    
    if (feature === "ab_test") {
      const maxVariants = TIER_AB_TEST_VARIANTS[tier] ?? 0;
      if (maxVariants === 0) {
        throw new Error("A/B testing requires a Self-Publisher tier or higher subscription");
      }
    }
  }
  
  async getUserTier(userId: string): Promise<string> {
    const user = await db.select({ subscriptionTier: users.subscriptionTier })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return user[0]?.subscriptionTier || "free";
  }

  async createCampaign(userId: string, input: CampaignCreateInput): Promise<MarketingCampaign> {
    await this.assertTierAccess(userId, "create_campaign");
    
    const [campaign] = await db.insert(marketingCampaigns).values({
      userId,
      name: input.name,
      campaignType: input.campaignType,
      subject: input.subject,
      previewText: input.previewText,
      content: input.content,
      htmlContent: input.htmlContent,
      templateId: input.templateId,
      targetAudience: input.targetAudience || {},
      scheduledAt: input.scheduledAt,
      settings: input.settings || { trackOpens: true, trackClicks: true, abTestEnabled: false },
      bookId: input.bookId,
      status: "draft",
      metrics: { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, unsubscribed: 0 }
    }).returning();
    
    return campaign;
  }

  async getCampaign(campaignId: number, userId: string): Promise<MarketingCampaign | null> {
    const [campaign] = await db.select()
      .from(marketingCampaigns)
      .where(and(
        eq(marketingCampaigns.id, campaignId),
        eq(marketingCampaigns.userId, userId)
      ));
    return campaign || null;
  }

  async listCampaigns(userId: string, filters?: { status?: string; campaignType?: string; limit?: number; offset?: number }): Promise<{ campaigns: MarketingCampaign[]; total: number }> {
    const conditions = [eq(marketingCampaigns.userId, userId)];
    
    if (filters?.status) {
      conditions.push(eq(marketingCampaigns.status, filters.status));
    }
    if (filters?.campaignType) {
      conditions.push(eq(marketingCampaigns.campaignType, filters.campaignType));
    }
    
    const [totalResult] = await db.select({ count: sql<number>`count(*)` })
      .from(marketingCampaigns)
      .where(and(...conditions));
    
    const campaigns = await db.select()
      .from(marketingCampaigns)
      .where(and(...conditions))
      .orderBy(desc(marketingCampaigns.createdAt))
      .limit(filters?.limit || 20)
      .offset(filters?.offset || 0);
    
    return { campaigns, total: totalResult?.count || 0 };
  }

  async updateCampaign(campaignId: number, userId: string, updates: Partial<CampaignCreateInput>): Promise<MarketingCampaign | null> {
    const existing = await this.getCampaign(campaignId, userId);
    if (!existing || existing.status === "sent") {
      throw new Error("Cannot update campaign: not found or already sent");
    }
    
    const [updated] = await db.update(marketingCampaigns)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(and(
        eq(marketingCampaigns.id, campaignId),
        eq(marketingCampaigns.userId, userId)
      ))
      .returning();
    
    return updated || null;
  }

  async deleteCampaign(campaignId: number, userId: string): Promise<boolean> {
    const existing = await this.getCampaign(campaignId, userId);
    if (!existing) return false;
    
    if (existing.status === "sending") {
      throw new Error("Cannot delete campaign while sending");
    }
    
    await db.delete(marketingCampaigns)
      .where(and(
        eq(marketingCampaigns.id, campaignId),
        eq(marketingCampaigns.userId, userId)
      ));
    
    return true;
  }

  async getTemplates(userId: string, category?: string): Promise<CampaignTemplate[]> {
    const tier = await this.getUserTier(userId);
    const allowedCategories = TIER_TEMPLATE_ACCESS[tier] || [];
    
    let conditions: any[] = [eq(campaignTemplates.isActive, true)];
    
    if (category) {
      conditions.push(eq(campaignTemplates.category, category));
    }
    
    const templates = await db.select()
      .from(campaignTemplates)
      .where(and(...conditions))
      .orderBy(campaignTemplates.name);
    
    return templates.map((t: CampaignTemplate) => ({
      ...t,
      isAccessible: allowedCategories.includes(t.category || "")
    })) as CampaignTemplate[];
  }

  async getTemplate(templateId: number): Promise<CampaignTemplate | null> {
    const [template] = await db.select()
      .from(campaignTemplates)
      .where(eq(campaignTemplates.id, templateId));
    return template || null;
  }

  async getAudienceSegments(userId: string): Promise<AudienceSegment[]> {
    return db.select()
      .from(audienceSegments)
      .where(and(
        eq(audienceSegments.userId, userId),
        eq(audienceSegments.isActive, true)
      ))
      .orderBy(audienceSegments.name);
  }

  async createAudienceSegment(userId: string, input: { name: string; description?: string; criteria: AudienceCriteria }): Promise<AudienceSegment> {
    const memberCount = await this.calculateAudienceSize(userId, input.criteria);
    
    const [segment] = await db.insert(audienceSegments).values({
      userId,
      name: input.name,
      description: input.description,
      criteria: input.criteria,
      memberCount,
      lastCalculated: new Date()
    }).returning();
    
    return segment;
  }

  async calculateAudienceSize(userId: string, criteria: AudienceCriteria): Promise<number> {
    let count = 0;
    
    switch (criteria.type) {
      case "all_followers":
        const [result] = await db.select({ count: sql<number>`count(*)` })
          .from(users)
          .where(sql`${users.id} != ${userId}`);
        count = result?.count || 0;
        break;
        
      case "tier":
        if (criteria.tierFilter?.length) {
          const [tierResult] = await db.select({ count: sql<number>`count(*)` })
            .from(users)
            .where(inArray(users.subscriptionTier, criteria.tierFilter));
          count = tierResult?.count || 0;
        }
        break;
        
      case "custom":
        count = criteria.customEmails?.length || 0;
        break;
        
      default:
        count = 0;
    }
    
    return count;
  }

  async getRecipients(userId: string, criteria: AudienceCriteria): Promise<{ email: string; name: string; userId?: string }[]> {
    let recipients: { email: string; name: string; userId?: string }[] = [];
    
    switch (criteria.type) {
      case "all_followers":
        const allUsers = await db.select({
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          id: users.id
        })
        .from(users)
        .where(sql`${users.id} != ${userId}`);
        
        recipients = allUsers.map((u: { email: string; firstName: string | null; lastName: string | null; id: string }) => ({
          email: u.email,
          name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Reader',
          userId: u.id
        }));
        break;
        
      case "tier":
        if (criteria.tierFilter?.length) {
          const tierUsers = await db.select({
            email: users.email,
            firstName: users.firstName,
            lastName: users.lastName,
            id: users.id
          })
          .from(users)
          .where(inArray(users.subscriptionTier, criteria.tierFilter));
          
          recipients = tierUsers.map((u: { email: string; firstName: string | null; lastName: string | null; id: string }) => ({
            email: u.email,
            name: `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Reader',
            userId: u.id
          }));
        }
        break;
        
      case "custom":
        recipients = (criteria.customEmails || []).map(email => ({
          email,
          name: 'Reader'
        }));
        break;
    }
    
    return recipients;
  }

  async sendCampaign(campaignId: number, userId: string): Promise<{ sent: number; failed: number }> {
    const campaign = await this.getCampaign(campaignId, userId);
    if (!campaign) throw new Error("Campaign not found");
    if (campaign.status === "sent") throw new Error("Campaign already sent");
    
    await db.update(marketingCampaigns)
      .set({ status: "sending" })
      .where(eq(marketingCampaigns.id, campaignId));
    
    const criteria = (campaign.targetAudience || {}) as AudienceCriteria;
    const recipients = await this.getRecipients(userId, criteria);
    
    let sent = 0;
    let failed = 0;
    
    for (const recipient of recipients) {
      await db.insert(campaignRecipients).values({
        campaignId,
        recipientEmail: recipient.email,
        recipientName: recipient.name,
        recipientUserId: recipient.userId,
        status: "pending"
      });
    }
    
    const pendingRecipients = await db.select()
      .from(campaignRecipients)
      .where(and(
        eq(campaignRecipients.campaignId, campaignId),
        eq(campaignRecipients.status, "pending")
      ));
    
    for (const recipient of pendingRecipients) {
      try {
        const personalizedContent = this.personalizeContent(
          campaign.htmlContent || campaign.content || "",
          { first_name: recipient.recipientName?.split(' ')[0] || 'Reader' }
        );
        
        const trackingPixel = this.generateTrackingPixel(campaignId, recipient.id);
        const htmlWithTracking = personalizedContent + trackingPixel;
        
        const success = await emailService.sendEmail({
          to: recipient.recipientEmail,
          subject: campaign.subject || "Update from BookBridge",
          html: htmlWithTracking,
          from: process.env.GMAIL_USER || 'noreply@bookbridge.com'
        });
        
        if (success) {
          await db.update(campaignRecipients)
            .set({ status: "sent", sentAt: new Date() })
            .where(eq(campaignRecipients.id, recipient.id));
          sent++;
        } else {
          await db.update(campaignRecipients)
            .set({ status: "failed", errorMessage: "Email delivery failed" })
            .where(eq(campaignRecipients.id, recipient.id));
          failed++;
        }
      } catch (error: any) {
        await db.update(campaignRecipients)
          .set({ status: "failed", errorMessage: error.message })
          .where(eq(campaignRecipients.id, recipient.id));
        failed++;
      }
    }
    
    await db.update(marketingCampaigns)
      .set({
        status: "sent",
        sentAt: new Date(),
        completedAt: new Date(),
        recipientCount: sent + failed,
        metrics: { sent, delivered: sent, opened: 0, clicked: 0, bounced: 0, unsubscribed: 0 }
      })
      .where(eq(marketingCampaigns.id, campaignId));
    
    await db.insert(campaignAnalytics).values({
      campaignId,
      eventType: "sent",
      eventCount: sent,
      uniqueCount: sent
    });
    
    return { sent, failed };
  }

  async sendTestEmail(campaignId: number, userId: string, testEmail: string): Promise<boolean> {
    const campaign = await this.getCampaign(campaignId, userId);
    if (!campaign) throw new Error("Campaign not found");
    
    const personalizedContent = this.personalizeContent(
      campaign.htmlContent || campaign.content || "",
      { first_name: "Test User" }
    );
    
    return emailService.sendEmail({
      to: testEmail,
      subject: `[TEST] ${campaign.subject || "Campaign Test"}`,
      html: personalizedContent,
      from: process.env.GMAIL_USER || 'noreply@bookbridge.com'
    });
  }

  async scheduleCampaign(campaignId: number, userId: string, scheduledAt: Date): Promise<MarketingCampaign | null> {
    const campaign = await this.getCampaign(campaignId, userId);
    if (!campaign) throw new Error("Campaign not found");
    
    const [updated] = await db.update(marketingCampaigns)
      .set({
        status: "scheduled",
        scheduledAt,
        updatedAt: new Date()
      })
      .where(and(
        eq(marketingCampaigns.id, campaignId),
        eq(marketingCampaigns.userId, userId)
      ))
      .returning();
    
    return updated || null;
  }

  async getCampaignAnalytics(campaignId: number, userId: string): Promise<CampaignMetrics> {
    const campaign = await this.getCampaign(campaignId, userId);
    if (!campaign) throw new Error("Campaign not found");
    
    const [recipientStats] = await db.select({
      total: sql<number>`count(*)`,
      sent: sql<number>`count(*) filter (where status = 'sent' or status = 'delivered' or status = 'opened' or status = 'clicked')`,
      delivered: sql<number>`count(*) filter (where status = 'delivered' or status = 'opened' or status = 'clicked')`,
      opened: sql<number>`count(*) filter (where status = 'opened' or status = 'clicked')`,
      clicked: sql<number>`count(*) filter (where status = 'clicked')`,
      bounced: sql<number>`count(*) filter (where status = 'bounced')`,
      unsubscribed: sql<number>`count(*) filter (where status = 'unsubscribed')`
    })
    .from(campaignRecipients)
    .where(eq(campaignRecipients.campaignId, campaignId));
    
    const sent = recipientStats?.sent || 0;
    const opened = recipientStats?.opened || 0;
    const clicked = recipientStats?.clicked || 0;
    
    return {
      sent,
      delivered: recipientStats?.delivered || 0,
      opened,
      clicked,
      bounced: recipientStats?.bounced || 0,
      unsubscribed: recipientStats?.unsubscribed || 0,
      openRate: sent > 0 ? Math.round((opened / sent) * 100) : 0,
      clickRate: sent > 0 ? Math.round((clicked / sent) * 100) : 0
    };
  }

  async recordOpen(campaignId: number, recipientId: number, userAgent?: string, ipAddress?: string): Promise<void> {
    await db.update(campaignRecipients)
      .set({
        status: "opened",
        openedAt: new Date(),
        userAgent,
        ipAddress
      })
      .where(and(
        eq(campaignRecipients.id, recipientId),
        eq(campaignRecipients.campaignId, campaignId)
      ));
    
    const existingAnalytic = await db.select()
      .from(campaignAnalytics)
      .where(and(
        eq(campaignAnalytics.campaignId, campaignId),
        eq(campaignAnalytics.eventType, "opened")
      ))
      .limit(1);
    
    if (existingAnalytic.length > 0) {
      await db.update(campaignAnalytics)
        .set({
          eventCount: sql`${campaignAnalytics.eventCount} + 1`,
          uniqueCount: sql`${campaignAnalytics.uniqueCount} + 1`
        })
        .where(eq(campaignAnalytics.id, existingAnalytic[0].id));
    } else {
      await db.insert(campaignAnalytics).values({
        campaignId,
        eventType: "opened",
        eventCount: 1,
        uniqueCount: 1
      });
    }
  }

  async recordClick(campaignId: number, recipientId: number, linkUrl: string): Promise<void> {
    await db.update(campaignRecipients)
      .set({
        status: "clicked",
        clickedAt: new Date(),
        clickCount: sql`${campaignRecipients.clickCount} + 1`
      })
      .where(and(
        eq(campaignRecipients.id, recipientId),
        eq(campaignRecipients.campaignId, campaignId)
      ));
    
    await db.insert(campaignAnalytics).values({
      campaignId,
      eventType: "clicked",
      eventCount: 1,
      uniqueCount: 1,
      linkUrl
    });
  }

  async createAbTestVariant(campaignId: number, userId: string, variant: Omit<InsertAbTestVariant, "campaignId">): Promise<AbTestVariant> {
    await this.assertTierAccess(userId, "ab_test");
    
    const campaign = await this.getCampaign(campaignId, userId);
    if (!campaign) throw new Error("Campaign not found");
    
    const tier = await this.getUserTier(userId);
    const maxVariants = TIER_AB_TEST_VARIANTS[tier] || 0;
    
    const existingVariants = await db.select({ count: sql<number>`count(*)` })
      .from(abTestVariants)
      .where(eq(abTestVariants.campaignId, campaignId));
    
    if ((existingVariants[0]?.count || 0) >= maxVariants) {
      throw new Error(`Maximum ${maxVariants} A/B test variants allowed for your tier`);
    }
    
    const [created] = await db.insert(abTestVariants).values({
      campaignId,
      ...variant
    }).returning();
    
    await db.update(marketingCampaigns)
      .set({
        settings: { ...((campaign.settings as any) || {}), abTestEnabled: true }
      })
      .where(eq(marketingCampaigns.id, campaignId));
    
    return created;
  }

  async getAbTestVariants(campaignId: number): Promise<AbTestVariant[]> {
    return db.select()
      .from(abTestVariants)
      .where(eq(abTestVariants.campaignId, campaignId))
      .orderBy(abTestVariants.variantName);
  }

  async selectAbTestWinner(campaignId: number, variantId: number, userId: string): Promise<AbTestVariant> {
    const campaign = await this.getCampaign(campaignId, userId);
    if (!campaign) throw new Error("Campaign not found");
    
    await db.update(abTestVariants)
      .set({ isWinner: false })
      .where(eq(abTestVariants.campaignId, campaignId));
    
    const [winner] = await db.update(abTestVariants)
      .set({ isWinner: true })
      .where(and(
        eq(abTestVariants.id, variantId),
        eq(abTestVariants.campaignId, campaignId)
      ))
      .returning();
    
    if (!winner) throw new Error("Variant not found");
    
    return winner;
  }

  private personalizeContent(content: string, variables: Record<string, string>): string {
    let result = content;
    for (const [key, value] of Object.entries(variables)) {
      result = result.replace(new RegExp(`{{${key}}}`, 'g'), value);
    }
    return result;
  }

  private generateTrackingPixel(campaignId: number, recipientId: number): string {
    const trackingId = crypto.randomBytes(16).toString('hex');
    return `<img src="${getAppBaseUrl()}/api/marketing/track/open/${campaignId}/${recipientId}/${trackingId}" width="1" height="1" style="display:none" alt="" />`;
  }

  async getDashboardStats(userId: string): Promise<{
    totalCampaigns: number;
    sentThisMonth: number;
    avgOpenRate: number;
    avgClickRate: number;
    recentCampaigns: MarketingCampaign[];
  }> {
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    
    const [totalResult] = await db.select({ count: sql<number>`count(*)` })
      .from(marketingCampaigns)
      .where(eq(marketingCampaigns.userId, userId));
    
    const [sentResult] = await db.select({ count: sql<number>`count(*)` })
      .from(marketingCampaigns)
      .where(and(
        eq(marketingCampaigns.userId, userId),
        eq(marketingCampaigns.status, "sent"),
        gte(marketingCampaigns.sentAt, thisMonth)
      ));
    
    const recentCampaigns = await db.select()
      .from(marketingCampaigns)
      .where(eq(marketingCampaigns.userId, userId))
      .orderBy(desc(marketingCampaigns.createdAt))
      .limit(5);
    
    let totalOpenRate = 0;
    let totalClickRate = 0;
    let campaignsWithMetrics = 0;
    
    for (const campaign of recentCampaigns) {
      const metrics = (campaign.metrics || {}) as any;
      if (metrics.sent > 0) {
        totalOpenRate += metrics.openRate || 0;
        totalClickRate += metrics.clickRate || 0;
        campaignsWithMetrics++;
      }
    }
    
    return {
      totalCampaigns: totalResult?.count || 0,
      sentThisMonth: sentResult?.count || 0,
      avgOpenRate: campaignsWithMetrics > 0 ? Math.round(totalOpenRate / campaignsWithMetrics) : 0,
      avgClickRate: campaignsWithMetrics > 0 ? Math.round(totalClickRate / campaignsWithMetrics) : 0,
      recentCampaigns
    };
  }

  // ========== CONVERSION TRACKING & ROI ==========

  async recordConversion(data: InsertCampaignConversion): Promise<CampaignConversion> {
    const [conversion] = await db.insert(campaignConversions)
      .values(data)
      .returning();
    
    // Update campaign analytics with conversion event
    await db.insert(campaignAnalytics).values({
      campaignId: data.campaignId,
      eventType: "converted",
      eventCount: 1,
      uniqueCount: 1,
      metadata: { conversionType: data.conversionType, revenue: data.revenueAmount }
    });
    
    return conversion;
  }

  async getCampaignConversions(campaignId: number, userId: string): Promise<CampaignConversion[]> {
    const campaign = await this.getCampaign(campaignId, userId);
    if (!campaign) throw new Error("Campaign not found");
    
    return db.select()
      .from(campaignConversions)
      .where(eq(campaignConversions.campaignId, campaignId))
      .orderBy(desc(campaignConversions.convertedAt));
  }

  async getCampaignROI(campaignId: number, userId: string): Promise<{
    totalRevenue: number;
    conversionCount: number;
    revenuePerEmail: number;
    conversionRate: number;
    conversionsByType: Record<string, { count: number; revenue: number }>;
    costEstimate: number;
    roi: number;
  }> {
    const campaign = await this.getCampaign(campaignId, userId);
    if (!campaign) throw new Error("Campaign not found");
    
    const conversions = await db.select()
      .from(campaignConversions)
      .where(eq(campaignConversions.campaignId, campaignId));
    
    const metrics = (campaign.metrics || {}) as any;
    const sent = metrics.sent || 0;
    
    // Calculate totals
    const totalRevenue = conversions.reduce((sum: number, c: CampaignConversion) => sum + (c.revenueAmount || 0), 0);
    const conversionCount = conversions.length;
    
    // Group by conversion type
    const conversionsByType: Record<string, { count: number; revenue: number }> = {};
    for (const c of conversions) {
      if (!conversionsByType[c.conversionType]) {
        conversionsByType[c.conversionType] = { count: 0, revenue: 0 };
      }
      conversionsByType[c.conversionType].count++;
      conversionsByType[c.conversionType].revenue += c.revenueAmount || 0;
    }
    
    // Estimate cost (simplified: $0.001 per email sent for free tiers, actual costs vary)
    const costEstimate = sent * 1; // 0.1 cents per email
    
    return {
      totalRevenue,
      conversionCount,
      revenuePerEmail: sent > 0 ? Math.round(totalRevenue / sent) : 0,
      conversionRate: sent > 0 ? Math.round((conversionCount / sent) * 10000) / 100 : 0,
      conversionsByType,
      costEstimate,
      roi: costEstimate > 0 ? Math.round(((totalRevenue - costEstimate) / costEstimate) * 100) : 0
    };
  }

  async getAdvancedAnalytics(userId: string, options?: { 
    startDate?: Date; 
    endDate?: Date;
    campaignIds?: number[];
  }): Promise<{
    overview: {
      totalSent: number;
      totalOpened: number;
      totalClicked: number;
      totalConversions: number;
      totalRevenue: number;
      avgOpenRate: number;
      avgClickRate: number;
      avgConversionRate: number;
    };
    funnel: {
      stage: string;
      count: number;
      rate: number;
    }[];
    deviceBreakdown: { device: string; count: number; percentage: number }[];
    performanceByType: { type: string; sent: number; openRate: number; clickRate: number; conversions: number }[];
    timeline: { date: string; sent: number; opened: number; clicked: number; conversions: number }[];
  }> {
    const { startDate, endDate, campaignIds } = options || {};
    
    // Get campaigns for this user within date range
    let campaignsQuery = db.select()
      .from(marketingCampaigns)
      .where(eq(marketingCampaigns.userId, userId));
    
    const campaigns = await campaignsQuery;
    const filteredCampaigns = campaigns.filter((c: MarketingCampaign) => {
      if (campaignIds && !campaignIds.includes(c.id)) return false;
      if (startDate && c.createdAt && c.createdAt < startDate) return false;
      if (endDate && c.createdAt && c.createdAt > endDate) return false;
      return true;
    });
    
    const campaignIdList = filteredCampaigns.map((c: MarketingCampaign) => c.id);
    
    // Get all recipients for these campaigns
    const recipients = campaignIdList.length > 0 
      ? await db.select()
          .from(campaignRecipients)
          .where(inArray(campaignRecipients.campaignId, campaignIdList))
      : [];
    
    // Get conversions
    const conversions = campaignIdList.length > 0
      ? await db.select()
          .from(campaignConversions)
          .where(inArray(campaignConversions.campaignId, campaignIdList))
      : [];
    
    // Calculate overview metrics
    const totalSent = recipients.filter((r: CampaignRecipient) => r.status !== 'pending' && r.status !== 'failed').length;
    const totalOpened = recipients.filter((r: CampaignRecipient) => r.openedAt).length;
    const totalClicked = recipients.filter((r: CampaignRecipient) => r.clickedAt).length;
    const totalConversions = conversions.length;
    const totalRevenue = conversions.reduce((sum: number, c: CampaignConversion) => sum + (c.revenueAmount || 0), 0);
    
    // Funnel data
    const funnel = [
      { stage: "Sent", count: totalSent, rate: 100 },
      { stage: "Opened", count: totalOpened, rate: totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0 },
      { stage: "Clicked", count: totalClicked, rate: totalSent > 0 ? Math.round((totalClicked / totalSent) * 100) : 0 },
      { stage: "Converted", count: totalConversions, rate: totalSent > 0 ? Math.round((totalConversions / totalSent) * 100) : 0 }
    ];
    
    // Device breakdown (from user agent)
    const deviceCounts: Record<string, number> = { desktop: 0, mobile: 0, tablet: 0, unknown: 0 };
    for (const r of recipients) {
      if (!r.userAgent) {
        deviceCounts.unknown++;
        continue;
      }
      const ua = r.userAgent.toLowerCase();
      if (ua.includes('mobile') || ua.includes('android') || ua.includes('iphone')) {
        deviceCounts.mobile++;
      } else if (ua.includes('tablet') || ua.includes('ipad')) {
        deviceCounts.tablet++;
      } else {
        deviceCounts.desktop++;
      }
    }
    const totalDevices = Object.values(deviceCounts).reduce((a, b) => a + b, 0);
    const deviceBreakdown = Object.entries(deviceCounts).map(([device, count]) => ({
      device,
      count,
      percentage: totalDevices > 0 ? Math.round((count / totalDevices) * 100) : 0
    }));
    
    // Performance by campaign type
    const typeMetrics: Record<string, { sent: number; opened: number; clicked: number; conversions: number }> = {};
    for (const c of filteredCampaigns) {
      const type = c.campaignType;
      if (!typeMetrics[type]) {
        typeMetrics[type] = { sent: 0, opened: 0, clicked: 0, conversions: 0 };
      }
      const m = (c.metrics || {}) as any;
      typeMetrics[type].sent += m.sent || 0;
      typeMetrics[type].opened += m.opened || 0;
      typeMetrics[type].clicked += m.clicked || 0;
    }
    for (const conv of conversions) {
      const campaign = filteredCampaigns.find((c: MarketingCampaign) => c.id === conv.campaignId);
      if (campaign && typeMetrics[campaign.campaignType]) {
        typeMetrics[campaign.campaignType].conversions++;
      }
    }
    const performanceByType = Object.entries(typeMetrics).map(([type, m]) => ({
      type,
      sent: m.sent,
      openRate: m.sent > 0 ? Math.round((m.opened / m.sent) * 100) : 0,
      clickRate: m.sent > 0 ? Math.round((m.clicked / m.sent) * 100) : 0,
      conversions: m.conversions
    }));
    
    // Timeline (last 30 days)
    const timeline: { date: string; sent: number; opened: number; clicked: number; conversions: number }[] = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const daySent = recipients.filter((r: CampaignRecipient) => r.sentAt && r.sentAt.toISOString().split('T')[0] === dateStr).length;
      const dayOpened = recipients.filter((r: CampaignRecipient) => r.openedAt && r.openedAt.toISOString().split('T')[0] === dateStr).length;
      const dayClicked = recipients.filter((r: CampaignRecipient) => r.clickedAt && r.clickedAt.toISOString().split('T')[0] === dateStr).length;
      const dayConversions = conversions.filter((c: CampaignConversion) => c.convertedAt && c.convertedAt.toISOString().split('T')[0] === dateStr).length;
      
      timeline.push({ date: dateStr, sent: daySent, opened: dayOpened, clicked: dayClicked, conversions: dayConversions });
    }
    
    return {
      overview: {
        totalSent,
        totalOpened,
        totalClicked,
        totalConversions,
        totalRevenue,
        avgOpenRate: totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0,
        avgClickRate: totalSent > 0 ? Math.round((totalClicked / totalSent) * 100) : 0,
        avgConversionRate: totalSent > 0 ? Math.round((totalConversions / totalSent) * 10000) / 100 : 0
      },
      funnel,
      deviceBreakdown,
      performanceByType,
      timeline
    };
  }

  async getCampaignComparison(campaignIds: number[], userId: string): Promise<{
    id: number;
    name: string;
    type: string;
    sent: number;
    openRate: number;
    clickRate: number;
    conversions: number;
    revenue: number;
    roi: number;
  }[]> {
    const results = [];
    
    for (const id of campaignIds) {
      const campaign = await this.getCampaign(id, userId);
      if (!campaign) continue;
      
      const metrics = (campaign.metrics || {}) as any;
      const roi = await this.getCampaignROI(id, userId);
      
      results.push({
        id: campaign.id,
        name: campaign.name,
        type: campaign.campaignType,
        sent: metrics.sent || 0,
        openRate: metrics.openRate || 0,
        clickRate: metrics.clickRate || 0,
        conversions: roi.conversionCount,
        revenue: roi.totalRevenue,
        roi: roi.roi
      });
    }
    
    return results;
  }

  async exportAnalyticsData(userId: string, format: 'csv' | 'json', options?: {
    campaignIds?: number[];
    startDate?: Date;
    endDate?: Date;
  }): Promise<{ data: string; filename: string }> {
    const analytics = await this.getAdvancedAnalytics(userId, options);
    const timestamp = new Date().toISOString().split('T')[0];
    
    if (format === 'json') {
      return {
        data: JSON.stringify(analytics, null, 2),
        filename: `marketing-analytics-${timestamp}.json`
      };
    }
    
    // CSV format - create rows for overview and timeline
    const rows = [
      ['Marketing Analytics Report', timestamp],
      [],
      ['Overview Metrics'],
      ['Metric', 'Value'],
      ['Total Sent', analytics.overview.totalSent],
      ['Total Opened', analytics.overview.totalOpened],
      ['Total Clicked', analytics.overview.totalClicked],
      ['Total Conversions', analytics.overview.totalConversions],
      ['Total Revenue (cents)', analytics.overview.totalRevenue],
      ['Avg Open Rate (%)', analytics.overview.avgOpenRate],
      ['Avg Click Rate (%)', analytics.overview.avgClickRate],
      ['Avg Conversion Rate (%)', analytics.overview.avgConversionRate],
      [],
      ['Conversion Funnel'],
      ['Stage', 'Count', 'Rate (%)'],
      ...analytics.funnel.map(f => [f.stage, f.count, f.rate]),
      [],
      ['Device Breakdown'],
      ['Device', 'Count', 'Percentage (%)'],
      ...analytics.deviceBreakdown.map(d => [d.device, d.count, d.percentage]),
      [],
      ['Performance by Campaign Type'],
      ['Type', 'Sent', 'Open Rate (%)', 'Click Rate (%)', 'Conversions'],
      ...analytics.performanceByType.map(p => [p.type, p.sent, p.openRate, p.clickRate, p.conversions]),
      [],
      ['Daily Timeline (Last 30 Days)'],
      ['Date', 'Sent', 'Opened', 'Clicked', 'Conversions'],
      ...analytics.timeline.map(t => [t.date, t.sent, t.opened, t.clicked, t.conversions])
    ];
    
    const csvData = rows.map(row => row.join(',')).join('\n');
    
    return {
      data: csvData,
      filename: `marketing-analytics-${timestamp}.csv`
    };
  }
}

export const marketingCampaignService = new MarketingCampaignService();
