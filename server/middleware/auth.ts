import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string | null;
    firstName?: string | null;
    lastName?: string | null;
    subscriptionTier?: string | null;
    platformRole?: string | null;
    isPlatformAdmin?: boolean | null;
    isFoundingMember?: boolean;
    isFoundingAuthor?: boolean | null;
    isFoundingReader?: boolean | null;
    foundingMemberNumber?: number | null;
    password?: string | null;
    stripeCustomerId?: string | null;
    primaryOrganizationId?: number | null;
  };
}

/**
 * Authentication middleware - ensures user is logged in
 */
export function isAuthenticated(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ error: 'Authentication required' });
}

/**
 * Platform admin middleware - ensures user has platform admin privileges
 */
export function requirePlatformAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.user.platformRole === 'platform_owner' || req.user.isPlatformAdmin) {
    return next();
  }

  res.status(403).json({ error: 'Platform admin access required' });
}