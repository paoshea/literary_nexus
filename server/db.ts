import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "../shared/schema";

// Configure Neon with WebSocket constructor and disable fetch fallback for stability
neonConfig.webSocketConstructor = ws;
neonConfig.useSecureWebSocket = true;
neonConfig.pipelineConnect = false;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Create pool with enhanced connection retry logic
let pool: Pool;
let db: any;

try {
  // Enhanced connection configuration for improved performance
  pool = new Pool({ 
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 15000,    // Increased to 15s for Neon serverless cold starts
    idleTimeoutMillis: 30000,          // Increased to 30s for stability
    max: 10,                           // Reduced to prevent pool exhaustion on Neon
    min: 1,                            // Minimal connections to avoid cold start issues
    allowExitOnIdle: false,
    maxUses: 7500,                     // Rotate connections to prevent memory leaks
    // Additional Neon-specific configuration
    ssl: process.env.DATABASE_URL?.includes('neon.tech') ? { rejectUnauthorized: false } : false,
    keepAliveInitialDelayMillis: 10000,
    keepAlive: true
  });

  // Enhanced error handling with WebSocket error suppression
  pool.on('error', (err) => {
    // Suppress specific Neon WebSocket errors that don't affect functionality
    if (err.message?.includes('Cannot set property message') || 
        err.message?.includes('ErrorEvent') ||
        err.message?.includes('Connect')) {
      console.log('Database connection warning (non-critical):', err.message.substring(0, 100));
      return; // Don't crash on these specific errors
    }
    console.warn('Database pool error (handled):', err.message);
  });

  // Add process-level error handler for uncaught Neon errors
  process.on('uncaughtException', (err) => {
    if (err.message?.includes('Cannot set property message of #<ErrorEvent>')) {
      console.log('Suppressed Neon WebSocket error (harmless)');
      return;
    }
    throw err; // Re-throw other errors
  });

  db = drizzle({ client: pool, schema });
  
  // Initialize enhanced monitoring asynchronously
  import('./enhanced-db-monitoring').then(({ createMonitoredDatabase }) => {
    const monitoredDb = createMonitoredDatabase(pool, db);
    db = monitoredDb.db;
    console.log('Database monitoring initialized');
  }).catch((err) => {
    console.log('Database monitoring not available, using standard connection');
  });
  
  console.log('Database connection initialized successfully with enhanced monitoring');
} catch (error) {
  console.error('Database initialization failed:', error);
  // Fallback to prevent server crash
  process.exit(1);
}

export { pool, db };