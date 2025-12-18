import { Router } from 'express';
import { isAuthenticated } from '../replitAuth';
import { familyPlanService } from '../services/family-plan-service';
import { educationalTutorService } from '../services/educational-tutor-service';
import type { Request, Response } from 'express';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email?: string;
    subscriptionTier?: string;
    [key: string]: any;
  };
}

export const familyRoutes = Router();

familyRoutes.post('/create', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { name, billingEmail } = req.body;
    if (!name) return res.status(400).json({ error: 'Family name is required' });

    const family = await familyPlanService.createFamily(userId, name, billingEmail);
    res.status(201).json({ success: true, family });
  } catch (error: any) {
    console.error('Error creating family:', error);
    res.status(400).json({ error: error.message || 'Failed to create family' });
  }
});

familyRoutes.get('/my-family', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const result = await familyPlanService.getUserFamily(userId);
    if (!result) {
      return res.json({ success: true, family: null, membership: null });
    }
    res.json({ success: true, ...result });
  } catch (error: any) {
    console.error('Error getting user family:', error);
    res.status(500).json({ error: 'Failed to get family information' });
  }
});

familyRoutes.get('/:familyId', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const userFamily = await familyPlanService.getUserFamily(userId);
    
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    const family = await familyPlanService.getFamily(familyId);
    res.json({ success: true, family });
  } catch (error: any) {
    console.error('Error getting family:', error);
    res.status(500).json({ error: 'Failed to get family' });
  }
});

familyRoutes.get('/:familyId/members', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const userFamily = await familyPlanService.getUserFamily(userId);
    
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    const members = await familyPlanService.getFamilyMembers(familyId);
    res.json({ success: true, members });
  } catch (error: any) {
    console.error('Error getting family members:', error);
    res.status(500).json({ error: 'Failed to get family members' });
  }
});

familyRoutes.get('/:familyId/dashboard', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const userFamily = await familyPlanService.getUserFamily(userId);
    
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    const dashboard = await familyPlanService.getFamilyDashboard(familyId);
    res.json({ success: true, ...dashboard });
  } catch (error: any) {
    console.error('Error getting family dashboard:', error);
    res.status(500).json({ error: 'Failed to get family dashboard' });
  }
});

familyRoutes.post('/:familyId/invite', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const { email, role, ageGroup } = req.body;

    if (!email) return res.status(400).json({ error: 'Email is required' });

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    if (!['owner', 'parent'].includes(userFamily.membership.role)) {
      return res.status(403).json({ error: 'Only owners and parents can invite members' });
    }

    const invitation = await familyPlanService.inviteMember(familyId, userId, email, role, ageGroup);
    res.status(201).json({ success: true, invitation });
  } catch (error: any) {
    console.error('Error inviting family member:', error);
    res.status(400).json({ error: error.message || 'Failed to invite member' });
  }
});

familyRoutes.post('/accept-invitation', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Invitation token is required' });

    const member = await familyPlanService.acceptInvitation(token, userId);
    res.json({ success: true, member });
  } catch (error: any) {
    console.error('Error accepting invitation:', error);
    res.status(400).json({ error: error.message || 'Failed to accept invitation' });
  }
});

familyRoutes.delete('/:familyId/members/:memberId', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const memberUserId = req.params.memberId;

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    if (!['owner', 'parent'].includes(userFamily.membership.role)) {
      return res.status(403).json({ error: 'Only owners and parents can remove members' });
    }

    await familyPlanService.removeMember(familyId, memberUserId, userId);
    res.json({ success: true, message: 'Member removed successfully' });
  } catch (error: any) {
    console.error('Error removing family member:', error);
    res.status(400).json({ error: error.message || 'Failed to remove member' });
  }
});

familyRoutes.get('/:familyId/parental-controls/:childUserId', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const childUserId = req.params.childUserId;

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    if (!['owner', 'parent'].includes(userFamily.membership.role)) {
      return res.status(403).json({ error: 'Only parents can view parental controls' });
    }

    const controls = await familyPlanService.getParentalControls(familyId, childUserId);
    res.json({ success: true, controls });
  } catch (error: any) {
    console.error('Error getting parental controls:', error);
    res.status(500).json({ error: 'Failed to get parental controls' });
  }
});

familyRoutes.put('/:familyId/parental-controls/:childUserId', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const childUserId = req.params.childUserId;
    const updates = req.body;

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    if (!['owner', 'parent'].includes(userFamily.membership.role)) {
      return res.status(403).json({ error: 'Only parents can update parental controls' });
    }

    const controls = await familyPlanService.updateParentalControls(familyId, childUserId, userId, updates);
    res.json({ success: true, controls });
  } catch (error: any) {
    console.error('Error updating parental controls:', error);
    res.status(400).json({ error: error.message || 'Failed to update parental controls' });
  }
});

familyRoutes.post('/:familyId/use-credits', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const { credits, featureType, description } = req.body;

    if (!credits || !featureType) {
      return res.status(400).json({ error: 'Credits and feature type are required' });
    }

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    const result = await familyPlanService.useCredits(familyId, userId, credits, featureType, description);
    res.json({ success: result.success, remainingCredits: result.remainingCredits });
  } catch (error: any) {
    console.error('Error using family credits:', error);
    res.status(400).json({ error: error.message || 'Failed to use credits' });
  }
});

