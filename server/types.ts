import type { Request } from 'express';
import type { AuthenticatedUser, Organization } from '@shared/schema';

// Augment Express's User interface to match our AuthenticatedUser
declare global {
  namespace Express {
    interface User extends AuthenticatedUser {}
  }
}

// Enhanced request interface for authenticated routes
export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

// Enhanced session interface for proper typing
declare module 'express-session' {
  interface SessionData {
    passport?: {
      user: AuthenticatedUser;
    };
    user?: AuthenticatedUser;
  }
}

// Type guard for AuthenticatedRequest
export function isAuthenticatedRequest(req: Request): req is AuthenticatedRequest {
  // Check that user exists and has an id property, which is a core part of AuthenticatedUser
  return !!req.user && typeof (req.user as AuthenticatedUser).id !== 'undefined';
}

// For routes with tenant context
export interface TenantRequest extends Request {
  tenant?: Organization;
  userRole?: string;
  userPermissions?: Record<string, any>;
}

export interface AuthenticatedTenantRequest extends TenantRequest {
  user: AuthenticatedUser;
}

export function isAuthenticatedTenantRequest(
  req: Request,
): req is AuthenticatedTenantRequest {
  const authTenantReq = req as AuthenticatedTenantRequest;
  return (
    !!authTenantReq.user &&
    typeof authTenantReq.user.id !== 'undefined' &&
    !!authTenantReq.tenant &&
    typeof authTenantReq.tenant.id !== 'undefined'
  );
}
