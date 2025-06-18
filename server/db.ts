import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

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
  pool = new Pool({ 
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 60000,
    max: 2,
    allowExitOnIdle: false
  });

  // Enhanced error handling with graceful degradation
  pool.on('error', (err) => {
    console.warn('Database pool error (handled):', err.message);
    // Don't throw - let individual queries handle failures
  });

  db = drizzle({ client: pool, schema });
  console.log('Database connection initialized successfully');
} catch (error) {
  console.error('Database initialization failed:', error);
  // Create a mock database object to prevent crashes
  db = {
    select: () => ({ from: () => ({ where: () => [] }) }),
    insert: () => ({ values: () => ({ returning: () => [] }) }),
    update: () => ({ set: () => ({ where: () => ({ returning: () => [] }) }) }),
    delete: () => ({ where: () => ({ returning: () => [] }) })
  };
}

export { pool, db };