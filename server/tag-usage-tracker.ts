import { storage } from './storage';
import { db } from './db';
import { tags, contentTags } from '../shared/schema';
import { eq, sql } from 'drizzle-orm';

export class TagUsageTracker {
  /**
   * Track tag usage when tags are applied to content
   */
  async trackTagUsage(tagId: number, contentId: string, contentType: string, userId?: string): Promise<void> {
    try {
      // Check if tag-content association already exists
      const existingAssociation = await db
        .select()
        .from(contentTags)
        .where(
          sql`${contentTags.tagId} = ${tagId} AND ${contentTags.contentId} = ${contentId} AND ${contentTags.contentType} = ${contentType}`
        );

      // Only track if this is a new association
      if (existingAssociation.length === 0) {
        // Create content-tag association
        await db.insert(contentTags).values({
          tagId,
          contentId,
          contentType,
          taggedBy: userId || null,
          taggedAt: new Date()
        });

        // Update tag usage count
        await this.incrementTagUsageCount(tagId);
        
        console.log(`✓ Tracked tag usage: Tag ${tagId} applied to ${contentType} ${contentId}`);
      }
    } catch (error) {
      console.error('Failed to track tag usage:', error);
    }
  }

  /**
   * Increment the usage count for a tag
   */
  async incrementTagUsageCount(tagId: number): Promise<void> {
    try {
      await db
        .update(tags)
        .set({
          usageCount: sql`${tags.usageCount} + 1`,
          lastUsed: new Date()
        })
        .where(eq(tags.id, tagId));

      console.log(`✓ Incremented usage count for tag ${tagId}`);
    } catch (error) {
      console.error('Failed to increment tag usage count:', error);
    }
  }

  /**
   * Recalculate usage counts for all tags (maintenance function)
   */
  async recalculateAllTagUsageCounts(): Promise<void> {
    try {
      console.log('🔄 Recalculating all tag usage counts...');

      // Get all tags
      const allTags = await db.select().from(tags);

      for (const tag of allTags) {
        // Count actual content associations
        const usageCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(contentTags)
          .where(eq(contentTags.tagId, tag.id));

        const actualCount = usageCount[0]?.count || 0;

        // Update tag with correct usage count
        await db
          .update(tags)
          .set({
            usageCount: actualCount,
            lastUsed: actualCount > 0 ? new Date() : null
          })
          .where(eq(tags.id, tag.id));

        console.log(`✓ Updated tag "${tag.name}" usage count: ${actualCount}`);
      }

      console.log('✅ Completed tag usage count recalculation');
    } catch (error) {
      console.error('Failed to recalculate tag usage counts:', error);
    }
  }

  /**
   * Track tag usage for existing quote content
   */
  async trackQuoteTags(quoteData: any, quoteId: string): Promise<void> {
    try {
      const tagsToTrack: Array<{ name: string; category: string }> = [];

      // Collect tags from quote fields
      if (quoteData.source) {
        tagsToTrack.push({ name: quoteData.source.trim(), category: 'source' });
      }
      if (quoteData.theme) {
        tagsToTrack.push({ name: quoteData.theme.trim().toLowerCase(), category: 'theme' });
      }
      if (quoteData.author) {
        tagsToTrack.push({ name: quoteData.author.trim(), category: 'author' });
      }

      // Find matching tags and track usage
      for (const tagInfo of tagsToTrack) {
        const matchingTags = await storage.searchTags(tagInfo.name);
        
        for (const tag of matchingTags) {
          if (tag.name === tagInfo.name || tag.category === tagInfo.category) {
            await this.trackTagUsage(tag.id, quoteId, 'quote');
            console.log(`✓ Tracked usage for ${tagInfo.category} tag: "${tag.name}"`);
          }
        }
      }
    } catch (error) {
      console.error('Failed to track quote tags:', error);
    }
  }
}

export const tagUsageTracker = new TagUsageTracker();