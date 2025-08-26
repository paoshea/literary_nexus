import { Request, Response, NextFunction } from 'express';
import { organizationService } from '../services/organizationService';
import type { Organization, User } from '../../shared/schema';

export interface TenantRequest extends Request {
  tenant?: Organization;
  userRole?: string;
  userPermissions?: Record<string, any>;
}

export interface AuthenticatedTenantRequest extends TenantRequest {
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
 * Tenant resolution middleware - determines current organization context
 * Supports multiple tenant resolution methods:
 * 1. Custom domain (publisher.bookbridge.com)
 * 2. Subdomain (publisher.platform.com) 
 * 3. Organization header (X-Organization-Id)
 * 4. Query parameter (?org=123)
 * 5. User's primary organization (fallback)
 */
export async function resolveTenant(req: TenantRequest, res: Response, next: NextFunction) {
  try {
    let organization: Organization | null = null;

    // Method 1: Custom domain resolution
    const host = req.get('host');
    if (host && !host.includes('localhost') && !host.includes('127.0.0.1')) {
      // Check if this is a custom domain
      organization = await organizationService.getOrganizationByDomain(host);
      
      if (!organization && host.includes('.')) {
        // Try subdomain extraction (publisher.bookbridge.com)
        const subdomain = host.split('.')[0];
        if (subdomain !== 'www' && subdomain !== 'api') {
          organization = await organizationService.getOrganizationBySlug(subdomain);
        }
      }
    }

    // Method 2: Organization header
    if (!organization && req.headers['x-organization-id']) {
      const orgId = parseInt(req.headers['x-organization-id'] as string);
      if (!isNaN(orgId)) {
        organization = await organizationService.getOrganization(orgId);
      }
    }

    // Method 3: Query parameter
    if (!organization && req.query.org) {
      const orgId = parseInt(req.query.org as string);
      if (!isNaN(orgId)) {
        organization = await organizationService.getOrganization(orgId);
      }
    }

    // Method 4: User's primary organization (if authenticated)
    if (!organization && req.user && (req.user as any).primaryOrganizationId) {
      const primaryOrgId = (req.user as any).primaryOrganizationId;
      organization = await organizationService.getOrganization(primaryOrgId);
    }

    // Attach tenant context to request
    req.tenant = organization || undefined;

    next();
  } catch (error) {
    console.error('Error resolving tenant:', error);
    next();
  }
}

/**
 * Tenant access control middleware - ensures user has access to current tenant
 */
export async function requireTenantAccess(req: AuthenticatedTenantRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!req.tenant) {
      return res.status(400).json({ error: 'No organization context found' });
    }

    // Check if user has access to this organization
    const hasAccess = await organizationService.hasOrganizationAccess(req.tenant.id, req.user.id);
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied to this organization' });
    }

    // Get user's role and permissions in this organization
    const userRole = await organizationService.getUserRole(req.tenant.id, req.user.id);
    req.userRole = userRole || undefined;

    // Attach permissions based on role
    if (userRole) {
      const organizationMembers = await organizationService.getOrganizationMembers(req.tenant.id);
      const userMembership = organizationMembers.find(m => m.userId === req.user.id);
      req.userPermissions = userMembership?.permissions || {};
    }

    next();
  } catch (error) {
    console.error('Error checking tenant access:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Permission-based access control middleware
 */
export function requirePermission(resource: string, action: 'read' | 'write' | 'delete') {
  return (req: AuthenticatedTenantRequest, res: Response, next: NextFunction) => {
    try {
      // Platform owners have all permissions
      if ((req.user as any).platformRole === 'platform_owner' || (req.user as any).isPlatformAdmin) {
        return next();
      }

      if (!req.userPermissions) {
        return res.status(403).json({ error: 'No permissions found' });
      }

      const resourcePermissions = req.userPermissions[resource];
      if (!resourcePermissions || !resourcePermissions[action]) {
        return res.status(403).json({ 
          error: `Insufficient permissions: ${action} access to ${resource} required` 
        });
      }

      next();
    } catch (error) {
      console.error('Error checking permissions:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

/**
 * Role-based access control middleware
 */
export function requireRole(roles: string | string[]) {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req: AuthenticatedTenantRequest, res: Response, next: NextFunction) => {
    try {
      // Platform owners have all roles
      if ((req.user as any).platformRole === 'platform_owner' || (req.user as any).isPlatformAdmin) {
        return next();
      }

      if (!req.userRole || !allowedRoles.includes(req.userRole)) {
        return res.status(403).json({ 
          error: `Access denied: Requires one of roles: ${allowedRoles.join(', ')}` 
        });
      }

      next();
    } catch (error) {
      console.error('Error checking role:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

/**
 * Data isolation helper - adds organization filter to queries
 */
export function applyTenantFilter<T extends Record<string, any>>(
  req: TenantRequest, 
  baseFilter: T = {} as T
): T & { organizationId?: number } {
  if (req.tenant) {
    return {
      ...baseFilter,
      organizationId: req.tenant.id
    };
  }
  return baseFilter;
}

/**
 * White-label context helper - provides branding and settings
 */
export function getTenantBranding(req: TenantRequest) {
  if (!req.tenant?.settings) {
    return null;
  }

  const settings = req.tenant.settings as any;
  return {
    logo: settings.branding?.logo,
    primaryColor: settings.branding?.primaryColor || '#3B82F6',
    secondaryColor: settings.branding?.secondaryColor || '#64748B',
    customCSS: settings.branding?.customCSS,
    customFavicon: settings.branding?.customFavicon,
    organizationName: req.tenant.name,
    customDomain: req.tenant.domain,
    whiteLabel: settings.features?.whiteLabel || false
  };
}

/**
 * API access validation for enterprise integrations
 */
export function requireAPIAccess(req: AuthenticatedTenantRequest, res: Response, next: NextFunction) {
  try {
    // Check if organization has API access enabled
    if (!req.tenant) {
      return res.status(400).json({ error: 'Organization context required for API access' });
    }

    const settings = req.tenant.settings as any;
    const hasAPIAccess = settings?.features?.apiAccess || false;

    if (!hasAPIAccess) {
      return res.status(403).json({ 
        error: 'API access not enabled for this organization. Please upgrade to an Enterprise plan.' 
      });
    }

    // Check if user has API permissions
    const hasAPIPermission = req.userPermissions?.api?.read || req.userPermissions?.api?.write;
    
    if (!hasAPIPermission) {
      return res.status(403).json({ 
        error: 'User does not have API access permissions' 
      });
    }

    next();
  } catch (error) {
    console.error('Error checking API access:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}