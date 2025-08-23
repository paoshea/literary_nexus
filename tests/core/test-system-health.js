/**
 * System Health Test Suite (ES Module)
 * Tests core system stability and performance
 */

class SystemHealthTest {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
  }

  async testServerHealth() {
    console.log('🏥 Testing Server Health...');
    
    try {
      const response = await fetch(`${this.baseUrl}/api/health`);
      const data = await response.json();
      
      if (response.status === 200 && data.status === 'ok') {
        this.testResults.push({ test: 'Server Health Check', status: 'PASS' });
        console.log('✅ Server: Healthy and responding');
        return true;
      } else {
        this.testResults.push({ test: 'Server Health Check', status: 'FAIL' });
        console.log('❌ Server: Unhealthy response');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Server Health Check', status: 'FAIL' });
      console.log('❌ Server: Connection failed');
      return false;
    }
  }

  async testDatabaseConnectivity() {
    console.log('🗄️ Testing Database Connectivity...');
    
    try {
      const response = await fetch(`${this.baseUrl}/api/founding-members/stats`);
      
      if (response.status === 200) {
        this.testResults.push({ test: 'Database Connectivity', status: 'PASS' });
        console.log('✅ Database: Connected and responding');
        return true;
      } else {
        this.testResults.push({ test: 'Database Connectivity', status: 'FAIL' });
        console.log('❌ Database: Connection issues');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Database Connectivity', status: 'FAIL' });
      console.log('❌ Database: Query failed');
      return false;
    }
  }

  async testResponseTimes() {
    console.log('⚡ Testing Response Times...');
    
    const endpoints = [
      '/api/health',
      '/api/founding-members/stats'
    ];
    
    const measurements = [];
    
    for (const endpoint of endpoints) {
      try {
        const startTime = Date.now();
        const response = await fetch(`${this.baseUrl}${endpoint}`);
        const endTime = Date.now();
        
        const responseTime = endTime - startTime;
        measurements.push({ endpoint, responseTime, status: response.status });
        
        console.log(`  ${endpoint}: ${responseTime}ms (${response.status})`);
      } catch (error) {
        measurements.push({ endpoint, responseTime: -1, status: 'ERROR' });
        console.log(`  ${endpoint}: ERROR`);
      }
    }
    
    const avgResponseTime = measurements
      .filter(m => m.responseTime > 0)
      .reduce((sum, m) => sum + m.responseTime, 0) / measurements.length;
    
    if (avgResponseTime < 1000) {
      this.testResults.push({ test: 'Response Times', status: 'PASS' });
      console.log(`✅ Performance: Average ${Math.round(avgResponseTime)}ms`);
      return true;
    } else {
      this.testResults.push({ test: 'Response Times', status: 'SLOW' });
      console.log(`⚠️ Performance: Slow average ${Math.round(avgResponseTime)}ms`);
      return false;
    }
  }

  async testAuthenticationEndpoint() {
    console.log('🔐 Testing Authentication Endpoint...');
    
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/user`);
      
      // We expect 401 for unauthenticated requests - this shows the endpoint is working
      if (response.status === 401) {
        this.testResults.push({ test: 'Authentication Endpoint', status: 'PASS' });
        console.log('✅ Authentication: Properly protecting endpoints');
        return true;
      } else {
        this.testResults.push({ test: 'Authentication Endpoint', status: 'FAIL' });
        console.log('❌ Authentication: Unexpected response');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Authentication Endpoint', status: 'FAIL' });
      console.log('❌ Authentication: Endpoint not responding');
      return false;
    }
  }

  generateReport() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 System Health Test Report');
    console.log('='.repeat(50));
    
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const total = this.testResults.length;
    
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Success Rate: ${Math.round((passed / total) * 100)}%\n`);
    
    this.testResults.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : 
                  result.status === 'SLOW' ? '⚠️' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
    });
    
    console.log('\n' + '='.repeat(50));
  }
}

async function runSystemHealthTests() {
  console.log('🚀 Starting System Health Test Suite');
  console.log('=' .repeat(60));
  
  const testSuite = new SystemHealthTest();
  
  await testSuite.testServerHealth();
  await testSuite.testDatabaseConnectivity();
  await testSuite.testResponseTimes();
  await testSuite.testAuthenticationEndpoint();
  
  testSuite.generateReport();
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runSystemHealthTests().catch(console.error);
}

export { SystemHealthTest };