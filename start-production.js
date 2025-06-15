#!/usr/bin/env node

// Enhanced production starter with robust error handling
// Designed for reliable deployment in containerized environments

console.log('🚀 BookBridge Production Deployment Starting...');
console.log('Environment:', process.env.NODE_ENV || 'production');
console.log('Target Port:', process.env.PORT || 5000);
console.log('Host Binding:', '0.0.0.0');

// Enhanced environment setup
process.env.NODE_ENV = 'production';
process.env.PORT = process.env.PORT || '5000';

// Critical error handling
process.on('uncaughtException', (error) => {
  console.error('FATAL: Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('FATAL: Unhandled Promise Rejection:', reason);
  process.exit(1);
});

// Database validation
if (!process.env.DATABASE_URL) {
  console.error('FATAL: DATABASE_URL environment variable is required');
  process.exit(1);
}

// Enhanced startup with multiple fallback strategies
async function startProductionServer() {
  console.log('📦 Attempting primary startup method...');
  
  try {
    // Primary method: Load production module
    await import('./server/production.js');
    console.log('✅ Production server started via module import');
  } catch (error) {
    console.error('⚠️ Primary startup failed:', error.message);
    console.log('🔄 Attempting direct server startup...');
    
    try {
      // Secondary method: Direct server import
      await import('./server/index.js');
      console.log('✅ Production server started via direct import');
    } catch (error2) {
      console.error('⚠️ Direct startup failed:', error2.message);
      console.log('🔄 Attempting TSX compilation startup...');
      
      // Tertiary method: TSX execution
      const { spawn } = require('child_process');
      
      const tsxProcess = spawn('npx', ['tsx', 'server/index.ts'], {
        stdio: 'inherit',
        env: {
          ...process.env,
          NODE_ENV: 'production',
          PORT: process.env.PORT || '5000'
        }
      });
      
      tsxProcess.on('error', (err) => {
        console.error('FATAL: All startup methods failed:', err);
        process.exit(1);
      });
      
      tsxProcess.on('exit', (code) => {
        if (code !== 0) {
          console.error(`FATAL: TSX process exited with code ${code}`);
          process.exit(code);
        }
      });
      
      console.log('✅ Production server started via TSX compilation');
    }
  }
}

// Start with timeout protection
const startupTimeout = setTimeout(() => {
  console.error('FATAL: Server startup timeout (30 seconds exceeded)');
  process.exit(1);
}, 30000);

startProductionServer().then(() => {
  clearTimeout(startupTimeout);
  console.log('🎉 BookBridge production deployment successful');
}).catch((error) => {
  clearTimeout(startupTimeout);
  console.error('FATAL: Production deployment failed:', error);
  process.exit(1);
});