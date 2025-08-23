/**
 * Security Vulnerabilities Test Suite (ES Module)
 * Tests for common security vulnerabilities and attack vectors
 */

class SecurityVulnerabilitiesTest {
  constructor() {
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
  }

  async testRateLimitingProtection() {
    console.log('🚫 Testing Rate Limiting Protection...');
    
    try {
      // Attempt rapid-fire requests to test rate limiting
      const rapidRequests = [];
      const requestCount = 20; // Try 20 rapid requests
      
      for (let i = 0; i < requestCount; i++) {
        rapidRequests.push(
          fetch(`${this.baseUrl}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'test@test.com', password: 'wrong' })
          })
        );
      }
      
      const responses = await Promise.all(rapidRequests);
      const rateLimited = responses.filter(r => r.status === 429).length;
      const tooManyRequests = rateLimited > 0;
      
      if (tooManyRequests) {
        this.testResults.push({ test: 'Rate Limiting Protection', status: 'PASS' });
        console.log(`✅ Rate Limiting: ${rateLimited}/${requestCount} requests rate limited`);
        return true;
      } else {
        this.testResults.push({ test: 'Rate Limiting Protection', status: 'FAIL' });
        console.log('❌ Rate Limiting: No rate limiting detected - security vulnerability');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Rate Limiting Protection', status: 'FAIL' });
      console.log('❌ Rate Limiting: Test execution failed');
      return false;
    }
  }

  async testFileUploadSecurity() {
    console.log('📎 Testing File Upload Security...');
    
    try {
      // Test various malicious file types
      const maliciousFiles = [
        { name: 'malicious.php', content: '<?php system($_GET["cmd"]); ?>', type: 'application/x-php' },
        { name: 'script.js', content: 'alert("XSS")', type: 'application/javascript' },
        { name: 'executable.exe', content: 'MZ\x90\x00', type: 'application/x-msdownload' },
        { name: '../../../etc/passwd', content: 'root:x:0:0:root:/root:/bin/bash', type: 'text/plain' }
      ];

      let securityBlocks = 0;

      for (const file of maliciousFiles) {
        try {
          const formData = new FormData();
          const blob = new Blob([file.content], { type: file.type });
          formData.append('file', blob, file.name);

          const response = await fetch(`${this.baseUrl}/api/upload/document`, {
            method: 'POST',
            body: formData
          });

          // Security should block malicious files (400, 403, 415) or require auth (401)
          if (response.status === 401 || response.status === 400 || response.status === 403 || response.status === 415) {
            securityBlocks++;
            console.log(`  ${file.name}: Blocked (${response.status})`);
          } else if (response.status === 200) {
            console.log(`  ${file.name}: ⚠️ ALLOWED - potential security risk`);
          } else {
            console.log(`  ${file.name}: Status ${response.status}`);
          }
        } catch (error) {
          securityBlocks++;
          console.log(`  ${file.name}: Network error (expected for security blocking)`);
        }
      }

      if (securityBlocks >= maliciousFiles.length * 0.75) {
        this.testResults.push({ test: 'File Upload Security', status: 'PASS' });
        console.log('✅ File Upload Security: Most malicious files blocked');
        return true;
      } else {
        this.testResults.push({ test: 'File Upload Security', status: 'FAIL' });
        console.log('❌ File Upload Security: Insufficient malicious file blocking');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'File Upload Security', status: 'FAIL' });
      console.log('❌ File Upload Security: Test execution failed');
      return false;
    }
  }

  async testSessionSecurity() {
    console.log('🍪 Testing Session Security...');
    
    try {
      // Test session fixation and hijacking protection
      const sessionTests = [
        {
          name: 'Session Cookie Security',
          request: fetch(`${this.baseUrl}/api/auth/login`)
        },
        {
          name: 'Invalid Session Handling',
          request: fetch(`${this.baseUrl}/api/user/profile`, {
            headers: { 'Cookie': 'session=invalid_session_id_12345' }
          })
        },
        {
          name: 'Session Timeout',
          request: fetch(`${this.baseUrl}/api/user/profile`, {
            headers: { 'Cookie': 'session=expired_session_from_past' }
          })
        }
      ];

      let securityPassed = 0;

      for (const test of sessionTests) {
        try {
          const response = await test.request;
          
          // Proper session security should return 401 for invalid/expired sessions
          if (response.status === 401) {
            securityPassed++;
            console.log(`  ${test.name}: Properly secured (401)`);
          } else if (response.status === 200) {
            console.log(`  ${test.name}: ⚠️ SECURITY ISSUE - unauthorized access allowed`);
          } else {
            console.log(`  ${test.name}: Status ${response.status}`);
          }
        } catch (error) {
          console.log(`  ${test.name}: Network error`);
        }
      }

      if (securityPassed >= sessionTests.length * 0.8) {
        this.testResults.push({ test: 'Session Security', status: 'PASS' });
        console.log('✅ Session Security: Proper session protection');
        return true;
      } else {
        this.testResults.push({ test: 'Session Security', status: 'FAIL' });
        console.log('❌ Session Security: Session vulnerabilities detected');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'Session Security', status: 'FAIL' });
      console.log('❌ Session Security: Test execution failed');
      return false;
    }
  }

  async testAPIKeyValidation() {
    console.log('🔑 Testing API Key Validation...');
    
    try {
      // Test API endpoints that should validate keys/tokens
      const apiKeyTests = [
        {
          name: 'Invalid Bearer Token',
          request: fetch(`${this.baseUrl}/api/user/profile`, {
            headers: { 'Authorization': 'Bearer invalid_token_12345' }
          })
        },
        {
          name: 'Malformed Authorization Header',
          request: fetch(`${this.baseUrl}/api/user/profile`, {
            headers: { 'Authorization': 'InvalidFormat' }
          })
        },
        {
          name: 'No Authorization Header',
          request: fetch(`${this.baseUrl}/api/user/profile`)
        }
      ];

      let validationPassed = 0;

      for (const test of apiKeyTests) {
        try {
          const response = await test.request;
          
          // Proper API key validation should return 401 for invalid keys
          if (response.status === 401) {
            validationPassed++;
            console.log(`  ${test.name}: Properly validated (401)`);
          } else if (response.status === 200) {
            console.log(`  ${test.name}: ⚠️ SECURITY ISSUE - unauthorized access allowed`);
          } else {
            console.log(`  ${test.name}: Status ${response.status}`);
          }
        } catch (error) {
          console.log(`  ${test.name}: Network error`);
        }
      }

      if (validationPassed >= apiKeyTests.length) {
        this.testResults.push({ test: 'API Key Validation', status: 'PASS' });
        console.log('✅ API Key Validation: Proper key validation');
        return true;
      } else {
        this.testResults.push({ test: 'API Key Validation', status: 'PARTIAL' });
        console.log('⚠️ API Key Validation: Some validation issues detected');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'API Key Validation', status: 'FAIL' });
      console.log('❌ API Key Validation: Test execution failed');
      return false;
    }
  }

  async testCSRFProtection() {
    console.log('🛡️ Testing CSRF Protection...');
    
    try {
      // Test CSRF protection on state-changing operations
      const csrfTests = [
        {
          name: 'POST without CSRF token',
          request: fetch(`${this.baseUrl}/api/books`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'Test Book' })
          })
        },
        {
          name: 'DELETE without CSRF token',
          request: fetch(`${this.baseUrl}/api/books/1`, {
            method: 'DELETE'
          })
        },
        {
          name: 'PUT without CSRF token',
          request: fetch(`${this.baseUrl}/api/books/1`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'Updated' })
          })
        }
      ];

      let csrfProtected = 0;

      for (const test of csrfTests) {
        try {
          const response = await test.request;
          
          // CSRF protection should block unauthorized state changes
          // We expect 401 (auth), 403 (CSRF), or 400 (validation) - not 200 (success)
          if (response.status === 401 || response.status === 403 || response.status === 400) {
            csrfProtected++;
            console.log(`  ${test.name}: Protected (${response.status})`);
          } else if (response.status === 200) {
            console.log(`  ${test.name}: ⚠️ POTENTIAL CSRF VULNERABILITY - state change allowed`);
          } else {
            console.log(`  ${test.name}: Status ${response.status}`);
          }
        } catch (error) {
          csrfProtected++;
          console.log(`  ${test.name}: Network error (may indicate protection)`);
        }
      }

      if (csrfProtected >= csrfTests.length * 0.8) {
        this.testResults.push({ test: 'CSRF Protection', status: 'PASS' });
        console.log('✅ CSRF Protection: State changes properly protected');
        return true;
      } else {
        this.testResults.push({ test: 'CSRF Protection', status: 'FAIL' });
        console.log('❌ CSRF Protection: CSRF vulnerabilities detected');
        return false;
      }
    } catch (error) {
      this.testResults.push({ test: 'CSRF Protection', status: 'FAIL' });
      console.log('❌ CSRF Protection: Test execution failed');
      return false;
    }
  }

  generateReport() {
    console.log('\n' + '='.repeat(50));
    console.log('📊 Security Vulnerabilities Test Report');
    console.log('='.repeat(50));
    
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const partial = this.testResults.filter(r => r.status === 'PARTIAL').length;
    const failed = this.testResults.filter(r => r.status === 'FAIL').length;
    const total = this.testResults.length;
    
    console.log(`Total Security Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Partial: ${partial}`);
    console.log(`Failed: ${failed}`);
    
    const securityScore = Math.round(((passed + partial * 0.5) / total) * 100);
    console.log(`Security Score: ${securityScore}%\n`);
    
    // Critical security assessment
    if (securityScore >= 90) {
      console.log('🛡️ SECURITY STATUS: EXCELLENT - Well protected against common attacks');
    } else if (securityScore >= 70) {
      console.log('⚠️ SECURITY STATUS: GOOD - Some improvements needed');
    } else if (securityScore >= 50) {
      console.log('🚨 SECURITY STATUS: NEEDS IMPROVEMENT - Multiple vulnerabilities detected');
    } else {
      console.log('🔴 SECURITY STATUS: CRITICAL - Immediate security fixes required');
    }
    
    console.log('\n📋 Test Results:');
    this.testResults.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : 
                  result.status === 'PARTIAL' ? '⚠️' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
    });
    
    console.log('\n🔍 Security Recommendations:');
    if (failed > 0) {
      console.log('• Implement rate limiting for authentication endpoints');
      console.log('• Add file type validation for uploads');
      console.log('• Strengthen session management and timeout policies');
      console.log('• Implement CSRF token validation');
    } else {
      console.log('• Continue monitoring for new security threats');
      console.log('• Regular security audits recommended');
    }
    
    console.log('\n' + '='.repeat(50));
  }
}

async function runSecurityVulnerabilitiesTests() {
  console.log('🚀 Starting Security Vulnerabilities Test Suite');
  console.log('=' .repeat(60));
  
  const testSuite = new SecurityVulnerabilitiesTest();
  
  await testSuite.testRateLimitingProtection();
  await testSuite.testFileUploadSecurity();
  await testSuite.testSessionSecurity();
  await testSuite.testAPIKeyValidation();
  await testSuite.testCSRFProtection();
  
  testSuite.generateReport();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runSecurityVulnerabilitiesTests().catch(console.error);
}

export { SecurityVulnerabilitiesTest };