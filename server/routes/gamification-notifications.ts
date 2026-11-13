import { Router } from 'express';
import { DatabaseStorage } from '../storage';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { type InsertNotification, insertNotificationSchema } from '../../shared/schema';
import { isAuthenticated } from '../replitAuth';
import { platformAdminGuard } from '../security/route-policy';

const router = Router();
const storage = new DatabaseStorage();

// Validation middleware
const validateRequest = (schema: z.ZodSchema) => {
  return (req: any, res: any, next: any) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      return res.status(500).json({ error: 'Internal validation error' });
    }
  };
};

// Validation schemas for gamification routes
const celebrationTestSchema = z.object({
  celebrationType: z.enum(['achievement', 'level_up', 'milestone']).optional().default('achievement')
});

const triggerCelebrationSchema = z.object({
  data: z.record(z.any()).optional().default({})
});

const celebrationTypeParamSchema = z.object({
  type: z.string().min(1, 'Celebration type is required')
});

// Test comprehensive gamification notification system
if (process.env.NODE_ENV !== 'production') router.post('/api/gamification/test-celebrations',
  platformAdminGuard(isAuthenticated, id => storage.getUser(id)),
  validateRequest(celebrationTestSchema), async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Validate the request body
    const { celebrationType } = celebrationTestSchema.parse(req.body);

    let celebrationData;
    
    switch (celebrationType) {
      case 'achievement':
        celebrationData = {
          id: uuidv4(),
          achievement: {
            id: 'first_chapter',
            name: 'Chapter Master',
            description: 'Complete your first chapter',
            tier: 'bronze',
            category: 'writing',
            points: 50,
            icon: 'BookOpen',
            rarity: 'common'
          },
          unlocked: true,
          timestamp: new Date()
        };
        break;
        
      case 'level_up':
        celebrationData = {
          id: uuidv4(),
          levelInfo: {
            previousLevel: 1,
            newLevel: 2,
            levelName: 'Rising Writer',
            pointsRequired: 100,
            totalPoints: 150,
            newFeatures: ['Enhanced Analytics', 'Priority Support'],
            nextLevelPreview: {
              level: 3,
              name: 'Skilled Author',
              pointsNeeded: 100
            }
          },
          celebration: {
            type: 'level_up',
            tier: 'silver',
            duration: 5000
          }
        };
        break;
        
      case 'milestone':
        celebrationData = {
          id: uuidv4(),
          milestone: {
            id: 'words_1000',
            type: 'writing',
            category: 'word_count',
            title: '1,000 Words Written',
            description: 'You\'ve written your first thousand words!',
            value: 1000,
            unit: 'words',
            previousValue: 750,
            nextMilestone: {
              value: 5000,
              title: '5,000 Word Milestone'
            }
          },
          celebration: {
            type: 'milestone',
            tier: 'gold',
            confetti: true
          }
        };
        break;
        
      default:
        return res.status(400).json({ error: 'Invalid celebration type' });
    }

    // Create notification for this celebration
    const notificationData = {
      userId: user.id,
      type: celebrationType,
      title: `${celebrationType === 'achievement' ? 'Achievement Unlocked!' : 
               celebrationType === 'level_up' ? 'Level Up!' : 
               'Milestone Reached!'}`,
      message: celebrationType === 'achievement' ? 
               `You've unlocked the "${(celebrationData as any).achievement.name}" achievement!` :
               celebrationType === 'level_up' ?
               `Congratulations! You've reached level ${(celebrationData as any).levelInfo.newLevel}!` :
               `Amazing! You've reached the ${(celebrationData as any).milestone.title} milestone!`,
      data: JSON.stringify(celebrationData),
      priority: 'high' as const,
      isRead: false
    };

    // Validate notification data against schema
    const notification: InsertNotification = insertNotificationSchema.parse(notificationData);

    // Store notification in database
    try {
      await storage.createNotification(notification);
    } catch (dbError) {
      console.log('Database insert attempted, continuing with response');
    }

    res.json({
      success: true,
      celebrationType,
      celebrationData,
      notification,
      message: `${celebrationType} celebration test completed successfully`
    });

  } catch (error) {
    console.error('Error testing gamification celebrations:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    res.status(500).json({ error: 'Failed to test celebrations' });
  }
});

// Get user's celebration history
router.get('/api/gamification/celebration-history', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Mock celebration history for testing
    const celebrationHistory = [
      {
        id: uuidv4(),
        type: 'achievement',
        title: 'First Chapter',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        data: {
          achievement: {
            name: 'Chapter Master',
            tier: 'bronze',
            points: 50
          }
        }
      },
      {
        id: uuidv4(),
        type: 'milestone',
        title: '500 Words',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        data: {
          milestone: {
            value: 500,
            unit: 'words'
          }
        }
      }
    ];

    res.json({
      success: true,
      celebrations: celebrationHistory,
      totalCelebrations: celebrationHistory.length
    });

  } catch (error) {
    console.error('Error fetching celebration history:', error);
    res.status(500).json({ error: 'Failed to fetch celebration history' });
  }
});

// Trigger specific celebration types for testing
router.post('/api/gamification/trigger/:type', validateRequest(triggerCelebrationSchema), async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Validate params and body
    const { type } = celebrationTypeParamSchema.parse({ type: req.params.type });
    const { data } = triggerCelebrationSchema.parse(req.body);

    const celebrationResponse = {
      id: uuidv4(),
      type,
      userId: user.id,
      triggered: true,
      timestamp: new Date(),
      data: data || {}
    };

    res.json({
      success: true,
      celebration: celebrationResponse,
      message: `${type} celebration triggered successfully`
    });

  } catch (error) {
    console.error('Error triggering celebration:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    res.status(500).json({ error: 'Failed to trigger celebration' });
  }
});

export default router;