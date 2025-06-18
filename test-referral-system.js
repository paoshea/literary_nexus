#!/usr/bin/env node

/**
 * Comprehensive Referral System Test Suite
 * Tests the complete Phase 1 Core Referrals System implementation
 */

const fs = require('fs');

async function testReferralSystem() {
  console.log('🚀 Starting Comprehensive Referral System Test...\n');
  
  // Read authentication cookies
  let cookies = '';
  try {
    cookies = fs.readFileSync('test-cookies.txt', 'utf8');
  } catch (error) {
    console.error('❌ Failed to read authentication cookies');
    process.exit(1);
  }

  const baseUrl = 'http://localhost:5000';
  const headers = {
    'Content-Type': 'application/json',
    'Cookie': cookies.trim()
  };

  const results = [];

  // Test 1: Create Referral Code
  console.log('1️⃣ Testing Referral Code Creation...');
  try {
    const response = await fetch(`${baseUrl}/api/referrals/code`, {
      method: 'POST',
      headers,
      body: JSON.stringify({})
    });
    
    const result = await response.text();
    console.log(`Status: ${response.status}`);
    console.log(`Response: ${result.substring(0, 200)}...`);
    
    results.push({
      test: 'Create Referral Code',
      status: response.status,
      success: response.status === 200,
      response: result
    });
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    results.push({
      test: 'Create Referral Code',
      status: 'ERROR',
      success: false,
      error: error.message
    });
  }

  // Test 2: Get Referral Analytics
  console.log('\n2️⃣ Testing Referral Analytics...');
  try {
    const response = await fetch(`${baseUrl}/api/referrals/analytics`, {
      method: 'GET',
      headers
    });
    
    const result = await response.text();
    console.log(`Status: ${response.status}`);
    console.log(`Response: ${result.substring(0, 200)}...`);
    
    results.push({
      test: 'Get Referral Analytics',
      status: response.status,
      success: response.status === 200,
      response: result
    });
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    results.push({
      test: 'Get Referral Analytics',
      status: 'ERROR',
      success: false,
      error: error.message
    });
  }

  // Test 3: Send Referral Invitation
  console.log('\n3️⃣ Testing Referral Invitation...');
  try {
    const response = await fetch(`${baseUrl}/api/referrals/invite`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email: 'test@example.com',
        personalMessage: 'Join me on this amazing platform!'
      })
    });
    
    const result = await response.text();
    console.log(`Status: ${response.status}`);
    console.log(`Response: ${result.substring(0, 200)}...`);
    
    results.push({
      test: 'Send Referral Invitation',
      status: response.status,
      success: response.status === 200,
      response: result
    });
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    results.push({
      test: 'Send Referral Invitation',
      status: 'ERROR',
      success: false,
      error: error.message
    });
  }

  // Test 4: Database Verification
  console.log('\n4️⃣ Testing Database Tables...');
  try {
    const response = await fetch(`${baseUrl}/api/health`, {
      method: 'GET',
      headers
    });
    
    const result = await response.text();
    console.log(`Health Check Status: ${response.status}`);
    
    results.push({
      test: 'Database Health Check',
      status: response.status,
      success: response.status === 200,
      response: result
    });
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    results.push({
      test: 'Database Health Check',
      status: 'ERROR',
      success: false,
      error: error.message
    });
  }

  // Summary Report
  console.log('\n📊 TEST SUMMARY REPORT');
  console.log('========================');
  
  let passedTests = 0;
  results.forEach((result, index) => {
    const status = result.success ? '✅ PASS' : '❌ FAIL';
    console.log(`${index + 1}. ${result.test}: ${status} (${result.status})`);
    if (result.success) passedTests++;
  });
  
  console.log(`\nResults: ${passedTests}/${results.length} tests passed`);
  
  if (passedTests === results.length) {
    console.log('🎉 All tests passed! Referral system is operational.');
  } else {
    console.log('⚠️  Some tests failed. Review implementation.');
  }

  // Save detailed results
  const reportPath = 'referral-test-results.json';
  fs.writeFileSync(reportPath, JSON.stringify({ 
    timestamp: new Date().toISOString(),
    totalTests: results.length,
    passedTests,
    results 
  }, null, 2));
  
  console.log(`\n📁 Detailed results saved to: ${reportPath}`);
}

// Run the test suite
testReferralSystem().catch(console.error);