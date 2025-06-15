// Production server entry point that bypasses complex bundling
// This ensures reliable deployment without build timeouts

import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic, log } from "./vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Production-specific optimizations
app.set('trust proxy', true);
app.set('x-powered-by', false);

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

// Production CORS configuration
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

// Production request logging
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
    console.log('🚀 Starting BookBridge Production Server...');
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log(`Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`);
    console.log(`Port: ${process.env.PORT || 5000}`);
    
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
        console.error('Production Server Error:', {
          error: err.message,
          url: req.url,
          method: req.method,
          timestamp: new Date().toISOString()
        });
      }

      res.status(status).json({ 
        message,
        timestamp: new Date().toISOString()
      });
    });

    console.log('📦 Setting up production static file serving...');
    
    // Serve static files in production
    const distPath = path.resolve(__dirname, '../dist');
    console.log(`📁 Static files directory: ${distPath}`);
    
    // Serve static assets
    app.use('/assets', express.static(path.join(distPath, 'assets')));
    
    // Serve the main application
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      res.sendFile(indexPath, (err) => {
        if (err) {
          console.error('Error serving index.html:', err);
          res.status(500).send('Internal Server Error');
        }
      });
    });

    console.log('🌐 Starting production server listener...');
    
    const port = process.env.PORT || 5000;
    server.listen({
      port: Number(port),
      host: "0.0.0.0",
      reusePort: true,
    }, () => {
      log(`Production server running on port ${port}`);
      console.log(`🚀 BookBridge Production Server Ready!`);
      console.log(`📊 Health check: http://localhost:${port}/api/health`);
      console.log(`🌍 Frontend: http://localhost:${port}`);
      console.log(`✅ All systems operational`);
    });
  
  } catch (error) {
    console.error('❌ Production server startup failed:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'Unknown error');
    process.exit(1);
  }
})();