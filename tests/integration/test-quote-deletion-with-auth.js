/**
 * Test Quote Deletion with Proper Browser Authentication
 * Uses the same authentication flow as the browser
 */

import https from 'https';
import querystring from 'querystring';

// Create cookie jar to maintain session
let cookieJar = '';

function makeAuthenticatedRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieJar
      },
      rejectUnauthorized: false
    };

    if (data) {
      const body = JSON.stringify(data);
      options.headers['Content-Length'] = Buffer.byteLength(body);
    }

    const req = https.request(options, (res) => {
      // Save cookies from response
      if (res.headers['set-cookie']) {
        cookieJar = res.headers['set-cookie'].map(cookie => cookie.split(';')[0]).join('; ');
      }

      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const parsed = responseData ? JSON.parse(responseData) : {};
          resolve({ 
            status: res.statusCode, 
            data: parsed,
            headers: res.headers
          });
        } catch (e) {
          resolve({ 
            status: res.statusCode, 
            data: responseData,
            headers: res.headers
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

async function authenticateUser() {
  console.log('🔐 Authenticating user...');
  
  // Step 1: Login with credentials
  const loginResponse = await makeAuthenticatedRequest('POST', '/api/auth/login', {
    email: 'test-user@example.com',
    password: 'password123'
  });
  
  console.log('Login response:', loginResponse.status);
  
  if (loginResponse.status !== 200) {
    throw new Error(`Failed to authenticate: ${loginResponse.status}`);
  }
  
  // Step 2: Verify authentication
  const userResponse = await makeAuthenticatedRequest('GET', '/api/auth/user');
  console.log('User verification:', userResponse.status, userResponse.data?.id);
  
  return userResponse.data;
}

async function testQuoteDeletionFlow() {
  try {
    console.log('🧪 Testing Quote Deletion with Browser Authentication\n');
    
    // Step 1: Authenticate
    const user = await authenticateUser();
    console.log('✅ Authenticated as:', user.firstName, user.lastName, '(ID:', user.id, ')\n');
    
    // Step 2: Get quote books
    console.log('📚 Fetching quote books...');
    const booksResponse = await makeAuthenticatedRequest('GET', '/api/photo-stories');
    
    if (booksResponse.status !== 200) {
      throw new Error(`Failed to fetch books: ${booksResponse.status}`);
    }
    
    const books = booksResponse.data.filter(story => story.template === 'quote_book');
    console.log('Found', books.length, 'quote books');
    
    if (books.length === 0) {
      throw new Error('No quote books found');
    }
    
    const book = books[0];
    console.log('📖 Using book:', `"${book.title}" (ID: ${book.id})`);
    
    // Step 3: Get book details to see current quotes
    console.log('\n📝 Getting book details...');
    const bookResponse = await makeAuthenticatedRequest('GET', `/api/photo-stories/${book.id}`);
    
    if (bookResponse.status !== 200) {
      console.error('❌ Failed to get book details:', bookResponse.status, bookResponse.data);
      return;
    }
    
    const currentQuotes = bookResponse.data.storyData?.quotes || [];
    console.log('Current quotes in book:', currentQuotes.length);
    
    if (currentQuotes.length === 0) {
      console.log('No quotes to delete');
      return;
    }
    
    // Step 4: Test quote deletion using the new endpoint
    const quoteToDelete = currentQuotes[currentQuotes.length - 1]; // Delete the last quote
    console.log(`\n🗑️ Attempting to delete quote: "${quoteToDelete.quoteText.substring(0, 50)}..."`);
    console.log('Quote ID:', quoteToDelete.id);
    
    const deleteResponse = await makeAuthenticatedRequest('DELETE', `/api/photo-stories/${book.id}/quotes/${quoteToDelete.id}`);
    
    console.log('Delete response status:', deleteResponse.status);
    console.log('Delete response data:', deleteResponse.data);
    
    if (deleteResponse.status === 200) {
      console.log('✅ Quote deletion endpoint responded successfully');
      
      // Step 5: Verify deletion by fetching book again
      console.log('\n🔍 Verifying deletion...');
      const verifyResponse = await makeAuthenticatedRequest('GET', `/api/photo-stories/${book.id}`);
      
      if (verifyResponse.status === 200) {
        const updatedQuotes = verifyResponse.data.storyData?.quotes || [];
        console.log('Quotes after deletion:', updatedQuotes.length);
        
        const deletedQuoteExists = updatedQuotes.some(q => q.id === quoteToDelete.id);
        if (!deletedQuoteExists) {
          console.log('✅ Quote successfully deleted from book!');
        } else {
          console.log('❌ Quote still exists in book after deletion');
        }
      } else {
        console.log('❌ Failed to verify deletion:', verifyResponse.status);
      }
    } else {
      console.log('❌ Quote deletion failed:', deleteResponse.status, deleteResponse.data?.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testQuoteDeletionFlow().then(() => {
  console.log('\n🏁 Test completed');
});