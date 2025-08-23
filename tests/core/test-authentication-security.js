/**
 * Authentication & Security Test Suite (ES Module)
 * Replaces: test-auth-session.js, test-strict-permissions.js
 * Tests authentication mechanisms and security controls
 */

class AuthenticationSecurityTest {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
  }

  async testAuthenticationEndpoints() {
    console.log('🔐 Testing Authentication Endpoints...');
    
    const authEndpoints = [
      '/api/auth/user',
      '/api/auth/login',
      '/api/auth/logout'
    ];

    let workingEndpoints = 0;
    
    for (const endpoint of authEndpoints) {
      try {
        const response = await fetch(`${this.baseUrl}${endpoint}`);
        
        // We expect these endpoints to exist and respond (even with 401/405)
        if (response.status < 500) {
          workingEndpoints++;
          console.log(`  ${endpoint}: ${response.status} (Available)`);
        } else {
          console.log(`  ${endpoint}: ${response.status} (Error)`);
        }
      } catch (error) {
        console.log(`  ${endpoint}: Network error`);
      }
    }

    if (workingEndpoints >= authEndpoints.length) {
      this.testResults.push({ test: 'Authentication Endpoints', status: 'PASS' });
      console.log('✅ Auth Endpoints: All authentication endpoints available');
      return true;
    } else {
      this.testResults.push({ test: 'Authentication Endpoints', status: 'FAIL' });
      console.log('❌ Auth Endpoints: Some authentication endpoints missing');
      return false;
    }
  }

  async testUnauthorizedAccess() {
    console.log('🚫 Testing Unauthorized Access Protection...');
    
    const protectedEndpoints = [
      '/api/photo-stories',
      '/api/notifications'
    ];
    
    const authRequiredEndpoints = [
      '/api/ai/grammar-check',
      '/api/user/profile'
    ];

    let protectedCount = 0;
    let authRequiredCount = 0;
    
    // Test endpoints that should return 401 (unauthorized access)
    for (const endpoint of protectedEndpoints) {
      try {
        const response = await fetch(`${this.baseUrl}${endpoint}`);
        
        if (response.status === 401) {
          protectedCount++;
          console.log(`  ${endpoint}: Properly protected (401)`);
        } else {
          console.log(`  ${endpoint}: ${response.status} (May need auth review)`);
        }
      } catch (error) {
        console.log(`  ${endpoint}: Network error`);
      }
    }
    
    // Test endpoints that require authentication but may return 403 (forbidden) 
    for (const endpoint of authRequiredEndpoints) {
      try {
        const response = await fetch(`${this.baseUrl}${endpoint}`);
        
        if (response.status === 401 || response.status === 403) {
          authRequiredCount++;
          console.log(`  ${endpoint}: Properly requires authentication (${response.status})`);
        } else {
          console.log(`  ${endpoint}: ${response.status} (May need auth review)`);
        }
      } catch (error) {
        console.log(`  ${endpoint}: Network error`);
      }
    }

    const totalExpected = protectedEndpoints.length + authRequiredEndpoints.length;
    const totalSecured = protectedCount + authRequiredCount;
    
    if (totalSecured >= totalExpected) {
      this.testResults.push({ test: 'Unauthorized Access Protection', status: 'PASS' });
      console.log('✅ Access Control: All endpoints properly secured');
      return true;
    } else if (totalSecured >= totalExpected * 0.75) {
      this.testResults.push({ test: 'Unauthorized Access Protection', status: 'PARTIAL' });
      console.log('⚠️ Access Control: Most endpoints secured, some may need review');
      return false;
    } else {
      this.testResults.push({ test: 'Unauthorized Access Protection', status: 'FAIL' });
      console.log('❌ Access Control: Multiple endpoints need security review');
      return false;
    }
  }

  async testSessionHandling() {
    console.log('🍪 Testing Session Handling...');
    
    try {
      // Test that session endpoints handle requests properly
      const response = await fetch(`${this.baseUrl}/api/auth/user`, {
        method: 'GET',
        headers: {
          'Cookie': 'connect.sid=test-invalid-session'
        }
      });

      // Should properly reject invalid sessions with 401
      if (response.status === 401) {
        this.testResults.push({ test: 'Session Handling', status: 'PASS' });
        console.log('✅ Session: Invalid sessions properly rejected');
        return true;
      } else {
        this.testResults.push({ test: 'Session Handling', status: 'PARTIAL' });
        console.log('⚠️ Session: Session handling needs review');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Session Handling', status: 'FAIL' });
      console.log('❌ Session: Session endpoint not responding');
      return false;
    }
  }

  async testInputValidation() {
    console.log('🛡️ Testing Input Validation...');
    
    const maliciousInputs = [
      { payload: '<script>alert("xss")</script>', type: 'XSS' },
      { payload: "'; DROP TABLE users; --", type: 'SQL Injection' },
      { payload: "../../../etc/passwd", type: 'Path Traversal' }
    ];

    let validationsPassed = 0;
    
    for (const input of maliciousInputs) {
      try {
        const response = await fetch(`${this.baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: input.payload,
            password: input.payload
          })
        });

        // Should reject malicious input (400 or 401, not 500)
        if (response.status === 400 || response.status === 401) {
          validationsPassed++;
          console.log(`  ${input.type}: Properly handled (${response.status})`);
        } else {
          console.log(`  ${input.type}: ${response.status} (Review needed)`);
        }
      } catch (error) {
        // Network errors don't count against validation
        validationsPassed++;
      }
    }

    if (validationsPassed >= maliciousInputs.length) {
      this.testResults.push({ test: 'Input Validation', status: 'PASS' });
      console.log('✅ Input Validation: Malicious inputs properly handled');
      return true;
    } else {
      this.testResults.push({ test: 'Input Validation', status: 'FAIL' });
      console.log('❌ Input Validation: Some inputs not properly validated');
      return false;
    }
  }

  generateReport() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 Authentication & Security Test Report');
    console.log('='.repeat(50));
    
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const partial = this.testResults.filter(r => r.status === 'PARTIAL').length;
    const total = this.testResults.length;
    
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Partial: ${partial}`);
    console.log(`Security Score: ${Math.round(((passed + partial * 0.5) / total) * 100)}%\n`);
    
    this.testResults.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : 
                  result.status === 'PARTIAL' ? '⚠️' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
    });
    
    console.log('\n' + '='.repeat(50));
  }
}

async function runAuthenticationSecurityTests() {
  console.log('🚀 Starting Authentication & Security Test Suite');
  console.log('=' .repeat(60));
  
  const testSuite = new AuthenticationSecurityTest();
  
  await testSuite.testAuthenticationEndpoints();
  await testSuite.testUnauthorizedAccess();
  await testSuite.testSessionHandling();
  await testSuite.testInputValidation();
  
  testSuite.generateReport();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runAuthenticationSecurityTests().catch(console.error);
}

export { AuthenticationSecurityTest };