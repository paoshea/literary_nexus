import { Express } from 'express';
import { DatabaseStorage } from '../storage';

// Minimal shape for tags we use here
type TagRecord = {
  id: number;
  name: string;
  slug: string;
  category?: string | null;
  createdById?: string | null;
};

// Helper to create URL-friendly slugs (max 100 chars per schema)
function slugify(input: string): string {
  const base = String(input)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // spaces -> dashes
    .replace(/[^a-z0-9-]/g, ''); // remove non-url chars
  // Ensure not empty; fallback to 'tag'
  const safe = base.length > 0 ? base : 'tag';
  return safe.slice(0, 100);
}

export function setupTagApplyRoute(app: Express, storage: DatabaseStorage, isAuthenticated: any) {
  // Apply tag to content
  app.post('/api/tags/apply', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.id);
      const userTier = user?.subscriptionTier || 'free';

      // All tiers can apply tags to their own content
      const { tag, contentId, contentType } = req.body;

      if (!tag || !contentId || !contentType) {
        return res.status(400).json({
          error: 'Tag, contentId, and contentType are required',
        });
      }

      // First, check if tag exists or create it
      let foundOrCreatedTag: TagRecord | null = null;

      try {
        // storage.searchTags expects (query: string, limit?: number)
        const results = await storage.searchTags(tag, 1);
        if (Array.isArray(results) && results.length > 0) {
          foundOrCreatedTag = results[0] as TagRecord;
        } else {
          // Create new tag with required slug
          foundOrCreatedTag = await storage.createTag({
            name: tag,
            slug: slugify(tag),
            category: 'user-generated',
            createdById: req.user.id,
          });
        }
      } catch (error) {
        // If search fails, attempt to create the tag
        foundOrCreatedTag = await storage.createTag({
          name: tag,
          slug: slugify(tag),
          category: 'user-generated',
          createdById: req.user.id,
        });
      }

      if (!foundOrCreatedTag || typeof foundOrCreatedTag.id !== 'number') {
        return res.status(500).json({ error: 'Failed to resolve tag ID' });
      }

      // Apply tag to content
      const tagId: number = foundOrCreatedTag.id;
      const numericContentId = typeof contentId === 'number' ? contentId : parseInt(contentId, 10);

      if (Number.isNaN(numericContentId)) {
        return res.status(400).json({ error: 'Invalid contentId' });
      }

      const contentTag = await storage.addTagToContent(
        tagId,
        contentType,
        numericContentId,
        req.user.id
      );

      console.log(
        `✓ Tag "${tag}" successfully applied to ${contentType} (ID: ${numericContentId}) by user ${req.user.id}`
      );

      res.json({
        success: true,
        message: `Tag "${tag}" applied to ${contentType}`,
        tagId,
        contentTag,
      });
    } catch (error) {
      console.error('Error applying tag:', error);
      res.status(500).json({ error: 'Failed to apply tag' });
    }
  });
}
