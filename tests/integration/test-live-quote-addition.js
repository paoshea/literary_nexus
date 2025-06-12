/**
 * Live Quote Addition Test for Collaborative Quote Book
 * Tests adding a quote with AI reflection through the actual API
 */

import https from 'https';

// Get the session cookie from auth-cookies.txt
import fs from 'fs';
let sessionCookie = '';
try {
  sessionCookie = fs.readFileSync('auth-cookies.txt', 'utf8').trim();
} catch (error) {
  console.log('No auth cookie found, using basic auth...');
}

function makeAuthenticatedRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Node.js Test Client'
      }
    };

    // Add cookie if available
    if (sessionCookie) {
      options.headers['Cookie'] = sessionCookie;
    }

    const req = https.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(responseData);
          resolve({
            status: res.statusCode,
            data: jsonData
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            data: responseData
          });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function testLiveQuoteAddition() {
  console.log('🚀 Testing Live Quote Addition with AI Reflection');
  console.log('=================================================');
  
  const testQuote = {
    quoteText: "Innovation distinguishes between a leader and a follower.",
    author: "Steve Jobs",
    theme: "leadership",
    source: "Apple Inc.",
    reflection: "" // Empty to trigger AI generation
  };
  
  console.log(`Adding quote: "${testQuote.quoteText}"`);
  console.log(`Author: ${testQuote.author}`);
  console.log(`Theme: ${testQuote.theme}`);
  console.log(`Reflection: ${testQuote.reflection || '(empty - should trigger AI)'}`);
  console.log('');
  
  try {
    // Add quote to Family Book of Favorite Quotes (ID: 12)
    const response = await makeAuthenticatedRequest('POST', '/api/photo-stories/12/quotes', testQuote);
    
    console.log(`Response Status: ${response.status}`);
    
    if (response.status === 200 || response.status === 201) {
      console.log('✅ Quote added successfully!');
      console.log('Response:', JSON.stringify(response.data, null, 2));
      
      // Check if AI reflection was generated
      if (response.data && response.data.reflection) {
        console.log('');
        console.log('🤖 AI Reflection Generated:');
        console.log('==========================');
        console.log(response.data.reflection);
      }
    } else {
      console.log('❌ Failed to add quote');
      console.log('Error:', response.data);
    }
    
  } catch (error) {
    console.log('💥 Request failed:', error.message);
  }
}

testLiveQuoteAddition();