import { Router } from 'express';
import { DatabaseStorage } from '../storage';
import { z } from 'zod';
import { insertNotificationSchema, insertUserNotificationSettingsSchema } from '../../shared/schema';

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

// Query parameter validation schemas
const notificationQuerySchema = z.object({
  limit: z.string().optional().transform(val => val ? parseInt(val) : 20),
  offset: z.string().optional().transform(val => val ? parseInt(val) : 0)
});

const notificationIdSchema = z.object({
  id: z.string().regex(/^[1-9]\d*$/, 'Invalid notification ID').refine(
    value => Number(value) <= 2147483647, 'Invalid notification ID')
});

// Get user notifications
router.get('/api/notifications', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Validate query parameters
    const { limit, offset } = notificationQuerySchema.parse(req.query);

    const userNotifications = await storage.getUserNotifications(user.id, limit, offset);

    res.json(userNotifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid query parameters',
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Get user notification settings
router.get('/api/notifications/settings', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let settings = await storage.getUserNotificationSettings(user.id);

    if (!settings) {
      // Create default settings
      const defaultSettings = {
        userId: user.id,
        enableRealTime: true,
        enableDailySummary: true,
        enableWeeklyHighlights: true,
        enableMonthlyReports: true,
        enableAchievements: true,
        enableMilestones: true,
        quietHoursStart: '22:00',
        quietHoursEnd: '08:00',
        preferredTime: '09:00'
      };

      settings = await storage.createUserNotificationSettings(defaultSettings);
      res.json(settings);
    } else {
      res.json(settings);
    }
  } catch (error) {
    console.error('Error fetching notification settings:', error);
    res.status(500).json({ error: 'Failed to fetch notification settings' });
  }
});

// Update user notification settings
router.put('/api/notifications/settings', validateRequest(insertUserNotificationSettingsSchema), async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Validate the parsed request body
    const validatedData = insertUserNotificationSettingsSchema.parse(req.body);

    await storage.updateUserNotificationSettings(user.id, validatedData);

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating notification settings:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    res.status(500).json({ error: 'Failed to update notification settings' });
  }
});

// Mark notification as read
router.post('/api/notifications/:id/read', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Validate notification ID parameter
    const { id: notificationId } = notificationIdSchema.parse({ id: req.params.id });

    // Use storage interface method to mark notification as read with user verification
    if (!await storage.markNotificationAsRead(notificationId, user.id)) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid notification ID',
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// Mark all notifications as read
router.post('/api/notifications/mark-all-read', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    await storage.markAllNotificationsAsRead(user.id);

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: 'Failed to mark all notifications as read' });
  }
});

// Create a new notification (internal use)
router.post('/api/notifications', validateRequest(insertNotificationSchema), async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // Validate and transform the request body
    const validatedData = insertNotificationSchema.parse(req.body);
    
    const notificationData = {
      userId: user.id,
      type: validatedData.type,
      title: validatedData.title,
      content: validatedData.content,
      message: validatedData.message,
      data: validatedData.data ?? null,
      priority: validatedData.priority || 'normal',
      scheduledFor: validatedData.scheduledFor || null,
      isRead: false
    };

    const notification = await storage.createNotification(notificationData);
    res.json({ success: true, notification });
  } catch (error) {
    console.error('Error creating notification:', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Validation failed',
        details: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }))
      });
    }
    res.status(500).json({ error: 'Failed to create notification' });
  }
});

// Get unread notification count
router.get('/api/notifications/unread-count', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const count = await storage.getUnreadNotificationCount(user.id);

    res.json({ count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
});

export default router;