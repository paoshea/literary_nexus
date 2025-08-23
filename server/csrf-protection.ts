/**
 * CSRF Protection Middleware
 * Implements Cross-Site Request Forgery protection
 */

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

interface CSRFRequest extends Request {
  session: any;
}

class CSRFProtection {
  private tokenLength = 32;
  
  generateToken(): string {
    return crypto.randomBytes(this.tokenLength).toString('hex');
  }

  // Middleware to generate and set CSRF token
  generateCSRFToken = (req: Request, res: Response, next: NextFunction) => {
    const csrfReq = req as CSRFRequest;
    
    if (!csrfReq.session.csrfToken) {
      csrfReq.session.csrfToken = this.generateToken();
    }

    // Set token in response headers for client to use
    res.setHeader('X-CSRF-Token', csrfReq.session.csrfToken);
    
    next();
  };

  // Middleware to validate CSRF token
  validateCSRFToken = (req: Request, res: Response, next: NextFunction) => {
    const csrfReq = req as CSRFRequest;
    
    // Skip CSRF validation for safe methods
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      return next();
    }

    // Skip CSRF validation for API authentication endpoints (they use other protection)
    if (req.path.startsWith('/api/auth/')) {
      return next();
    }

    const sessionToken = csrfReq.session.csrfToken;
    const clientToken = req.headers['x-csrf-token'] || req.body.csrfToken;

    if (!sessionToken) {
      return res.status(403).json({ 
        message: 'CSRF token not found in session',
        error: 'CSRF_TOKEN_MISSING' 
      });
    }

    if (!clientToken) {
      return res.status(403).json({ 
        message: 'CSRF token required',
        error: 'CSRF_TOKEN_REQUIRED' 
      });
    }

    // Use constant-time comparison to prevent timing attacks
    if (!this.constantTimeCompare(sessionToken, clientToken as string)) {
      return res.status(403).json({ 
        message: 'Invalid CSRF token',
        error: 'CSRF_TOKEN_INVALID' 
      });
    }

    next();
  };

  private constantTimeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return result === 0;
  }

  // Endpoint to get CSRF token for clients
  getCSRFToken = (req: Request, res: Response) => {
    const csrfReq = req as CSRFRequest;
    
    if (!csrfReq.session.csrfToken) {
      csrfReq.session.csrfToken = this.generateToken();
    }

    res.json({ 
      csrfToken: csrfReq.session.csrfToken 
    });
  };
}

export const csrfProtection = new CSRFProtection();

// Export middlewares
export const generateCSRFToken = csrfProtection.generateCSRFToken;
export const validateCSRFToken = csrfProtection.validateCSRFToken;
export const getCSRFToken = csrfProtection.getCSRFToken;