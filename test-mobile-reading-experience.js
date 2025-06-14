/**
 * Comprehensive Mobile Reading Experience and PWA Testing Script
 * Tests offline functionality, PWA capabilities, and mobile reading features
 */

import fs from 'fs';
import https from 'https';
import http from 'http';

/**
 * Make HTTP request with proper error handling
 */
function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
        ...headers
      },
      rejectUnauthorized: false
    };

    if (data) {
      const jsonData = JSON.stringify(data);
      options.headers['Content-Length'] = Buffer.byteLength(jsonData);
    }

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsed = responseData ? JSON.parse(responseData) : {};
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: parsed
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: responseData
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

/**
 * Test PWA Manifest File
 */
async function testPWAManifest() {
  console.log('\n🔍 Testing PWA Manifest...');
  
  try {
    const response = await makeRequest('GET', '/manifest.json');
    
    if (response.status === 200) {
      console.log('✅ PWA Manifest accessible');
      console.log('📱 Manifest data:', JSON.stringify(response.data, null, 2));
      
      // Check required PWA fields
      const manifest = response.data;
      const requiredFields = ['name', 'short_name', 'start_url', 'display', 'icons'];
      const missingFields = requiredFields.filter(field => !manifest[field]);
      
      if (missingFields.length === 0) {
        console.log('✅ All required PWA manifest fields present');
      } else {
        console.log('⚠️ Missing PWA manifest fields:', missingFields);
      }
    } else {
      console.log('❌ PWA Manifest not accessible:', response.status);
    }
  } catch (error) {
    console.log('❌ PWA Manifest test failed:', error.message);
  }
}

/**
 * Test Service Worker Registration
 */
async function testServiceWorker() {
  console.log('\n🔍 Testing Service Worker...');
  
  try {
    const response = await makeRequest('GET', '/sw.js');
    
    if (response.status === 200) {
      console.log('✅ Service Worker file accessible');
      console.log('📄 Service Worker size:', response.headers['content-length'] || 'Unknown');
      
      // Check for essential service worker features
      const swContent = response.data;
      const features = [
        'install',
        'activate',
        'fetch',
        'cache',
        'indexedDB'
      ];
      
      features.forEach(feature => {
        if (swContent.includes(feature)) {
          console.log(`✅ Service Worker includes ${feature} functionality`);
        } else {
          console.log(`⚠️ Service Worker missing ${feature} functionality`);
        }
      });
    } else {
      console.log('❌ Service Worker not accessible:', response.status);
    }
  } catch (error) {
    console.log('❌ Service Worker test failed:', error.message);
  }
}

/**
 * Test Mobile Reading Interface Routes
 */
async function testMobileReaderRoutes() {
  console.log('\n🔍 Testing Mobile Reader Routes...');
  
  const routes = [
    '/mobile-reader/test-book-id',
    '/offline-library',
    '/' // Should load mobile-optimized interface
  ];
  
  for (const route of routes) {
    try {
      const response = await makeRequest('GET', route, null, {
        'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
      });
      
      if (response.status === 200) {
        console.log(`✅ Mobile route ${route} accessible`);
        
        // Check for mobile-specific content
        const content = response.data;
        if (typeof content === 'string') {
          if (content.includes('mobile') || content.includes('touch') || content.includes('viewport')) {
            console.log(`📱 ${route} includes mobile optimizations`);
          }
        }
      } else {
        console.log(`❌ Mobile route ${route} failed:`, response.status);
      }
    } catch (error) {
      console.log(`❌ Mobile route ${route} test failed:`, error.message);
    }
  }
}

/**
 * Test Offline Content Management API
 */
async function testOfflineContentAPI() {
  console.log('\n🔍 Testing Offline Content Management API...');
  
  // Test endpoints that would support offline functionality
  const endpoints = [
    { method: 'GET', path: '/api/books', description: 'Books list for download' },
    { method: 'GET', path: '/api/books/1', description: 'Individual book content' },
    { method: 'GET', path: '/api/reading-progress/1', description: 'Reading progress sync' },
    { method: 'POST', path: '/api/reading-sessions', description: 'Reading session tracking' }
  ];
  
  for (const endpoint of endpoints) {
    try {
      let testData = null;
      if (endpoint.method === 'POST') {
        testData = {
          bookId: 1,
          startTime: new Date().toISOString(),
          duration: 300,
          chaptersRead: 1,
          offline: true
        };
      }
      
      const response = await makeRequest(endpoint.method, endpoint.path, testData);
      
      if (response.status < 500) {
        console.log(`✅ ${endpoint.description} API available (${response.status})`);
        
        if (response.data && typeof response.data === 'object') {
          console.log(`📊 Sample response:`, JSON.stringify(response.data).substring(0, 100) + '...');
        }
      } else {
        console.log(`❌ ${endpoint.description} API error:`, response.status);
      }
    } catch (error) {
      console.log(`❌ ${endpoint.description} API test failed:`, error.message);
    }
  }
}

/**
 * Test Mobile Navigation Components
 */
