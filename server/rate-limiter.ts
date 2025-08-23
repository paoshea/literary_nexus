/**
 * Rate Limiting Middleware
 * Implements rate limiting to prevent abuse and brute force attacks
 */

import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number = 5, windowMs: number = 15 * 60 * 1000) { // 5 requests per 15 minutes
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    
    // Clean up expired entries every 5 minutes
    setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  private cleanup() {
    const now = Date.now();
    for (const key in this.store) {
      if (this.store[key].resetTime < now) {
        delete this.store[key];
      }
    }
  }

  private getKey(req: Request): string {
    // Use IP address and endpoint as key
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const endpoint = req.path;
    return `${ip}:${endpoint}`;
  }

  middleware = (req: Request, res: Response, next: NextFunction) => {
    const key = this.getKey(req);
    const now = Date.now();
    
    if (!this.store[key]) {
      this.store[key] = {
        count: 1,
        resetTime: now + this.windowMs
      };
      return next();
    }

    const record = this.store[key];
    
    // Reset if window has passed
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + this.windowMs;
      return next();
    }

    // Check if limit exceeded
    if (record.count >= this.maxRequests) {
      const remainingTime = Math.ceil((record.resetTime - now) / 1000);
      
      res.set({
        'X-RateLimit-Limit': this.maxRequests.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': new Date(record.resetTime).toISOString(),
        'Retry-After': remainingTime.toString()
      });
      
      return res.status(429).json({
        message: 'Too many requests. Please try again later.',
        retryAfter: remainingTime
      });
    }

    // Increment counter
    record.count++;
    
    res.set({
      'X-RateLimit-Limit': this.maxRequests.toString(),
      'X-RateLimit-Remaining': (this.maxRequests - record.count).toString(),
      'X-RateLimit-Reset': new Date(record.resetTime).toISOString()
    });
    
    next();
  };
}

// Create different rate limiters for different endpoint types
export const authRateLimit = new RateLimiter(5, 15 * 60 * 1000).middleware;  // 5 login attempts per 15 minutes
export const generalRateLimit = new RateLimiter(100, 60 * 1000).middleware;  // 100 requests per minute
export const uploadRateLimit = new RateLimiter(10, 60 * 1000).middleware;    // 10 uploads per minute