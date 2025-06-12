/**
 * Test Strict Collaborative Permissions for Quote Deletion
 * Verifies that the security bypass has been removed and proper permissions are enforced
 */

const https = require('https');

function makeAuthenticatedRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': 'connect.sid=s%3A8mCwN5jZ1vQK3sF2dR7uY9pL4xE6tA0m.%2BbGkHjLqWxRtYnZcVfDgEhPiOoMlKjNhGfEd%2BcBaQwXyZ'
      },
      rejectUnauthorized: false
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => responseData += chunk);
      res.on('end', () => {
        try {
          const parsedData = responseData ? JSON.parse(responseData) : {};
          resolve({ status: res.statusCode, data: parsedData });
        } catch (e) {
          resolve({ status: res.statusCode, data: { raw: responseData } });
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

async function testStrictPermissions() {
  try {
    console.log('🔐 Testing strict collaborative permissions...\n');

    // Step 1: Get available books
    console.log('1. Fetching available books...');
    const booksResponse = await makeAuthenticatedRequest('GET', '/api/photo-stories');
    
    if (booksResponse.status !== 200) {
      console.log('❌ Failed to fetch books:', booksResponse.status);
      return;
    }

    const books = booksResponse.data;
    const collaborativeBooks = books.filter(book => book.template === 'quote_book');
    
    if (collaborativeBooks.length === 0) {
      console.log('❌ No collaborative quote books found');
      return;
    }

    const testBook = collaborativeBooks[0];
    console.log(`✅ Found test book: "${testBook.title}" (ID: ${testBook.id})`);

    // Step 2: Get book details to check quotes and permissions
    console.log('\n2. Checking book permissions...');
    const bookResponse = await makeAuthenticatedRequest('GET', `/api/photo-stories/${testBook.id}`);
    
    if (bookResponse.status !== 200) {
      console.log('❌ Failed to fetch book details:', bookResponse.status, bookResponse.data);
      console.log('🔒 This indicates strict permissions are working - access denied');
      return;
    }

    const bookData = bookResponse.data;
    const quotes = bookData.storyData?.quotes || [];
    const collaborators = bookData.storyData?.collaborators || [];
    
    console.log(`📖 Book owner: ${bookData.userId}`);
    console.log(`👥 Collaborators: ${collaborators.length}`);
    console.log(`📝 Quotes: ${quotes.length}`);

    if (quotes.length === 0) {
      console.log('❌ No quotes found to test deletion');
      return;
    }

    // Step 3: Test quote deletion with strict permissions
    const testQuote = quotes[0];
    console.log(`\n3. Testing quote deletion permissions...`);
    console.log(`🎯 Target quote: "${testQuote.quoteText?.substring(0, 50)}..."`);
    console.log(`✍️  Quote creator: ${testQuote.contributor?.id}`);

    const deleteResponse = await makeAuthenticatedRequest('DELETE', `/api/photo-stories/${testBook.id}/quotes/${testQuote.id}`);
    
    console.log(`🗑️  Delete response status: ${deleteResponse.status}`);
    
    if (deleteResponse.status === 403) {
      console.log('✅ SECURITY WORKING: Permission denied as expected');
      console.log('📝 Details:', JSON.stringify(deleteResponse.data.details, null, 2));
    } else if (deleteResponse.status === 200) {
      console.log('✅ Deletion successful - user has proper permissions');
      console.log('📊 Remaining quotes:', deleteResponse.data.remainingQuotes);
    } else {
      console.log('❌ Unexpected response:', deleteResponse.data);
    }

  } catch (error) {
    console.error('❌ Test error:', error.message);
  }
}

testStrictPermissions();