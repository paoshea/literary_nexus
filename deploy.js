#!/usr/bin/env node

// Direct deployment script that bypasses complex build processes
// This ensures the backend starts correctly in production

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Starting BookBridge Direct Deployment...');
console.log(`📁 Working directory: ${process.cwd()}`);
console.log(`🌍 Environment: ${process.env.NODE_ENV || 'production'}`);

// Set production environment
process.env.NODE_ENV = 'production';

// Function to start the server directly with tsx
function startServer() {
  console.log('🔥 Starting production server with tsx...');
  
  const serverProcess = spawn('npx', ['tsx', 'server/index.ts'], {
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: process.env.PORT || '5000'
    },
    cwd: process.cwd()
  });

  serverProcess.on('error', (err) => {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  });

  serverProcess.on('exit', (code) => {
    if (code !== 0) {
      console.error(`❌ Server exited with code ${code}`);
      process.exit(code);
    }
  });

  // Handle graceful shutdown
  process.on('SIGTERM', () => {
    console.log('🛑 Received SIGTERM, shutting down gracefully...');
    serverProcess.kill('SIGTERM');
  });

  process.on('SIGINT', () => {
    console.log('🛑 Received SIGINT, shutting down gracefully...');
    serverProcess.kill('SIGINT');
  });
}

// Function to build frontend only (much faster)
function buildFrontend() {
  return new Promise((resolve, reject) => {
    console.log('🏗️ Building frontend assets...');
    
    const buildProcess = spawn('npx', ['vite', 'build', '--minify=false'], {
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_ENV: 'production'
      },
      cwd: process.cwd()
    });

    buildProcess.on('error', reject);
    buildProcess.on('exit', (code) => {
      if (code === 0) {
        console.log('✅ Frontend build completed');
        resolve();
      } else {
        reject(new Error(`Frontend build failed with code ${code}`));
      }
    });
  });
}

// Main deployment flow
async function deploy() {
  try {
    // Build frontend assets
    await buildFrontend();
    
    // Start server directly without backend bundling
    startServer();
    
  } catch (error) {
    console.error('❌ Deployment failed:', error);
    process.exit(1);
  }
}

deploy();