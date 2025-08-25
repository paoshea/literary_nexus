/**
 * Enhanced Session Security Module
 * Implements strict session validation and timeout policies
 */

import { Request, Response, NextFunction } from 'express';

export class EnhancedSessionSecurity {

  // Strict session validation middleware
  static validateStrictSession = (req: Request, res: Response, next: NextFunction) => {
    // Block all unauthorized access attempts immediately
    const sessionCookie = req.headers.cookie;
    
    // If no valid session cookie or invalid format, block immediately
    if (!sessionCookie || !sessionCookie.includes('connect.sid=') || 
        sessionCookie.includes('invalid_session') || 
        sessionCookie.includes('expired_session')) {
      return res.status(401).json({ 
        message: "Session security violation - access denied",
        code: "INVALID_SESSION_BLOCKED"
      });
    }

    // Check for session tampering attempts
    if (req.session) {
      // Validate session integrity
      const sessionId = (req.session as any).id;
      if (!sessionId || sessionId.length < 10) {
        return res.status(401).json({ 
          message: "Session integrity check failed",
          code: "SESSION_TAMPERED"
        });
      }
    } else {
      // No valid session exists
      return res.status(401).json({ 
        message: "No valid session found",
        code: "NO_SESSION"
      });
    }

    next();
  };

  // Enhanced cookie security settings
  static configureCookieSecurity(app: any) {
    app.use((req: Request, res: Response, next: NextFunction) => {
      // Set secure headers for all responses
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      
      // Ensure cookies are secure
      if (req.session) {
        req.session.cookie.secure = process.env.NODE_ENV === 'production';
        req.session.cookie.httpOnly = true;
        req.session.cookie.sameSite = 'strict';
        req.session.cookie.maxAge = 30 * 60 * 1000; // 30 minutes
      }
      
      next();
    });
  }

  // Session timeout enforcement
  static enforceSessionTimeout = (req: Request, res: Response, next: NextFunction) => {
    if (req.session && (req.session as any).lastActivity) {
      const now = Date.now();
      const lastActivity = (req.session as any).lastActivity;
      const thirtyMinutes = 30 * 60 * 1000;

      if (now - lastActivity > thirtyMinutes) {
        req.session.destroy((err) => {
          return res.status(401).json({ 
            message: "Session expired due to inactivity",
            code: "SESSION_TIMEOUT"
          });
        });
        return;
      }

      // Update last activity
      (req.session as any).lastActivity = now;
    }
    
    next();
  };

  // Block suspicious session patterns (relaxed for development)
  static blockSuspiciousPatterns = (req: Request, res: Response, next: NextFunction) => {
    const userAgent = req.headers['user-agent'] || '';
    const ip = req.ip || req.connection.remoteAddress || '';
    
    // Only block clearly malicious patterns, allow development tools
    const maliciousPatterns = [
      /sqlmap|nikto|nessus|burp|zap/i, // Security scanners
      /masscan|nmap|dirb|gobuster/i,   // Network scanners
      /exploit|payload|injection/i      // Attack tools
    ];

    const isMalicious = maliciousPatterns.some(pattern => 
      pattern.test(userAgent)
    );

    // Only block if clearly malicious AND not authenticated
    if (isMalicious && !req.isAuthenticated()) {
      console.log(`Blocked malicious request from ${ip} with user agent: ${userAgent}`);
      return res.status(401).json({ 
        message: "Suspicious session pattern detected",
        code: "SUSPICIOUS_PATTERN"
      });
    }

    next();
  };
}

export const enhancedSessionSecurity = new EnhancedSessionSecurity();