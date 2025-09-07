import { Request, Response, NextFunction } from 'express';
import { organizationService } from '../services/organizationService';
import type { Organization } from '@shared/schema';
import {
  TenantRequest,
  AuthenticatedTenantRequest,
  isAuthenticatedRequest,
  isAuthenticatedTenantRequest,
} from '../types';


/**
 * Tenant resolution middleware - determines current organization context
 * Supports multiple tenant resolution methods:
 * 1. Custom domain (publisher.bookbridge.com)
 * 2. Subdomain (publisher.platform.com) 
 * 3. Organization header (X-Organization-Id)
 * 4. Query parameter (?org=123)
 * 5. User's primary organization (fallback)
 */
export async function resolveTenant(req: Request, res: Response, next: NextFunction) {
  const tenantReq = req as TenantRequest;
  try {
    let organization: Organization | null = null;

    // Method 1: Custom domain resolution
    const host = tenantReq.get('host');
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
    if (!organization && tenantReq.headers['x-organization-id']) {
      const orgId = parseInt(tenantReq.headers['x-organization-id'] as string);
      if (!isNaN(orgId)) {
        organization = await organizationService.getOrganization(orgId);
      }
    }

    // Method 3: Query parameter
    if (!organization && tenantReq.query.org) {
      const orgId = parseInt(tenantReq.query.org as string);
      if (!isNaN(orgId)) {
        organization = await organizationService.getOrganization(orgId);
      }
    }

    // Method 4: User's primary organization (if authenticated)
    const authReq = tenantReq as AuthenticatedTenantRequest;
    if (authReq.user && authReq.user.primaryOrganizationId) {
      if (!organization) {
        const primaryOrgId = authReq.user.primaryOrganizationId;
        organization = await organizationService.getOrganization(primaryOrgId);
      }
    }

    // Attach tenant context to request
    tenantReq.tenant = organization || undefined;

    next();
  } catch (error) {
    console.error('Error resolving tenant:', error);
    next();
  }
}

/**
 * Tenant access control middleware - ensures user has access to current tenant
 */
export async function requireTenantAccess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!isAuthenticatedTenantRequest(req)) {
      return res.status(401).json({ error: 'Authentication and organization context required' });
    }
    const authTenantReq = req as AuthenticatedTenantRequest;

    // Check if user has access to this organization
    const hasAccess = await organizationService.hasOrganizationAccess(authTenantReq.tenant.id, authTenantReq.user.id);
    
    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied to this organization' });
    }

    // Get user's role and permissions in this organization
    const userRole = await organizationService.getUserRole(authTenantReq.tenant.id, authTenantReq.user.id);
    authTenantReq.userRole = userRole || undefined;

    // Attach permissions based on role
    if (userRole) {
      const organizationMembers = await organizationService.getOrganizationMembers(authTenantReq.tenant.id);
      const userMembership = organizationMembers.find(m => m.userId === authTenantReq.user.id);
      authTenantReq.userPermissions = userMembership?.permissions || {};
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
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!isAuthenticatedTenantRequest(req)) {
        return res.status(401).json({ error: 'Authentication and organization context required' });
      }
      const authTenantReq = req as AuthenticatedTenantRequest;

      // Platform owners have all permissions
      if (authTenantReq.user.platformRole === 'platform_owner' || authTenantReq.user.isPlatformAdmin) {
        return next();
      }

      if (!authTenantReq.userPermissions) {
        return res.status(403).json({ error: 'No permissions found' });
      }

      const resourcePermissions = authTenantReq.userPermissions[resource];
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
  
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!isAuthenticatedTenantRequest(req)) {
        return res.status(401).json({ error: 'Authentication and organization context required' });
      }
      const authTenantReq = req as AuthenticatedTenantRequest;
      // Platform owners have all roles
      if (authTenantReq.user.platformRole === 'platform_owner' || authTenantReq.user.isPlatformAdmin) {
        return next();
      }

      if (!authTenantReq.userRole || !allowedRoles.includes(authTenantReq.userRole)) {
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
  req: Request,
  baseFilter: T = {} as T
): T & { organizationId?: number } {
  const tenantReq = req as TenantRequest;
  if (tenantReq.tenant) {
    return {
      ...baseFilter,
      organizationId: tenantReq.tenant.id
    };
  }
  return baseFilter;
}

/**
 * White-label context helper - provides branding and settings
 */
export function getTenantBranding(req: Request) {
  const tenantReq = req as TenantRequest;
  if (!tenantReq.tenant?.settings) {
    return null;
  }

  const settings = tenantReq.tenant.settings as any;
  return {
    logo: settings.branding?.logo,
    primaryColor: settings.branding?.primaryColor || '#3B82F6',
    secondaryColor: settings.branding?.secondaryColor || '#64748B',
    customCSS: settings.branding?.customCSS,
    customFavicon: settings.branding?.customFavicon,
    organizationName: tenantReq.tenant.name,
    customDomain: tenantReq.tenant.domain,
    whiteLabel: settings.features?.whiteLabel || false
  };
}

/**
 * API access validation for enterprise integrations
 */
export function requireAPIAccess(req: Request, res: Response, next: NextFunction) {
  try {
    if (!isAuthenticatedTenantRequest(req)) {
      return res.status(401).json({ error: 'Authentication and organization context required for API access' });
    }

    const settings = req.tenant.settings as any;
    const hasAPIAccess = settings?.features?.apiAccess || false;

    if (!hasAPIAccess) {
      return res.status(403).json({ 
        error: 'API access not enabled for this organization. Please upgrade to an Enterprise plan.' 
      });
    }

    // Check if user has API permissions
    const hasAPIPermission = (req as AuthenticatedTenantRequest).userPermissions?.api?.read || (req as AuthenticatedTenantRequest).userPermissions?.api?.write;
    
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