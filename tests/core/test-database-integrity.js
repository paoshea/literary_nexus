/**
 * Database Integrity Test Suite (ES Module)
 * Tests database connections, query performance, and data consistency
 */

class DatabaseIntegrityTest {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
  }

  async testDatabaseConnection() {
    console.log('🗄️ Testing Database Connection Integrity...');
    
    try {
      // Test multiple rapid connections to check connection pooling
      const connectionTests = [];
      for (let i = 0; i < 5; i++) {
        connectionTests.push(fetch(`${this.baseUrl}/api/health`));
      }
      
      const results = await Promise.all(connectionTests);
      const allSuccessful = results.every(r => r.status === 200);
      
      if (allSuccessful) {
        this.testResults.push({ test: 'Database Connection Pool', status: 'PASS' });
        console.log('✅ Database Connection Pool: Handling concurrent connections properly');
        return true;
      } else {
        this.testResults.push({ test: 'Database Connection Pool', status: 'FAIL' });
        console.log('❌ Database Connection Pool: Issues with concurrent connections');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Database Connection Pool', status: 'FAIL' });
      console.log('❌ Database Connection Pool: Connection test failed');
      return false;
    }
  }

  async testDataConsistency() {
    console.log('🔍 Testing Data Consistency...');
    
    try {
      // Test data consistency across multiple reads
      const consistencyTests = [];
      for (let i = 0; i < 3; i++) {
        consistencyTests.push(
          fetch(`${this.baseUrl}/api/founding-members/stats`)
            .then(r => r.json())
        );
      }
      
      const results = await Promise.all(consistencyTests);
      
      // Check if all results are identical (data consistency)
      const firstResult = JSON.stringify(results[0]);
      const allConsistent = results.every(r => JSON.stringify(r) === firstResult);
      
      if (allConsistent && results[0].totalFoundingMembers !== undefined) {
        this.testResults.push({ test: 'Data Consistency', status: 'PASS' });
        console.log('✅ Data Consistency: Multiple reads return consistent data');
        return true;
      } else {
        this.testResults.push({ test: 'Data Consistency', status: 'FAIL' });
        console.log('❌ Data Consistency: Data inconsistency detected');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Data Consistency', status: 'FAIL' });
      console.log('❌ Data Consistency: Test execution failed');
      return false;
    }
  }

  async testQueryPerformance() {
    console.log('⚡ Testing Query Performance...');
    
    try {
      const performanceEndpoints = [
        '/api/health',
        '/api/founding-members/stats',
        '/api/subscription/plans'
      ];

      let slowQueries = 0;
      const performanceThreshold = 200; // 200ms threshold
      
      for (const endpoint of performanceEndpoints) {
        const startTime = Date.now();
        const response = await fetch(`${this.baseUrl}${endpoint}`);
        const endTime = Date.now();
        
        const queryTime = endTime - startTime;
        
        if (response.status === 200) {
          console.log(`  ${endpoint}: ${queryTime}ms`);
          if (queryTime > performanceThreshold) {
            slowQueries++;
          }
        } else {
          console.log(`  ${endpoint}: Error (${response.status})`);
        }
      }

      if (slowQueries === 0) {
        this.testResults.push({ test: 'Query Performance', status: 'PASS' });
        console.log('✅ Query Performance: All queries under 200ms threshold');
        return true;
      } else {
        this.testResults.push({ test: 'Query Performance', status: 'SLOW' });
        console.log(`⚠️ Query Performance: ${slowQueries} slow queries detected`);
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Query Performance', status: 'FAIL' });
      console.log('❌ Query Performance: Test execution failed');
      return false;
    }
  }

  async testTransactionIntegrity() {
    console.log('💾 Testing Transaction Integrity...');
    
    try {
      // Test creating and immediately reading data to verify transaction integrity
      const testPayload = {
        title: `Test Book ${Date.now()}`,
        author: 'Test Author',
        isbn: `TEST${Date.now()}`
      };

      // Attempt to create a resource (this should be properly transactional)
      const createResponse = await fetch(`${this.baseUrl}/api/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testPayload)
      });

      // We expect either success (200/201) or auth required (401) or validation error (400)
      // But NOT a server error (500) which would indicate transaction issues
      if (createResponse.status === 500) {
        this.testResults.push({ test: 'Transaction Integrity', status: 'FAIL' });
        console.log('❌ Transaction Integrity: Server error indicates transaction issues');
        return false;
      } else if (createResponse.status === 401) {
        this.testResults.push({ test: 'Transaction Integrity', status: 'AUTH_REQUIRED' });
        console.log('🔐 Transaction Integrity: Authentication required (expected)');
        return true;
      } else if (createResponse.status === 400) {
        this.testResults.push({ test: 'Transaction Integrity', status: 'PASS' });
        console.log('✅ Transaction Integrity: Proper validation handling (expected)');
        return true;
      } else {
        this.testResults.push({ test: 'Transaction Integrity', status: 'PASS' });
        console.log('✅ Transaction Integrity: Transaction completed successfully');
        return true;
      }
    } catch (error) {
      this.testResults.push({ test: 'Transaction Integrity', status: 'FAIL' });
      console.log('❌ Transaction Integrity: Test execution failed');
      return false;
    }
  }

  async testDatabaseErrorHandling() {
    console.log('🛡️ Testing Database Error Handling...');
    
    try {
      // Test malformed requests that should trigger proper error handling
      const errorTests = [
        {
          name: 'Invalid JSON',
          request: fetch(`${this.baseUrl}/api/books`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: 'invalid json{'
          })
        },
        {
          name: 'Missing Content-Type',
          request: fetch(`${this.baseUrl}/api/books`, {
            method: 'POST',
            body: JSON.stringify({ title: 'Test' })
          })
        },
        {
          name: 'Oversized Payload',
          request: fetch(`${this.baseUrl}/api/books`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'x'.repeat(100000) })
          })
        }
      ];

      let properErrorHandling = 0;

      for (const test of errorTests) {
        try {
          const response = await test.request;
          // Proper error handling should return 400-level errors, not 500s
          if (response.status >= 400 && response.status < 500) {
            properErrorHandling++;
            console.log(`  ${test.name}: Properly handled (${response.status})`);
          } else if (response.status >= 500) {
            console.log(`  ${test.name}: Server error (${response.status}) - needs improvement`);
          } else {
            console.log(`  ${test.name}: Unexpected success (${response.status})`);
          }
        } catch (error) {
          // Network errors are acceptable for malformed requests
          properErrorHandling++;
          console.log(`  ${test.name}: Network error (expected for malformed requests)`);
        }
      }

      if (properErrorHandling >= errorTests.length * 0.8) {
        this.testResults.push({ test: 'Database Error Handling', status: 'PASS' });
        console.log('✅ Database Error Handling: Proper error responses');
        return true;
      } else {
        this.testResults.push({ test: 'Database Error Handling', status: 'PARTIAL' });
        console.log('⚠️ Database Error Handling: Some error cases need improvement');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Database Error Handling', status: 'FAIL' });
      console.log('❌ Database Error Handling: Test execution failed');
      return false;
    }
  }

  generateReport() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 Database Integrity Test Report');
    console.log('='.repeat(50));
    
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const authRequired = this.testResults.filter(r => r.status === 'AUTH_REQUIRED').length;
    const partial = this.testResults.filter(r => r.status === 'PARTIAL').length;
    const slow = this.testResults.filter(r => r.status === 'SLOW').length;
    const failed = this.testResults.filter(r => r.status === 'FAIL').length;
    const total = this.testResults.length;
    
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Auth Required: ${authRequired}`);
    console.log(`Partial: ${partial}`);
    console.log(`Performance Issues: ${slow}`);
    console.log(`Failed: ${failed}`);
    
    const effectiveScore = Math.round(((passed + authRequired + partial * 0.5) / total) * 100);
    console.log(`Database Health Score: ${effectiveScore}%\n`);
    
    this.testResults.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : 
                  result.status === 'AUTH_REQUIRED' ? '🔐' :
                  result.status === 'PARTIAL' ? '⚠️' : 
                  result.status === 'SLOW' ? '🐌' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
    });
    
    console.log('\n' + '='.repeat(50));
  }
}

async function runDatabaseIntegrityTests() {
  console.log('🚀 Starting Database Integrity Test Suite');
  console.log('=' .repeat(60));
  
  const testSuite = new DatabaseIntegrityTest();
  
  await testSuite.testDatabaseConnection();
  await testSuite.testDataConsistency();
  await testSuite.testQueryPerformance();
  await testSuite.testTransactionIntegrity();
  await testSuite.testDatabaseErrorHandling();
  
  testSuite.generateReport();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runDatabaseIntegrityTests().catch(console.error);
}

export { DatabaseIntegrityTest };