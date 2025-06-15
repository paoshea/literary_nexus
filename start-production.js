#!/usr/bin/env node

// Direct production starter that bypasses complex builds
// This runs the server directly with tsx for reliable deployment

console.log('🚀 BookBridge Direct Production Start');
console.log('Environment:', process.env.NODE_ENV || 'production');

// Set production environment
process.env.NODE_ENV = 'production';

// Import and start the production server
import('./server/production.js').then(() => {
  console.log('✅ Production server module loaded successfully');
}).catch((error) => {
  console.error('❌ Failed to load production server:', error);
  
  // Fallback to direct tsx execution
  console.log('🔄 Attempting fallback startup...');
  
  const { spawn } = require('child_process');
  
  const fallbackProcess = spawn('npx', ['tsx', 'server/index.ts'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production'
    }
  });
  
  fallbackProcess.on('error', (err) => {
    console.error('❌ Fallback startup failed:', err);
    process.exit(1);
  });
});