familyRoutes.get('/:familyId/credit-usage', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const userFamily = await familyPlanService.getUserFamily(userId);
    
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    const usage = await familyPlanService.getCreditUsage(familyId);
    res.json({ success: true, usage });
  } catch (error: any) {
    console.error('Error getting credit usage:', error);
    res.status(500).json({ error: 'Failed to get credit usage' });
  }
});

familyRoutes.get('/:familyId/reading-activity', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const familyId = parseInt(req.params.familyId);
    const targetUserId = req.query.userId as string;
    const days = parseInt(req.query.days as string) || 30;

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily || userFamily.family.id !== familyId) {
      return res.status(403).json({ error: 'Not a member of this family' });
    }

    const activity = await familyPlanService.getReadingActivity(familyId, targetUserId, days);
    res.json({ success: true, activity });
  } catch (error: any) {
    console.error('Error getting reading activity:', error);
    res.status(500).json({ error: 'Failed to get reading activity' });
  }
});

familyRoutes.post('/cancel', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily) {
      return res.status(404).json({ error: 'No family subscription found' });
    }

    await familyPlanService.cancelFamily(userFamily.family.id, userId);
    res.json({ success: true, message: 'Family subscription cancelled' });
  } catch (error: any) {
    console.error('Error cancelling family:', error);
    res.status(400).json({ error: error.message || 'Failed to cancel subscription' });
  }
});

familyRoutes.get('/tutor/session-types', isAuthenticated, (req: AuthenticatedRequest, res: Response) => {
  try {
    const sessionTypes = educationalTutorService.getSessionTypes();
    res.json({ success: true, sessionTypes });
  } catch (error: any) {
    console.error('Error getting session types:', error);
    res.status(500).json({ error: 'Failed to get session types' });
  }
});

familyRoutes.post('/tutor/start', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { sessionType, bookId, chapterId } = req.body;
    if (!sessionType) return res.status(400).json({ error: 'Session type is required' });

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily) {
      return res.status(403).json({ error: 'Family plan subscription required for AI Tutor' });
    }

    const session = await educationalTutorService.startSession(
      userFamily.family.id,
      userId,
      sessionType,
      bookId,
      chapterId
    );
    res.status(201).json({ success: true, session });
  } catch (error: any) {
    console.error('Error starting tutor session:', error);
    res.status(400).json({ error: error.message || 'Failed to start tutor session' });
  }
});

familyRoutes.post('/tutor/message', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { sessionId, message } = req.body;
    if (!sessionId || !message) {
      return res.status(400).json({ error: 'Session ID and message are required' });
    }

    const result = await educationalTutorService.continueSession(sessionId, userId, message);
    res.json({ success: true, ...result });
  } catch (error: any) {
    console.error('Error sending tutor message:', error);
    res.status(400).json({ error: error.message || 'Failed to send message' });
  }
});

familyRoutes.post('/tutor/end', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { sessionId, progressNotes } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'Session ID is required' });

    const session = await educationalTutorService.endSession(sessionId, userId, progressNotes);
    res.json({ success: true, session });
  } catch (error: any) {
    console.error('Error ending tutor session:', error);
    res.status(400).json({ error: error.message || 'Failed to end session' });
  }
});

familyRoutes.get('/tutor/sessions', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily) {
      return res.status(403).json({ error: 'Family plan subscription required' });
    }

    const limit = parseInt(req.query.limit as string) || 20;
    const sessions = await educationalTutorService.getUserSessions(userFamily.family.id, userId, limit);
    res.json({ success: true, sessions });
  } catch (error: any) {
    console.error('Error getting tutor sessions:', error);
    res.status(500).json({ error: 'Failed to get tutor sessions' });
  }
});

familyRoutes.get('/tutor/parent-review', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const userFamily = await familyPlanService.getUserFamily(userId);
    if (!userFamily) {
      return res.status(403).json({ error: 'Family plan subscription required' });
    }

    if (!['owner', 'parent'].includes(userFamily.membership.role)) {
      return res.status(403).json({ error: 'Only parents can review sessions' });
    }

    const sessions = await educationalTutorService.getSessionForParentReview(userFamily.family.id, userId);
    res.json({ success: true, sessions });
  } catch (error: any) {
    console.error('Error getting sessions for review:', error);
    res.status(500).json({ error: 'Failed to get sessions for review' });
  }
});

familyRoutes.post('/tutor/parent-review/:sessionId', isAuthenticated, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const sessionId = parseInt(req.params.sessionId);
    const { notes } = req.body;

    if (!notes) return res.status(400).json({ error: 'Review notes are required' });

    const session = await educationalTutorService.addParentReview(sessionId, userId, notes);
    res.json({ success: true, session });
  } catch (error: any) {
    console.error('Error adding parent review:', error);
    res.status(400).json({ error: error.message || 'Failed to add review' });
  }
});
