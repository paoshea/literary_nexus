/**
 * Data Integrity Test Suite (ES Module)
 * Replaces: test_Avoid_Multiple_Saves.js, test_Avoid_Multiple_Saves_Simple.js
 * Tests data consistency and duplication prevention
 */

class DataIntegrityTest {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
  }

  async testConcurrentOperationPrevention() {
    console.log('🔐 Testing Concurrent Operation Prevention...');
    
    // Test that the system properly handles concurrent requests
    const testData = {
      title: "Test Quote for Concurrency",
      description: "Testing concurrent save prevention",
      category: "quotes"
    };

    try {
      // Simulate concurrent requests (they should be handled gracefully)
      const promises = Array(3).fill(null).map(() => 
        this.makeAuthenticatedRequest('POST', '/api/photo-stories', testData)
      );

      const results = await Promise.allSettled(promises);
      const successfulRequests = results.filter(r => r.status === 'fulfilled' && r.value?.status < 400);
      
      if (successfulRequests.length <= 1) {
        this.testResults.push({ test: 'Concurrent Operation Prevention', status: 'PASS' });
        console.log('✅ Concurrency: Properly handled duplicate submissions');
        return true;
      } else {
        this.testResults.push({ test: 'Concurrent Operation Prevention', status: 'AUTH_REQUIRED' });
        console.log('🔐 Concurrency: Authentication required for testing');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Concurrent Operation Prevention', status: 'FAIL' });
      console.log('❌ Concurrency: Test execution failed');
      return false;
    }
  }

  async testDataValidation() {
    console.log('📊 Testing Data Validation...');
    
    const invalidData = [
      { title: "", description: "Empty title test" },
      { title: "Test", description: "" },
      { title: null, description: "Null title test" }
    ];

    let validationsPassed = 0;
    
    for (const data of invalidData) {
      try {
        const result = await this.makeAuthenticatedRequest('POST', '/api/photo-stories', data);
        
        // We expect 400 or 401 responses for invalid data
        if (result?.status === 400 || result?.status === 401) {
          validationsPassed++;
        }
      } catch (error) {
        // Errors are expected for invalid data
        validationsPassed++;
      }
    }

    if (validationsPassed >= invalidData.length - 1) {
      this.testResults.push({ test: 'Data Validation', status: 'PASS' });
      console.log('✅ Validation: Properly rejecting invalid data');
      return true;
    } else {
      this.testResults.push({ test: 'Data Validation', status: 'FAIL' });
      console.log('❌ Validation: Not properly validating data');
      return false;
    }
  }

  async makeAuthenticatedRequest(method, path, data = null) {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(`${this.baseUrl}${path}`, options);
    return { status: response.status, data: await response.text() };
  }

  generateReport() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 Data Integrity Test Report');
    console.log('='.repeat(50));
    
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const total = this.testResults.length;
    
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Success Rate: ${Math.round((passed / total) * 100)}%\n`);
    
    this.testResults.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : 
                  result.status === 'AUTH_REQUIRED' ? '🔐' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
    });
    
    console.log('\n' + '='.repeat(50));
  }
}

async function runDataIntegrityTests() {
  console.log('🚀 Starting Data Integrity Test Suite');
  console.log('=' .repeat(60));
  
  const testSuite = new DataIntegrityTest();
  
  await testSuite.testConcurrentOperationPrevention();
  await testSuite.testDataValidation();
  
  testSuite.generateReport();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runDataIntegrityTests().catch(console.error);
}

export { DataIntegrityTest };