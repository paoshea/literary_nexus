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

// Enhanced CORS and session cookie support
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Origin', req.headers.origin || 'http://localhost:5000');
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS,PATCH');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length, X-Requested-With, Cookie, Set-Cookie, X-CSRF-Token');
  res.header('Access-Control-Expose-Headers', 'Set-Cookie');
  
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

    // Apply immediate database performance improvements BEFORE Vite setup
    // so API routes are registered before catch-all Vite middleware
    try {
      console.log('🚀 Applying database performance optimizations...');
      const { applyPerformanceIndexes } = await import('./performance-indexes');
      const { setupDatabaseHealthAPI } = await import('./database-health-api');
      
      // Apply performance indexes
      const indexResults = await applyPerformanceIndexes();
      console.log(`✅ Database optimization complete: ${indexResults.applied} indexes applied`);
      
      // Setup health monitoring endpoints
      setupDatabaseHealthAPI(app);
      console.log('📊 Database health monitoring API configured');
      
    } catch (error) {
      console.warn('Database optimization warning:', error);
      // Don't fail server startup for optimization issues
    }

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
    
    // Enhanced port binding with comprehensive error handling
    const port = Number(process.env.PORT) || 5000;
    const host = "0.0.0.0";
    
    console.log(`🔧 Configuration: Port=${port}, Host=${host}, Environment=${process.env.NODE_ENV}`);
    console.log(`🔗 Database URL: ${process.env.DATABASE_URL ? 'Configured' : 'Missing'}`);
    
    // Add comprehensive startup logging
    server.on('error', (error: any) => {
      console.error('❌ FATAL SERVER ERROR:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Stack trace:', error.stack);
      
      if (error.code === 'EADDRINUSE') {
        console.error(`🚨 Port ${port} is already in use. Deployment may have conflicting services.`);
      } else if (error.code === 'EACCES') {
        console.error(`🚨 Permission denied binding to port ${port}. Check deployment permissions.`);
      } else if (error.code === 'ENOTFOUND') {
        console.error(`🚨 Host ${host} not found. Check network configuration.`);
      }
      
      process.exit(1);
    });
    
    server.on('listening', () => {
      const address = server.address();
      console.log('✅ Server listening event fired');
      console.log('📍 Server address:', address);
      console.log(`🚀 BookBridge successfully bound to ${host}:${port}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
      console.log(`💾 Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`);
      console.log(`✨ BookBridge backend is ready for requests`);
      
      // Additional deployment verification
      if (process.env.NODE_ENV === 'production') {
        console.log('🏭 Production deployment verification:');
        console.log(`   ✓ Port binding: ${port}`);
        console.log(`   ✓ Host binding: ${host}`);
        console.log(`   ✓ Process ID: ${process.pid}`);
        console.log(`   ✓ Uptime: ${process.uptime()}s`);
      }
    });
    
    // Enhanced listen call with better error handling
    try {
      server.listen({
        port: port,
        host: host,
        reusePort: true,
        backlog: 511,
      });
      
      console.log(`⏳ Attempting to bind server to ${host}:${port}...`);
      
    } catch (error) {
      console.error('❌ Failed to start server listener:', error);
      process.exit(1);
    }
  
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'Unknown error');
    process.exit(1);
  }
})();
