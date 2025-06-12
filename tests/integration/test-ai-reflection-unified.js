/**
 * Comprehensive Test for AI Reflection in Both Quote Systems
 * Tests AI reflection generation for founding members in Quick Quote and Collaborative Quote Book
 */

import https from 'https';
import fs from 'fs';

// Read session cookies
let cookies = '';
try {
  cookies = fs.readFileSync('cookies.txt', 'utf8').trim();
} catch (error) {
  console.log('⚠️ No cookies file found. Please ensure you are authenticated.');
  process.exit(1);
}

async function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookies
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const jsonBody = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, data: jsonBody, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data: body, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testQuickQuoteAIReflection() {
  console.log('\n🚀 Testing Quick Quote AI Reflection for Founding Members...');
  
  const quoteData = {
    quoteText: "Innovation distinguishes between a leader and a follower.",
    author: "Steve Jobs",
    theme: "leadership",
    source: "Apple Leadership",
    reflection: "" // Empty reflection to trigger AI generation
  };

  try {
    const response = await makeRequest('POST', '/api/quick-quotes', quoteData);
    
    console.log('📊 Quick Quote Response Status:', response.status);
    
    if (response.status === 200 || response.status === 201) {
      console.log('✅ Quick Quote created successfully');
      
      if (response.data.quote && response.data.quote.reflection) {
        console.log('🤖 AI Reflection Generated:', response.data.quote.reflection.substring(0, 100) + '...');
        console.log('✅ AI reflection working in Quick Quote');
        return true;
      } else {
        console.log('❌ No AI reflection generated in Quick Quote');
        console.log('📝 Response data:', JSON.stringify(response.data, null, 2));
        return false;
      }
    } else {
      console.log('❌ Quick Quote creation failed:', response.data);
      return false;
    }
  } catch (error) {
    console.error('❌ Quick Quote test error:', error.message);
    return false;
  }
}

async function testCollaborativeQuoteBookAIReflection() {
  console.log('\n🚀 Testing Collaborative Quote Book AI Reflection for Founding Members...');
  
  // First, get available quote books
  const booksResponse = await makeRequest('GET', '/api/quote-books');
  
  if (booksResponse.status !== 200 || !booksResponse.data.length) {
    console.log('❌ No quote books available for testing');
    return false;
  }
  
  const bookId = booksResponse.data[0].id;
  console.log('📚 Using quote book ID:', bookId);
  
  const quoteData = {
    quoteText: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
    theme: "inspiration",
    source: "Speech 1945",
    reflection: "" // Empty reflection to trigger AI generation
  };

  try {
    const response = await makeRequest('POST', `/api/quote-books/${bookId}/quotes`, quoteData);
    
    console.log('📊 Collaborative Quote Response Status:', response.status);
    
    if (response.status === 200 || response.status === 201) {
      console.log('✅ Collaborative Quote created successfully');
      
      if (response.data.quote && response.data.quote.reflection) {
        console.log('🤖 AI Reflection Generated:', response.data.quote.reflection.substring(0, 100) + '...');
        console.log('✅ AI reflection working in Collaborative Quote Book');
        return true;
      } else {
        console.log('❌ No AI reflection generated in Collaborative Quote Book');
        console.log('📝 Response data:', JSON.stringify(response.data, null, 2));
        return false;
      }
    } else {
      console.log('❌ Collaborative Quote creation failed:', response.data);
      return false;
    }
  } catch (error) {
    console.error('❌ Collaborative Quote test error:', error.message);
    return false;
  }
}

async function testAIReflectionEndpointDirectly() {
  console.log('\n🚀 Testing AI Reflection Endpoint Directly...');
  
  const reflectionData = {
    quoteText: "Be yourself; everyone else is already taken.",
    author: "Oscar Wilde",
    theme: "authenticity",
    source: "Literary Quote"
  };

  try {
    const response = await makeRequest('POST', '/api/ai/generate-quote-reflection', reflectionData);
    
    console.log('📊 Direct AI Reflection Response Status:', response.status);
    
    if (response.status === 200) {
      console.log('✅ AI Reflection endpoint working');
      if (response.data.reflection) {
        console.log('🤖 Generated Reflection:', response.data.reflection.substring(0, 100) + '...');
        return true;
      } else {
        console.log('❌ No reflection in response');
        return false;
      }
    } else {
      console.log('❌ AI Reflection endpoint failed:', response.data);
      return false;
    }
  } catch (error) {
    console.error('❌ Direct AI reflection test error:', error.message);
    return false;
  }
}

async function runUnifiedAIReflectionTests() {
  console.log('🔬 Starting Unified AI Reflection Tests for Founding Members');
  console.log('=' .repeat(70));
  
  const results = {
    quickQuote: false,
    collaborativeQuote: false,
    directEndpoint: false
  };
  
  // Test Direct AI Reflection Endpoint First
  results.directEndpoint = await testAIReflectionEndpointDirectly();
  
  // Test Quick Quote AI Reflection
  results.quickQuote = await testQuickQuoteAIReflection();
  
  // Test Collaborative Quote Book AI Reflection
  results.collaborativeQuote = await testCollaborativeQuoteBookAIReflection();
  
  // Summary
  console.log('\n📋 Test Results Summary');
  console.log('=' .repeat(50));
  console.log(`🎯 Direct AI Endpoint: ${results.directEndpoint ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`⚡ Quick Quote AI: ${results.quickQuote ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`📚 Collaborative Quote AI: ${results.collaborativeQuote ? '✅ PASS' : '❌ FAIL'}`);
  
  const allPassed = results.directEndpoint && results.quickQuote && results.collaborativeQuote;
  
  console.log('\n🎯 Overall Result:');
  if (allPassed) {
    console.log('✅ ALL TESTS PASSED - AI reflection working consistently across both systems');
  } else {
    console.log('❌ SOME TESTS FAILED - AI reflection not working consistently');
    
    if (!results.directEndpoint) {
      console.log('   • AI reflection endpoint has issues');
    }
    if (!results.quickQuote) {
      console.log('   • Quick Quote AI reflection not working');
    }
    if (!results.collaborativeQuote) {
      console.log('   • Collaborative Quote Book AI reflection not working');
    }
  }
  
  return allPassed;
}

// Run the tests
runUnifiedAIReflectionTests()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('💥 Test suite failed:', error);
    process.exit(1);
  });