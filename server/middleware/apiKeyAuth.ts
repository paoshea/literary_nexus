import { Request, Response, NextFunction } from 'express';
import { apiKeyService } from '../api-key-service';
import type { OrganizationApiKey } from '../../shared/schema';

export interface ApiKeyRequest extends Request {
  apiKey?: {
    keyRecord: OrganizationApiKey;
    organizationId: number;
    permissions: Record<string, any>;
  };
}

/**
 * API Key Authentication Middleware
 * Validates API keys using the Authorization: Bearer scheme
 * Provides constant-time comparison and proper security
 */
export function authenticateApiKey() {
  return async (req: Request, res: Response, next: NextFunction) => {
    const apiReq = req as ApiKeyRequest;
    
    try {
      // Extract Authorization header
      const authHeader = req.get('Authorization');
      
      if (!authHeader) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'Authorization header is required for API access'
        });
      }
      
      // Validate Bearer scheme
      const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/);
      if (!bearerMatch) {
        return res.status(401).json({
          error: 'Invalid authorization scheme',
          message: 'Authorization header must use Bearer scheme: "Authorization: Bearer <api_key>"'
        });
      }
      
      const apiKey = bearerMatch[1];
      
      // Validate the API key
      const validation = await apiKeyService.validateApiKey(apiKey);
      
      if (!validation.isValid || !validation.keyRecord) {
        // Log suspicious activity (rate limiting could be added here)
        const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
        console.warn(`[SECURITY] Invalid API key attempt from ${clientIP}`, {
          userAgent: req.get('User-Agent'),
          path: req.path,
          method: req.method,
          timestamp: new Date().toISOString()
        });
        
        return res.status(401).json({
          error: 'Invalid API key',
          message: 'The provided API key is invalid, revoked, or expired'
        });
      }
      
      // Attach API key context to request
      apiReq.apiKey = {
        keyRecord: validation.keyRecord,
        organizationId: validation.organizationId!,
        permissions: validation.permissions || {}
      };
      
      // Log successful authentication for audit trail
      console.info(`[API_AUTH] Successful authentication`, {
        organizationId: validation.organizationId,
        keyName: validation.keyRecord.name,
        keyId: validation.keyRecord.id,
        clientIP: req.ip || req.connection.remoteAddress,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString()
      });
      
      next();
      
    } catch (error) {
      console.error('[API_AUTH] Authentication error:', error);
      return res.status(500).json({
        error: 'Authentication failed',
        message: 'An error occurred during API key validation'
      });
    }
  };
}

/**
 * API Permission Middleware
 * Validates that the API key has the required permissions for the resource
 */
export function requireApiPermission(resource: string, action: 'read' | 'write' | 'delete') {
  return (req: Request, res: Response, next: NextFunction) => {
    const apiReq = req as ApiKeyRequest;
    
    if (!apiReq.apiKey) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'API key authentication is required'
      });
    }
    
    const { permissions } = apiReq.apiKey;
    
    // Check if the API key has the required permission
    const resourcePermissions = permissions[resource];
    if (!resourcePermissions || !resourcePermissions[action]) {
      console.warn(`[API_AUTHZ] Permission denied`, {
        organizationId: apiReq.apiKey.organizationId,
        keyName: apiReq.apiKey.keyRecord.name,
        requiredPermission: `${resource}.${action}`,
        availablePermissions: Object.keys(permissions),
        clientIP: req.ip || req.connection.remoteAddress,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString()
      });
      
      return res.status(403).json({
        error: 'Insufficient permissions',
        message: `API key does not have ${action} access to ${resource}`,
        required: `${resource}.${action}`
      });
    }
    
    next();
  };
}

/**
 * Organization Context Middleware for API Keys
 * Ensures the API key belongs to the specified organization
 */
export function requireApiOrganizationAccess() {
  return (req: Request, res: Response, next: NextFunction) => {
    const apiReq = req as ApiKeyRequest;
    
    if (!apiReq.apiKey) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'API key authentication is required'
      });
    }
    
    // Get organization ID from route parameters or query
    const routeOrgId = parseInt(req.params.organizationId) || parseInt(req.query.organizationId as string);
    
    if (routeOrgId && routeOrgId !== apiReq.apiKey.organizationId) {
      console.warn(`[API_AUTHZ] Organization access denied`, {
        keyOrganizationId: apiReq.apiKey.organizationId,
        requestedOrganizationId: routeOrgId,
        keyName: apiReq.apiKey.keyRecord.name,
        clientIP: req.ip || req.connection.remoteAddress,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString()
      });
      
      return res.status(403).json({
        error: 'Organization access denied',
        message: 'API key does not have access to the requested organization'
      });
    }
    
    next();
  };
}

/**
 * API Rate Limiting Middleware
 * Basic rate limiting based on API key usage
 */
export function apiRateLimit(requestsPerMinute: number = 60) {
  const keyUsage = new Map<number, { count: number; resetTime: number }>();
  
  return (req: Request, res: Response, next: NextFunction) => {
    const apiReq = req as ApiKeyRequest;
    
    if (!apiReq.apiKey) {
      return next(); // Skip rate limiting for non-API requests
    }
    
    const keyId = apiReq.apiKey.keyRecord.id;
    const now = Date.now();
    const windowStart = Math.floor(now / 60000) * 60000; // 1-minute windows
    
    let usage = keyUsage.get(keyId);
    if (!usage || usage.resetTime !== windowStart) {
      usage = { count: 0, resetTime: windowStart };
      keyUsage.set(keyId, usage);
    }
    
    usage.count++;
    
    if (usage.count > requestsPerMinute) {
      console.warn(`[API_RATE_LIMIT] Rate limit exceeded`, {
        organizationId: apiReq.apiKey.organizationId,
        keyName: apiReq.apiKey.keyRecord.name,
        requests: usage.count,
        limit: requestsPerMinute,
        clientIP: req.ip || req.connection.remoteAddress,
        timestamp: new Date().toISOString()
      });
      
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: `API key has exceeded the rate limit of ${requestsPerMinute} requests per minute`,
        retryAfter: Math.ceil((windowStart + 60000 - now) / 1000)
      });
    }
    
    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit': requestsPerMinute.toString(),
      'X-RateLimit-Remaining': (requestsPerMinute - usage.count).toString(),
      'X-RateLimit-Reset': Math.ceil((windowStart + 60000) / 1000).toString()
    });
    
    next();
  };
}

/**
 * Combined API Authentication and Authorization Middleware
 * Convenience middleware that combines authentication and basic permissions
 */
export function authenticateAndAuthorizeApi(
  resource: string, 
  action: 'read' | 'write' | 'delete',
  rateLimit: number = 60
) {
  return [
    authenticateApiKey(),
    requireApiOrganizationAccess(),
    requireApiPermission(resource, action),
    apiRateLimit(rateLimit)
  ];
}