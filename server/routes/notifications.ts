import { Router } from 'express';
import { DatabaseStorage } from '../storage';
import { notifications, userNotificationSettings } from '../../shared/schema';
import { eq, desc, and, sql } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const storage = new DatabaseStorage();

// Get user notifications
router.get('/api/notifications', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    const userNotifications = await storage.db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, user.id))
      .orderBy(desc(notifications.createdAt))
      .limit(limit)
      .offset(offset);

    res.json(userNotifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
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

    let settings = await storage.db
      .select()
      .from(userNotificationSettings)
      .where(eq(userNotificationSettings.userId, user.id))
      .limit(1);

    if (settings.length === 0) {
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

      await storage.db.insert(userNotificationSettings).values(defaultSettings);
      res.json(defaultSettings);
    } else {
      res.json(settings[0]);
    }
  } catch (error) {
    console.error('Error fetching notification settings:', error);
    res.status(500).json({ error: 'Failed to fetch notification settings' });
  }
});

// Update user notification settings
router.put('/api/notifications/settings', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const updateData = req.body;
    delete updateData.userId; // Prevent userId modification
    delete updateData.id; // Prevent id modification

    await storage.db
      .update(userNotificationSettings)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(userNotificationSettings.userId, user.id));

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating notification settings:', error);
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

    const notificationId = req.params.id;

    await storage.db
      .update(notifications)
      .set({ isRead: true })
      .where(and(
        eq(notifications.id, notificationId),
        eq(notifications.userId, user.id)
      ));

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking notification as read:', error);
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

    await storage.db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, user.id));

    res.json({ success: true });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ error: 'Failed to mark all notifications as read' });
  }
});

// Create a new notification (internal use)
router.post('/api/notifications', async (req, res) => {
  try {
    const user = req.user as any;
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const notificationData = {
      id: uuidv4(),
      userId: req.body.userId || user.id,
      type: req.body.type,
      title: req.body.title,
      message: req.body.message,
      data: req.body.data ? JSON.stringify(req.body.data) : null,
      priority: req.body.priority || 'normal',
      scheduledFor: req.body.scheduledFor || null,
      isRead: false,
      createdAt: new Date()
    };

    await storage.db.insert(notifications).values(notificationData);
    res.json({ success: true, notification: notificationData });
  } catch (error) {
    console.error('Error creating notification:', error);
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

    const result = await storage.db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(
        eq(notifications.userId, user.id),
        eq(notifications.isRead, false)
      ));

    res.json({ count: result[0]?.count || 0 });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
});

export default router;