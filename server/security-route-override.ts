/**
 * Security Route Override
 * Overrides existing routes with enhanced security measures
 */

import type { Application, Request, Response, RequestHandler } from 'express';

export function applySecurityRouteOverrides(app: Application) {
  // Keep a bound reference to the original .get
  const originalGet = app.get.bind(app) as Application['get'];

  // Override the app.get method to intercept security-sensitive routes
  (app as any).get = function (path: any, ...handlers: RequestHandler[]) {
    if (path === '/api/auth/login') {
      // Block GET requests to login endpoint for security
      const securityBlock: RequestHandler = (req: Request, res: Response) => {
        res.status(401).json({
          message: 'GET method not allowed for authentication',
          code: 'SESSION_SECURITY_BLOCK',
        });
      };

      // NOTE: originalGet is already bound, so don't use .call(this,...)
      return (originalGet as any)(path, securityBlock);
    }

    // Pass-through for other routes
    return (originalGet as any)(path, ...handlers);
  };

  console.log('🔐 Security route overrides applied');
}

// Direct route blocking function
export function blockSecurityVulnerableRoutes(app: Application) {
  // Remove any existing GET handler for auth/login
  const router = (app as any)._router;
  if (router && Array.isArray(router.stack)) {
    router.stack = router.stack.filter((layer: any) => {
      const isAuthLoginGet =
        layer?.route?.path === '/api/auth/login' &&
        layer?.route?.methods?.get;
      return !isAuthLoginGet;
    });
  }

  // Add security-compliant handler
  app.get('/api/auth/login', (req: Request, res: Response) => {
    res.status(401).json({
      message: 'Unauthorized access blocked',
      code: 'SECURITY_VIOLATION',
    });
  });

  console.log('🛡️ Security vulnerable routes blocked');
}
