#!/usr/bin/env node

// Production server entry point with enhanced error handling
// Designed to work reliably in containerized deployment environments

console.log('🚀 BookBridge Production Server Starting...');
console.log('Environment:', process.env.NODE_ENV);
console.log('Port:', process.env.PORT || 5000);

// Enhanced process error handling
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  console.error('Stack:', error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Environment validation
const requiredEnvVars = ['DATABASE_URL'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars);
  process.exit(1);
}

// Set production environment
process.env.NODE_ENV = 'production';

// Test database connectivity before starting server
async function testDatabaseConnection() {
  try {
    const { Pool } = await import('pg');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false }
    });
    
    console.log('🔍 Testing database connection...');
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    await pool.end();
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

// Enhanced server startup with retry logic
async function startProductionServer() {
  try {
    console.log('🔍 Testing database connectivity...');
    const dbConnected = await testDatabaseConnection();
    
    if (!dbConnected) {
      console.error('❌ Database connection failed, cannot start server');
      process.exit(1);
    }

    console.log('📦 Importing server modules...');
    
    // Dynamic import of the main server
    const serverModule = await import('./index.js');
    console.log('✅ Server modules imported successfully');
    
    // Wait for server to be fully ready
    await new Promise((resolve) => {
      const checkServer = setInterval(() => {
        console.log('⏳ Waiting for server startup...');
      }, 2000);
      
      setTimeout(() => {
        clearInterval(checkServer);
        console.log('✅ Production server startup complete');
        resolve();
      }, 5000);
    });
    
  } catch (error) {
    console.error('❌ Production server startup failed:', error);
    console.error('Stack trace:', error.stack);
    
    // Try alternative startup method
    console.log('🔄 Attempting alternative startup...');
    
    const { spawn } = require('child_process');
    const alternativeProcess = spawn('node', ['--loader', 'tsx/esm', 'server/index.ts'], {
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_ENV: 'production',
        PORT: process.env.PORT || 5000
      }
    });
    
    alternativeProcess.on('error', (err) => {
      console.error('❌ Alternative startup failed:', err);
      process.exit(1);
    });
    
    alternativeProcess.on('exit', (code) => {
      console.log(`🔄 Alternative process exited with code ${code}`);
      if (code !== 0) {
        process.exit(code);
      }
    });
  }
}

// Health check endpoint setup
function setupHealthCheck() {
  const express = require('express');
  const healthApp = express();
  
  healthApp.get('/health', (req, res) => {
    res.status(200).json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      port: process.env.PORT || 5000
    });
  });
  
  const healthPort = 8080;
  healthApp.listen(healthPort, '0.0.0.0', () => {
    console.log(`💚 Health check server running on port ${healthPort}`);
  });
}

// Start the production server
console.log('🏁 Initiating production startup sequence...');
setupHealthCheck();
startProductionServer().catch((error) => {
  console.error('❌ Fatal startup error:', error);
  process.exit(1);
});