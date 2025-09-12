import { Request, Response, NextFunction } from 'express';
import type { AuthenticatedUser } from '@shared/schema';

export type AuthenticatedRequest = Request & { user: Request['user'] & AuthenticatedUser };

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