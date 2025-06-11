/**
 * Complete Quote System Test
 * Tests the unified quote submission system with proper authentication
 */

import https from 'https';
import querystring from 'querystring';

// Test configuration
const BASE_URL = 'https://4f3f2b5d-1dd7-4a71-838e-54cfe7ab5c29-00-3gd6o2z0pu9zw.pike.replit.dev';

async function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '4f3f2b5d-1dd7-4a71-838e-54cfe7ab5c29-00-3gd6o2z0pu9zw.pike.replit.dev',
      port: 443,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': 'connect.sid=s%3AXK_EZhQAJrT2yLNaS5QQwbVMmOXMM6W4.mN5lAGp7CrBOSL3fRvlPmzOcGGtX6BF%2BkLWqvzZC3ME'
      }
    };

    if (data) {
      const jsonData = JSON.stringify(data);
      options.headers['Content-Length'] = Buffer.byteLength(jsonData);
    }

    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', chunk => responseData += chunk);
      res.on('end', () => {
        try {
          const parsed = responseData ? JSON.parse(responseData) : {};
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseData });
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

async function testAuthenticatedQuoteSubmission() {
  console.log('\n🔐 Testing Authenticated Quote Submission');
  console.log('=' .repeat(50));

  try {
    // 1. Verify authentication
    console.log('\n1. Verifying authentication...');
    const authResponse = await makeRequest('GET', '/api/auth/user');
    console.log('Auth Status:', authResponse.status);
    
    if (authResponse.status !== 200) {
      console.log('❌ Authentication failed:', authResponse.data);
      return;
    }
    
    const user = authResponse.data;
    console.log('✅ Authenticated as:', user.firstName, user.lastName);
    console.log('   User ID:', user.id);
    console.log('   Founding Author:', user.isFoundingAuthor);

    // 2. Get quote books
    console.log('\n2. Fetching quote books...');
    const booksResponse = await makeRequest('GET', '/api/photo-stories');
    console.log('Books Status:', booksResponse.status);
    
    if (booksResponse.status !== 200) {
      console.log('❌ Failed to fetch books:', booksResponse.data);
      return;
    }

    const quoteBooks = booksResponse.data.filter(book => book.template === 'quote_book');
    console.log('✅ Found quote books:', quoteBooks.length);
    
    if (quoteBooks.length === 0) {
      console.log('❌ No quote books found');
      return;
    }

    const targetBook = quoteBooks[0];
    console.log('   Using book:', targetBook.title, `(ID: ${targetBook.id})`);

    // 3. Get current book data
    console.log('\n3. Fetching current book data...');
    const bookResponse = await makeRequest('GET', `/api/photo-stories/${targetBook.id}`);
    console.log('Book Data Status:', bookResponse.status);
    
    if (bookResponse.status !== 200) {
      console.log('❌ Failed to fetch book data:', bookResponse.data);
      return;
    }

    const currentQuotes = bookResponse.data.story_data?.quotes || [];
    console.log('✅ Current quotes count:', currentQuotes.length);

    // 4. Test quote submission
    console.log('\n4. Testing quote submission...');
    
    const testQuote = {
      storyData: {
        ...bookResponse.data.story_data,
        quotes: [
          ...currentQuotes,
          {
            id: Date.now(),
            quoteText: "Testing is the key to confidence in software.",
            author: "Tech Wisdom",
            source: "Testing Manual",
            reflection: "This quote emphasizes the importance of thorough testing in development.",
            theme: "Testing",
            tags: ["development", "quality"],
            contributor: {
              id: user.id,
              name: `${user.firstName} ${user.lastName}`,
              profileImageUrl: user.profileImageUrl
            },
            createdAt: new Date().toISOString(),
            reactions: [],
            comments: []
          }
        ]
      }
    };

    const submitResponse = await makeRequest('PUT', `/api/photo-stories/${targetBook.id}`, testQuote);
    console.log('Submit Status:', submitResponse.status);
    
    if (submitResponse.status === 200) {
      console.log('✅ Quote submitted successfully');
      
      // 5. Verify the quote was added
      console.log('\n5. Verifying quote was added...');
      const verifyResponse = await makeRequest('GET', `/api/photo-stories/${targetBook.id}`);
      
      if (verifyResponse.status === 200) {
        const updatedQuotes = verifyResponse.data.story_data?.quotes || [];
        console.log('✅ Updated quotes count:', updatedQuotes.length);
        console.log('   Increase:', updatedQuotes.length - currentQuotes.length);
        
        if (updatedQuotes.length > currentQuotes.length) {
          const newQuote = updatedQuotes[updatedQuotes.length - 1];
          console.log('✅ New quote verified:');
          console.log('   Text:', newQuote.quoteText);
          console.log('   Author:', newQuote.author);
          console.log('   Contributor:', newQuote.contributor?.name);
        }
      }
    } else {
      console.log('❌ Quote submission failed:', submitResponse.data);
    }

    // 6. Test AI reflection generation for founding members
    if (user.isFoundingAuthor) {
      console.log('\n6. Testing AI reflection generation...');
      
      const aiReflectionData = {
        quoteText: "The journey of a thousand miles begins with a single step.",
        author: "Lao Tzu",
        theme: "motivation",
        source: "Tao Te Ching"
      };
      
      const aiResponse = await makeRequest('POST', '/api/ai/generate-quote-reflection', aiReflectionData);
      console.log('AI Reflection Status:', aiResponse.status);
      
      if (aiResponse.status === 200) {
        console.log('✅ AI reflection generated:');
        console.log('   Length:', aiResponse.data.reflection?.length || 0, 'characters');
        console.log('   Preview:', aiResponse.data.reflection?.substring(0, 100) + '...');
      } else {
        console.log('⚠️ AI reflection failed:', aiResponse.data);
        console.log('   This is expected if OpenAI API key is not configured');
      }
    }

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

async function testSystemIntegrity() {
  console.log('\n🔍 Testing System Integrity');
  console.log('=' .repeat(50));

  try {
    // Test multiple endpoints for authentication consistency
    const endpoints = [
      '/api/auth/user',
      '/api/photo-stories',
      '/api/founding-members/stats'
    ];

    for (const endpoint of endpoints) {
      const response = await makeRequest('GET', endpoint);
      console.log(`${endpoint}: ${response.status === 200 ? '✅' : '❌'} ${response.status}`);
      
      if (response.status === 401) {
        console.log('   Authentication issue detected');
      }
    }

  } catch (error) {
    console.error('❌ Integrity test failed:', error.message);
  }
}

async function runCompleteTest() {
  console.log('🚀 Starting Complete Quote System Test');
  console.log('Time:', new Date().toISOString());
  
  await testSystemIntegrity();
  await testAuthenticatedQuoteSubmission();
  
  console.log('\n✅ Complete test finished');
}

// Run the test
runCompleteTest().catch(console.error);