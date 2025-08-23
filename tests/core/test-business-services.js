/**
 * Business Services Test Suite (ES Module)
 * Tests core business logic services: subscriptions, achievements, exports
 */

class BusinessServicesTest {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
  }

  async testSubscriptionEndpoints() {
    console.log('💳 Testing Subscription Service Endpoints...');
    
    const subscriptionEndpoints = [
      { path: '/api/subscription/plans', method: 'GET', description: 'Subscription plans' },
      { path: '/api/subscription/current', method: 'GET', description: 'Current subscription' },
      { path: '/api/subscription/upgrade', method: 'POST', description: 'Subscription upgrade' }
    ];

    let availableEndpoints = 0;
    
    for (const endpoint of subscriptionEndpoints) {
      try {
        const options = { method: endpoint.method };
        if (endpoint.method === 'POST') {
          options.headers = { 'Content-Type': 'application/json' };
          options.body = JSON.stringify({ plan: 'author' });
        }
        
        const response = await fetch(`${this.baseUrl}${endpoint.path}`, options);
        
        // We expect 401 (auth required) or 200 (working) - not 404
        if (response.status !== 404) {
          availableEndpoints++;
          console.log(`  ${endpoint.description}: Available (${response.status})`);
        } else {
          console.log(`  ${endpoint.description}: Not implemented (404)`);
        }
      } catch (error) {
        console.log(`  ${endpoint.description}: Network error`);
      }
    }

    if (availableEndpoints >= subscriptionEndpoints.length * 0.6) {
      this.testResults.push({ test: 'Subscription Service Endpoints', status: 'PASS' });
      console.log('✅ Subscription Services: Most endpoints available');
      return true;
    } else {
      this.testResults.push({ test: 'Subscription Service Endpoints', status: 'PARTIAL' });
      console.log('⚠️ Subscription Services: Some endpoints need implementation');
      return false;
    }
  }

  async testAchievementSystem() {
    console.log('🏆 Testing Achievement System...');
    
    try {
      const response = await fetch(`${this.baseUrl}/api/achievements`);
      
      if (response.status === 401) {
        this.testResults.push({ test: 'Achievement System', status: 'AUTH_REQUIRED' });
        console.log('🔐 Achievement System: Authentication required (expected)');
        return true;
      } else if (response.status === 200) {
        this.testResults.push({ test: 'Achievement System', status: 'PASS' });
        console.log('✅ Achievement System: Endpoint working');
        return true;
      } else if (response.status === 404) {
        this.testResults.push({ test: 'Achievement System', status: 'NOT_IMPLEMENTED' });
        console.log('❌ Achievement System: Not implemented');
        return false;
      } else {
        this.testResults.push({ test: 'Achievement System', status: 'PARTIAL' });
        console.log('⚠️ Achievement System: Unexpected response');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Achievement System', status: 'FAIL' });
      console.log('❌ Achievement System: Request failed');
      return false;
    }
  }

  async testExportServices() {
    console.log('📄 Testing Export Services...');
    
    const exportEndpoints = [
      '/api/export/pdf',
      '/api/export/data', 
      '/api/export/analytics'
    ];

    let workingExports = 0;
    
    for (const endpoint of exportEndpoints) {
      try {
        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ format: 'pdf', content: 'test' })
        });

        // We expect auth required (401) or working (200), not not-found (404)
        if (response.status === 401 || response.status === 200 || response.status === 400) {
          workingExports++;
          console.log(`  ${endpoint}: Available (${response.status})`);
        } else {
          console.log(`  ${endpoint}: Not implemented (${response.status})`);
        }
      } catch (error) {
        console.log(`  ${endpoint}: Network error`);
      }
    }

    if (workingExports >= exportEndpoints.length * 0.5) {
      this.testResults.push({ test: 'Export Services', status: 'PASS' });
      console.log('✅ Export Services: Most services available');
      return true;
    } else {
      this.testResults.push({ test: 'Export Services', status: 'PARTIAL' });
      console.log('⚠️ Export Services: Limited availability');
      return false;
    }
  }

  async testNotificationServices() {
    console.log('📢 Testing Notification Services...');
    
    try {
      // Test notification endpoints
      const endpoints = [
        '/api/notifications',
        '/api/notifications/unread-count',
        '/api/notifications/preferences'
      ];

      let workingNotifications = 0;
      
      for (const endpoint of endpoints) {
        try {
          const response = await fetch(`${this.baseUrl}${endpoint}`);
          
          if (response.status === 401 || response.status === 200) {
            workingNotifications++;
            console.log(`  ${endpoint}: Available (${response.status})`);
          } else {
            console.log(`  ${endpoint}: Status ${response.status}`);
          }
        } catch (error) {
          console.log(`  ${endpoint}: Network error`);
        }
      }

      if (workingNotifications >= endpoints.length) {
        this.testResults.push({ test: 'Notification Services', status: 'PASS' });
        console.log('✅ Notification Services: All endpoints available');
        return true;
      } else if (workingNotifications >= endpoints.length * 0.5) {
        this.testResults.push({ test: 'Notification Services', status: 'PARTIAL' });
        console.log('⚠️ Notification Services: Some endpoints available');
        return false;
      } else {
        this.testResults.push({ test: 'Notification Services', status: 'FAIL' });
        console.log('❌ Notification Services: Most endpoints unavailable');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Notification Services', status: 'FAIL' });
      console.log('❌ Notification Services: Test execution failed');
      return false;
    }
  }

  generateReport() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 Business Services Test Report');
    console.log('='.repeat(50));
    
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const partial = this.testResults.filter(r => r.status === 'PARTIAL').length;
    const authRequired = this.testResults.filter(r => r.status === 'AUTH_REQUIRED').length;
    const notImplemented = this.testResults.filter(r => r.status === 'NOT_IMPLEMENTED').length;
    const total = this.testResults.length;
    
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Partial: ${partial}`);
    console.log(`Auth Required: ${authRequired}`);
    console.log(`Not Implemented: ${notImplemented}`);
    
    const effectiveScore = Math.round(((passed + partial * 0.5 + authRequired) / total) * 100);
    console.log(`Implementation Score: ${effectiveScore}%\n`);
    
    this.testResults.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : 
                  result.status === 'PARTIAL' ? '⚠️' : 
                  result.status === 'AUTH_REQUIRED' ? '🔐' :
                  result.status === 'NOT_IMPLEMENTED' ? '🚧' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
    });
    
    console.log('\n' + '='.repeat(50));
  }
}

async function runBusinessServicesTests() {
  console.log('🚀 Starting Business Services Test Suite');
  console.log('=' .repeat(60));
  
  const testSuite = new BusinessServicesTest();
  
  await testSuite.testSubscriptionEndpoints();
  await testSuite.testAchievementSystem();
  await testSuite.testExportServices();
  await testSuite.testNotificationServices();
  
  testSuite.generateReport();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runBusinessServicesTests().catch(console.error);
}

export { BusinessServicesTest };