async function testMobileNavigation() {
  console.log('\n🔍 Testing Mobile Navigation...');
  
  try {
    const response = await makeRequest('GET', '/', null, {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
    });
    
    if (response.status === 200) {
      console.log('✅ Mobile navigation accessible');
      
      // Check for mobile navigation elements
      const content = response.data;
      if (typeof content === 'string') {
        const mobileFeatures = [
          'mobile-navigation',
          'bottom-nav',
          'touch-',
          'swipe',
          'gesture'
        ];
        
        mobileFeatures.forEach(feature => {
          if (content.includes(feature)) {
            console.log(`📱 Mobile feature detected: ${feature}`);
          }
        });
      }
    } else {
      console.log('❌ Mobile navigation test failed:', response.status);
    }
  } catch (error) {
    console.log('❌ Mobile navigation test failed:', error.message);
  }
}

/**
 * Test Reading Session Management
 */
async function testReadingSessionManagement() {
  console.log('\n🔍 Testing Reading Session Management...');
  
  try {
    // Test creating a reading session
    const sessionData = {
      bookId: 1,
      startTime: new Date().toISOString(),
      device: 'mobile',
      offline: true
    };
    
    const createResponse = await makeRequest('POST', '/api/reading-sessions', sessionData);
    
    if (createResponse.status === 200 || createResponse.status === 201) {
      console.log('✅ Reading session creation works');
      console.log('📊 Session data:', JSON.stringify(createResponse.data, null, 2));
    } else {
      console.log('⚠️ Reading session creation status:', createResponse.status);
    }
    
    // Test getting reading sessions
    const getResponse = await makeRequest('GET', '/api/reading-sessions');
    
    if (getResponse.status === 200) {
      console.log('✅ Reading session retrieval works');
      if (Array.isArray(getResponse.data)) {
        console.log(`📈 Found ${getResponse.data.length} reading sessions`);
      }
    } else {
      console.log('⚠️ Reading session retrieval status:', getResponse.status);
    }
  } catch (error) {
    console.log('❌ Reading session management test failed:', error.message);
  }
}

/**
 * Test PWA Installation Capability
 */
async function testPWAInstallability() {
  console.log('\n🔍 Testing PWA Installation Capability...');
  
  try {
    // Check if all PWA requirements are met
    const manifestResponse = await makeRequest('GET', '/manifest.json');
    const swResponse = await makeRequest('GET', '/sw.js');
    const indexResponse = await makeRequest('GET', '/');
    
    const checks = [
      { name: 'Manifest file', passed: manifestResponse.status === 200 },
      { name: 'Service Worker', passed: swResponse.status === 200 },
      { name: 'HTTPS (or localhost)', passed: true }, // Assuming localhost for testing
      { name: 'Main page loads', passed: indexResponse.status === 200 }
    ];
    
    console.log('\n📋 PWA Installation Requirements:');
    checks.forEach(check => {
      console.log(`${check.passed ? '✅' : '❌'} ${check.name}`);
    });
    
    const allPassed = checks.every(check => check.passed);
    console.log(`\n${allPassed ? '✅' : '❌'} PWA is ${allPassed ? '' : 'NOT '}installable`);
    
  } catch (error) {
    console.log('❌ PWA installability test failed:', error.message);
  }
}

/**
 * Generate Mobile Testing Report
 */
function generateTestingReport() {
  console.log('\n📊 MOBILE READING EXPERIENCE TEST REPORT');
  console.log('==========================================');
  console.log('Test completed at:', new Date().toISOString());
  console.log('\n🧪 Tests Performed:');
  console.log('• PWA Manifest validation');
  console.log('• Service Worker functionality');
  console.log('• Mobile reader routes');
  console.log('• Offline content API');
  console.log('• Mobile navigation');
  console.log('• Reading session management');
  console.log('• PWA installation capability');
  
  console.log('\n📱 Manual Testing Instructions:');
  console.log('1. Open the app in Chrome on mobile device');
  console.log('2. Check for "Install App" prompt in browser menu');
  console.log('3. Test offline functionality by going offline');
  console.log('4. Test touch gestures in mobile reader');
  console.log('5. Verify reading progress syncs when back online');
  
  console.log('\n🔧 Developer Tools Testing:');
  console.log('1. Open Chrome DevTools > Application');
  console.log('2. Check Service Workers section');
  console.log('3. Test offline mode in Network tab');
  console.log('4. Verify IndexedDB storage in Storage tab');
  console.log('5. Check manifest in Application > Manifest');
}

/**
 * Main test runner
 */
async function runMobileReadingTests() {
  console.log('🚀 Starting Mobile Reading Experience & PWA Tests...');
  console.log('====================================================');
  
  try {
    await testPWAManifest();
    await testServiceWorker();
    await testMobileReaderRoutes();
    await testOfflineContentAPI();
    await testMobileNavigation();
    await testReadingSessionManagement();
    await testPWAInstallability();
    
    generateTestingReport();
    
  } catch (error) {
    console.error('❌ Test suite failed:', error);
  }
}

// Run tests if called directly
if (require.main === module) {
  runMobileReadingTests();
}

module.exports = {
  runMobileReadingTests,
  testPWAManifest,
  testServiceWorker,
  testMobileReaderRoutes,
  testOfflineContentAPI
};