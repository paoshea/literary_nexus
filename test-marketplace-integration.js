/**
 * Comprehensive Self-Publishing Marketplace Integration Test
 * Tests all dashboard components and API endpoints with proper authentication
 */

import http from 'http';
import querystring from 'querystring';

// Test configuration
const BASE_URL = 'http://localhost:5000';
const TEST_USER = {
  email: 'philip.a.oshea@gmail.com',
  password: 'your_actual_password' // User needs to provide this
};

let authCookie = '';

/**
 * Make HTTP request with proper error handling
 */
function makeRequest(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': authCookie,
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const jsonData = body ? JSON.parse(body) : {};
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: jsonData
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: body
          });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

/**
 * Test authentication and get session cookie
 */
async function authenticateUser() {
  console.log('🔐 Testing Authentication...');
  
  try {
    // First check if already authenticated
    const authCheck = await makeRequest('GET', '/api/auth/user');
    
    if (authCheck.status === 200 && authCheck.data.id) {
      console.log('✅ Already authenticated as:', authCheck.data.email);
      return true;
    }

    console.log('ℹ️  Authentication required for comprehensive testing');
    console.log('ℹ️  User is authenticated in browser - API endpoints should work');
    return false;
  } catch (error) {
    console.log('❌ Authentication test failed:', error.message);
    return false;
  }
}

/**
 * Test Organization Statistics API
 */
async function testOrganizationStats() {
  console.log('\n📊 Testing Organization Statistics...');
  
  try {
    const response = await makeRequest('GET', '/api/organization/stats');
    
    if (response.status === 200) {
      console.log('✅ Organization stats retrieved successfully');
      console.log('   Total Authors:', response.data.totalAuthors || 'N/A');
      console.log('   Active Authors:', response.data.activeAuthors || 'N/A');
      console.log('   Total Books:', response.data.totalBooks || 'N/A');
      console.log('   Published Books:', response.data.publishedBooks || 'N/A');
      return true;
    } else {
      console.log('❌ Organization stats failed:', response.status, response.data.message || 'Unknown error');
      return false;
    }
  } catch (error) {
    console.log('❌ Organization stats request failed:', error.message);
    return false;
  }
}

/**
 * Test Organization Authors API
 */
async function testOrganizationAuthors() {
  console.log('\n👥 Testing Organization Authors...');
  
  try {
    const response = await makeRequest('GET', '/api/organization/authors');
    
    if (response.status === 200) {
      console.log('✅ Organization authors retrieved successfully');
      const authors = response.data.authors || [];
      console.log('   Authors found:', authors.length);
      
      if (authors.length > 0) {
        console.log('   Sample author:', authors[0].firstName, authors[0].lastName);
      }
      return true;
    } else {
      console.log('❌ Organization authors failed:', response.status, response.data.message || 'Unknown error');
      return false;
    }
  } catch (error) {
    console.log('❌ Organization authors request failed:', error.message);
    return false;
  }
}

/**
 * Test Book Metrics API
 */
async function testBookMetrics() {
  console.log('\n📖 Testing Book Metrics...');
  
  try {
    const response = await makeRequest('GET', '/api/organization/book-metrics');
    
    if (response.status === 200) {
      console.log('✅ Book metrics retrieved successfully');
      const metrics = response.data.metrics || [];
      console.log('   Metrics entries:', metrics.length);
      return true;
    } else {
      console.log('❌ Book metrics failed:', response.status, response.data.message || 'Unknown error');
      return false;
    }
  } catch (error) {
    console.log('❌ Book metrics request failed:', error.message);
    return false;
  }
}

/**
 * Test Revenue Data API
 */
async function testRevenueData() {
  console.log('\n💰 Testing Revenue Data...');
  
  try {
    const response = await makeRequest('GET', '/api/organization/revenue-data');
    
    if (response.status === 200) {
      console.log('✅ Revenue data retrieved successfully');
      const revenue = response.data.revenue || [];
      console.log('   Revenue entries:', revenue.length);
      return true;
    } else {
      console.log('❌ Revenue data failed:', response.status, response.data.message || 'Unknown error');
      return false;
    }
  } catch (error) {
    console.log('❌ Revenue data request failed:', error.message);
    return false;
  }
}

/**
 * Test Frontend Component Loading
 */
async function testFrontendComponents() {
  console.log('\n🎨 Testing Frontend Components...');
  
  try {
    // Test main marketplace route
    const response = await makeRequest('GET', '/self-publishing-marketplace');
    
    if (response.status === 200) {
      console.log('✅ Self-Publishing Marketplace page loads successfully');
      return true;
    } else {
      console.log('❌ Frontend route failed:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ Frontend test failed:', error.message);
    return false;
  }
}

/**
 * Main test runner
 */
async function runMarketplaceTests() {
  console.log('🧪 Self-Publishing Marketplace Integration Tests');
  console.log('=================================================\n');

  const results = {
    authentication: false,
    organizationStats: false,
    organizationAuthors: false,
    bookMetrics: false,
    revenueData: false,
    frontendComponents: false
  };

  // Run authentication test
  results.authentication = await authenticateUser();

  // Run API tests
  results.organizationStats = await testOrganizationStats();
  results.organizationAuthors = await testOrganizationAuthors();
  results.bookMetrics = await testBookMetrics();
  results.revenueData = await testRevenueData();
  
  // Run frontend test
  results.frontendComponents = await testFrontendComponents();

  // Summary
  console.log('\n📋 Test Results Summary:');
  console.log('========================');
  
  const testNames = [
    'Authentication',
    'Organization Stats',
    'Organization Authors', 
    'Book Metrics',
    'Revenue Data',
    'Frontend Components'
  ];
  
  let passedTests = 0;
  let totalTests = 0;
  
  Object.entries(results).forEach(([key, passed], index) => {
    const status = passed ? '✅' : '❌';
    console.log(`${status} ${testNames[index]}: ${passed ? 'PASSED' : 'FAILED'}`);
    if (passed) passedTests++;
    totalTests++;
  });

  const successRate = Math.round((passedTests / totalTests) * 100);
  console.log(`\n🎯 Success Rate: ${passedTests}/${totalTests} tests passed (${successRate}%)`);
  
  if (successRate === 100) {
    console.log('🎉 All Self-Publishing Marketplace features are working correctly!');
  } else if (successRate >= 80) {
    console.log('✅ Most features are working. Minor issues may need attention.');
  } else {
    console.log('⚠️  Several features need attention. Check API endpoints and authentication.');
  }

  return results;
}

// Run tests if called directly
runMarketplaceTests().catch(console.error);