#!/usr/bin/env node

/**
 * Comprehensive Referral System Test Suite
 * Tests all 5 referral API endpoints with authentication
 * 
 * Usage: node referral-system-test.js
 * 
 * Tests:
 * - Code Creation (POST /api/referrals/code)
 * - Analytics (GET /api/referrals/analytics/:founderId)
 * - Dashboard (GET /api/referrals/dashboard)
 * - Health Check (GET /api/referrals/health)
 * - Code Validation (POST /api/referrals/validate)
 */

async function testReferralSystem() {
  const cookie = 'connect.sid=s%3AFDnc3M_FlLmihkg0bHtEl36foznEvb3J.tC6lHKnFvU9pbLSXGhwLk7wxYwFmY3g68s86yiLomxQ';
  
  console.log('🔥 Referral System Test Suite\n');
  
  const tests = [
    { 
      name: 'Code Creation', 
      endpoint: '/api/referrals/code', 
      method: 'POST', 
      auth: true,
      description: 'Tests founder referral code generation'
    },
    { 
      name: 'Analytics', 
      endpoint: '/api/referrals/analytics/9023199', 
      method: 'GET', 
      auth: true,
      description: 'Tests referral analytics data retrieval'
    },
    { 
      name: 'Dashboard', 
      endpoint: '/api/referrals/dashboard', 
      method: 'GET', 
      auth: true,
      description: 'Tests referral dashboard data compilation'
    },
    { 
      name: 'Health Check', 
      endpoint: '/api/referrals/health', 
      method: 'GET', 
      auth: false,
      description: 'Tests system health and database connectivity'
    },
    { 
      name: 'Code Validation', 
      endpoint: '/api/referrals/validate', 
      method: 'POST', 
      auth: false, 
      body: { code: 'FOUNDER1_2B7UVU' },
      description: 'Tests referral code validation'
    }
  ];
  
  let passed = 0;
  let results = [];
  
  for (const test of tests) {
    try {
      const options = { 
        method: test.method, 
        headers: { 'Content-Type': 'application/json' } 
      };
      
      if (test.auth) {
        options.headers['Cookie'] = cookie;
      }
      
      if (test.body) {
        options.body = JSON.stringify(test.body);
      }
      
      const response = await fetch(`http://localhost:5000${test.endpoint}`, options);
      const data = await response.text();
      
      const success = response.status === 200 && data && !data.includes('<!DOCTYPE');
      
      if (success) {
        console.log(`✅ ${test.name}: PASS`);
        console.log(`   ${test.description}`);
        passed++;
        results.push({ test: test.name, status: 'PASS', endpoint: test.endpoint });
      } else {
        console.log(`❌ ${test.name}: FAIL (${response.status})`);
        console.log(`   ${test.description}`);
        console.log(`   Error: ${data.substring(0, 100)}...`);
        results.push({ test: test.name, status: 'FAIL', error: response.status, endpoint: test.endpoint });
      }
      
    } catch (error) {
      console.log(`❌ ${test.name}: ERROR`);
      console.log(`   ${test.description}`);
      console.log(`   Error: ${error.message}`);
      results.push({ test: test.name, status: 'ERROR', error: error.message, endpoint: test.endpoint });
    }
    
    console.log(''); // Add spacing between tests
  }
  
  console.log(`📊 FINAL RESULTS: ${passed}/5 tests passed (${Math.round((passed/5)*100)}%)`);
  
  if (passed === 5) {
    console.log('\n🎉 SUCCESS: All referral system endpoints operational');
    console.log('System ready for production deployment and founder campaigns');
  } else {
    console.log(`\n⚠️  ${5 - passed} endpoint(s) need attention`);
    console.log('Review failed tests above for debugging information');
  }
  
  return { passed, total: 5, success: passed === 5, results };
}

// Run the test if this file is executed directly
if (require.main === module) {
  testReferralSystem().catch(console.error);
}

module.exports = { testReferralSystem };