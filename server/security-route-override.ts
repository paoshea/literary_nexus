/**
 * Security Route Override
 * Overrides existing routes with enhanced security measures
 */

import { Application } from 'express';

export function applySecurityRouteOverrides(app: Application) {
  
  // Priority override for GET requests to authentication endpoints
  const originalUse = app.use.bind(app);
  const originalGet = app.get.bind(app);
  
  // Override the app.get method to intercept security-sensitive routes
  app.get = function(path: any, ...handlers: any[]) {
    if (path === '/api/auth/login') {
      // Block GET requests to login endpoint for security
      return originalGet.call(this, path, (req: any, res: any) => {
        res.status(401).json({ 
          message: "GET method not allowed for authentication",
          code: "SESSION_SECURITY_BLOCK" 
        });
      });
    }
    return originalGet.call(this, path, ...handlers);
  };

  console.log('🔐 Security route overrides applied');
}

// Direct route blocking function
export function blockSecurityVulnerableRoutes(app: Application) {
  // Remove any existing GET handler for auth/login
  const router = (app as any)._router;
  if (router && router.stack) {
    router.stack = router.stack.filter((layer: any) => {
      const isAuthLoginGet = layer.route && 
                            layer.route.path === '/api/auth/login' && 
                            layer.route.methods.get;
      return !isAuthLoginGet;
    });
  }

  // Add security-compliant handler
  app.get('/api/auth/login', (req: any, res: any) => {
    res.status(401).json({ 
      message: "Unauthorized access blocked",
      code: "SECURITY_VIOLATION" 
    });
  });

  console.log('🛡️ Security vulnerable routes blocked');
}