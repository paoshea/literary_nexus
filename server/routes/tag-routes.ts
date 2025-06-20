import { Express } from 'express';
import { DatabaseStorage } from '../storage';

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
          error: 'Tag, contentId, and contentType are required' 
        });
      }

      // First, check if tag exists or create it
      let existingTag;
      try {
        existingTag = await storage.searchTags(tag, { limit: 1 });
        if (!existingTag || existingTag.length === 0) {
          // Create new tag
          existingTag = await storage.createTag({
            name: tag,
            category: 'user-generated',
            createdById: req.user.id
          });
        } else {
          existingTag = existingTag[0];
        }
      } catch (error) {
        // Create new tag if search fails
        existingTag = await storage.createTag({
          name: tag,
          category: 'user-generated',
          createdById: req.user.id
        });
      }

      // Apply tag to content
      const tagId = existingTag.id || existingTag;
      const contentTag = await storage.addTagToContent(
        tagId, 
        contentType, 
        parseInt(contentId), 
        req.user.id
      );

      console.log(`✓ Tag "${tag}" successfully applied to ${contentType} (ID: ${contentId}) by user ${req.user.id}`);
      res.json({ 
        success: true, 
        message: `Tag "${tag}" applied to ${contentType}`,
        tagId,
        contentTag
      });
      
    } catch (error) {
      console.error('Error applying tag:', error);
      res.status(500).json({ error: 'Failed to apply tag' });
    }
  });
}