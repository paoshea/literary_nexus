import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

// Security headers middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Enhanced JSON parsing with better error handling
app.use(express.json({ 
  limit: '10mb',
  type: ['application/json', 'text/plain']
}));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

// Add CORS and session cookie support for development environment
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With, Cookie');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    console.log('🏁 Starting BookBridge server...');
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log(`Database URL: ${process.env.DATABASE_URL ? 'Configured' : 'Missing'}`);
    
    const server = await registerRoutes(app);

    app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      let message = "Internal Server Error";
      
      // Handle specific error types
      if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: "Invalid JSON in request body" });
      }
      
      if (err.type === 'entity.too.large') {
        return res.status(413).json({ message: "Request entity too large" });
      }
      
      if (err.code === 'EBADCSRFTOKEN') {
        return res.status(403).json({ message: "Invalid CSRF token" });
      }
      
      if (status < 500) {
        message = err.message || "Bad Request";
      }
      
      // Log server errors but not client errors
      if (status >= 500) {
        log(`Error ${status}: ${err.message} - ${req.method} ${req.path}`);
        console.error('Server Error Details:', {
          error: err.message,
          stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
          url: req.url,
          method: req.method
        });
      }

      res.status(status).json({ 
        message,
        ...(process.env.NODE_ENV === 'development' && status >= 500 && { 
          stack: err.stack 
        })
      });
    });

    console.log('📦 Setting up static file serving...');
    
    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (app.get("env") === "development") {
      console.log('🔧 Development mode: Setting up Vite');
      await setupVite(app, server);
    } else {
      console.log('🏭 Production mode: Direct static serving');
      
      // Direct static file serving for production deployment
      const path = await import('path');
      const fs = await import('fs');
      
      // Check if dist directory exists
      const distPath = path.resolve(process.cwd(), 'dist');
      console.log(`📁 Checking for dist directory: ${distPath}`);
      
      if (fs.existsSync(distPath)) {
        console.log('✅ Dist directory found, serving built assets');
        serveStatic(app);
      } else {
        console.log('⚠️ No dist directory found, serving development assets');
        // Fallback to development mode if no built assets
        await setupVite(app, server);
      }
    }

    console.log('🌐 Starting server listener...');
    
    // ALWAYS serve the app on port 5000
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = process.env.PORT || 5000;
    server.listen({
      port: Number(port),
      host: "0.0.0.0",
      reusePort: true,
    }, () => {
      log(`serving on port ${port}`);
      console.log(`🚀 Server successfully started on port ${port}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log(`Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`);
      console.log(`✅ BookBridge backend is ready for requests`);
    });
  
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'Unknown error');
    process.exit(1);
  }
})();
