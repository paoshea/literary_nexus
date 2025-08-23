/**
 * Analytics & Performance Test Suite (ES Module)
 * Tests analytics systems, real-time features, and performance monitoring
 */

class AnalyticsPerformanceTest {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
  }

  async testAnalyticsEndpoints() {
    console.log('📊 Testing Analytics Endpoints...');
    
    const analyticsEndpoints = [
      { path: '/api/analytics/dashboard', description: 'Dashboard Analytics' },
      { path: '/api/analytics/user-stats', description: 'User Statistics' },
      { path: '/api/analytics/platform-metrics', description: 'Platform Metrics' },
      { path: '/api/analytics/tagging', description: 'Tagging Analytics' }
    ];

    let availableEndpoints = 0;
    
    for (const endpoint of analyticsEndpoints) {
      try {
        const response = await fetch(`${this.baseUrl}${endpoint.path}`);
        
        // We expect 401 (auth), 403 (forbidden), or 200 (working) - not 404
        if (response.status === 401 || response.status === 403 || response.status === 200) {
          availableEndpoints++;
          console.log(`  ${endpoint.description}: Available (${response.status})`);
        } else if (response.status === 404) {
          console.log(`  ${endpoint.description}: Not implemented (404)`);
        } else {
          console.log(`  ${endpoint.description}: Status ${response.status}`);
        }
      } catch (error) {
        console.log(`  ${endpoint.description}: Network error`);
      }
    }

    if (availableEndpoints >= analyticsEndpoints.length * 0.75) {
      this.testResults.push({ test: 'Analytics Endpoints', status: 'PASS' });
      console.log('✅ Analytics: Most endpoints available');
      return true;
    } else if (availableEndpoints >= analyticsEndpoints.length * 0.5) {
      this.testResults.push({ test: 'Analytics Endpoints', status: 'PARTIAL' });
      console.log('⚠️ Analytics: Some endpoints available');
      return false;
    } else {
      this.testResults.push({ test: 'Analytics Endpoints', status: 'FAIL' });
      console.log('❌ Analytics: Limited endpoint availability');
      return false;
    }
  }

  async testRealTimeFeatures() {
    console.log('⚡ Testing Real-Time Features...');
    
    try {
      // Test WebSocket-related endpoints
      const realTimeEndpoints = [
        '/api/realtime/status',
        '/api/realtime/analytics',
        '/api/realtime/collaboration'
      ];

      let workingFeatures = 0;
      
      for (const endpoint of realTimeEndpoints) {
        try {
          const response = await fetch(`${this.baseUrl}${endpoint}`);
          
          // Any response except 404 indicates the endpoint exists
          if (response.status !== 404) {
            workingFeatures++;
            console.log(`  ${endpoint}: Available (${response.status})`);
          } else {
            console.log(`  ${endpoint}: Not implemented (404)`);
          }
        } catch (error) {
          console.log(`  ${endpoint}: Network error`);
        }
      }

      if (workingFeatures >= realTimeEndpoints.length * 0.5) {
        this.testResults.push({ test: 'Real-Time Features', status: 'PASS' });
        console.log('✅ Real-Time: Features available');
        return true;
      } else {
        this.testResults.push({ test: 'Real-Time Features', status: 'PARTIAL' });
        console.log('⚠️ Real-Time: Limited feature availability');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Real-Time Features', status: 'FAIL' });
      console.log('❌ Real-Time: Test execution failed');
      return false;
    }
  }

  async testPerformanceMetrics() {
    console.log('🚀 Testing Performance Metrics...');
    
    const testEndpoints = [
      '/api/health',
      '/api/founding-members/stats'
    ];

    const responseTimes = [];
    
    for (const endpoint of testEndpoints) {
      for (let i = 0; i < 3; i++) {
        try {
          const startTime = Date.now();
          const response = await fetch(`${this.baseUrl}${endpoint}`);
          const endTime = Date.now();
          
          if (response.status === 200) {
            const responseTime = endTime - startTime;
            responseTimes.push(responseTime);
            console.log(`  ${endpoint}: ${responseTime}ms`);
          }
        } catch (error) {
          console.log(`  ${endpoint}: Error`);
        }
      }
    }

    if (responseTimes.length > 0) {
      const avgResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
      const maxResponseTime = Math.max(...responseTimes);
      
      console.log(`  Average Response Time: ${Math.round(avgResponseTime)}ms`);
      console.log(`  Maximum Response Time: ${maxResponseTime}ms`);
      
      if (avgResponseTime < 100 && maxResponseTime < 500) {
        this.testResults.push({ test: 'Performance Metrics', status: 'PASS' });
        console.log('✅ Performance: Excellent response times');
        return true;
      } else if (avgResponseTime < 500 && maxResponseTime < 1000) {
        this.testResults.push({ test: 'Performance Metrics', status: 'PARTIAL' });
        console.log('⚠️ Performance: Acceptable response times');
        return false;
      } else {
        this.testResults.push({ test: 'Performance Metrics', status: 'SLOW' });
        console.log('🐌 Performance: Slow response times detected');
        return false;
      }
    } else {
      this.testResults.push({ test: 'Performance Metrics', status: 'FAIL' });
      console.log('❌ Performance: Unable to measure response times');
      return false;
    }
  }

  async testPredictiveAnalytics() {
    console.log('🔮 Testing Predictive Analytics...');
    
    try {
      const predictiveEndpoints = [
        '/api/analytics/predictions',
        '/api/analytics/forecasting',
        '/api/analytics/trends'
      ];

      let availablePredictions = 0;
      
      for (const endpoint of predictiveEndpoints) {
        try {
          const response = await fetch(`${this.baseUrl}${endpoint}`);
          
          if (response.status === 401 || response.status === 403) {
            availablePredictions++;
            console.log(`  ${endpoint}: Available but requires auth (${response.status})`);
          } else if (response.status === 200) {
            availablePredictions++;
            console.log(`  ${endpoint}: Available (${response.status})`);
          } else if (response.status === 404) {
            console.log(`  ${endpoint}: Not implemented (404)`);
          } else {
            console.log(`  ${endpoint}: Status ${response.status}`);
          }
        } catch (error) {
          console.log(`  ${endpoint}: Network error`);
        }
      }

      if (availablePredictions >= predictiveEndpoints.length * 0.5) {
        this.testResults.push({ test: 'Predictive Analytics', status: 'PASS' });
        console.log('✅ Predictive Analytics: Services available');
        return true;
      } else {
        this.testResults.push({ test: 'Predictive Analytics', status: 'PARTIAL' });
        console.log('⚠️ Predictive Analytics: Limited availability');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Predictive Analytics', status: 'FAIL' });
      console.log('❌ Predictive Analytics: Test execution failed');
      return false;
    }
  }

  generateReport() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 Analytics & Performance Test Report');
    console.log('='.repeat(50));
    
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const partial = this.testResults.filter(r => r.status === 'PARTIAL').length;
    const slow = this.testResults.filter(r => r.status === 'SLOW').length;
    const total = this.testResults.length;
    
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Partial: ${partial}`);
    console.log(`Performance Issues: ${slow}`);
    
    const performanceScore = Math.round(((passed + partial * 0.5) / total) * 100);
    console.log(`Performance Score: ${performanceScore}%\n`);
    
    this.testResults.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : 
                  result.status === 'PARTIAL' ? '⚠️' : 
                  result.status === 'SLOW' ? '🐌' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
    });
    
    console.log('\n' + '='.repeat(50));
  }
}

async function runAnalyticsPerformanceTests() {
  console.log('🚀 Starting Analytics & Performance Test Suite');
  console.log('=' .repeat(60));
  
  const testSuite = new AnalyticsPerformanceTest();
  
  await testSuite.testAnalyticsEndpoints();
  await testSuite.testRealTimeFeatures();
  await testSuite.testPerformanceMetrics();
  await testSuite.testPredictiveAnalytics();
  
  testSuite.generateReport();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runAnalyticsPerformanceTests().catch(console.error);
}

export { AnalyticsPerformanceTest };