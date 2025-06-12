/**
 * Test Quote Deletion Functionality
 * Tests the new direct deletion endpoint for quotes
 */

async function makeRequest(method, path, data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Cookie': 'connect.sid=s%3AqEh_EYlDnXJBhAzSFFjQWwDrjfKAiJUU.8R4GlKLHNiORKFUPm8wKlOdtEWfOGGgJJZQXU0qSHNY'
    },
    credentials: 'include'
  };

  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(`http://localhost:5000${path}`, options);
  return response;
}

async function testQuoteDeletion() {
  try {
    console.log('🧪 Testing Quote Deletion Functionality\n');

    // 1. Get quote books
    console.log('1. Fetching quote books...');
    const booksResponse = await makeRequest('GET', '/api/photo-stories');
    const books = await booksResponse.json();
    console.log(`Found ${books.length} books`);

    if (books.length === 0) {
      console.log('❌ No books found to test with');
      return;
    }

    const testBook = books.find(book => book.template === 'quote_book');
    if (!testBook) {
      console.log('❌ No quote book found to test with');
      return;
    }

    console.log(`📖 Using book: "${testBook.title}" (ID: ${testBook.id})`);

    // 2. Get current quotes
    console.log('\n2. Checking current quotes...');
    const bookResponse = await makeRequest('GET', `/api/photo-stories/${testBook.id}`);
    const bookData = await bookResponse.json();
    const currentQuotes = bookData?.storyData?.quotes || [];
    
    console.log(`Current quotes: ${currentQuotes.length}`);
    if (currentQuotes.length === 0) {
      console.log('❌ No quotes found to delete');
      return;
    }

    const quoteToDelete = currentQuotes[0];
    console.log(`🎯 Target quote: "${quoteToDelete.quoteText?.substring(0, 50)}..." (ID: ${quoteToDelete.id})`);

    // 3. Test direct deletion endpoint
    console.log('\n3. Testing direct quote deletion...');
    const deleteResponse = await makeRequest('DELETE', `/api/photo-stories/${testBook.id}/quotes/${quoteToDelete.id}`);
    
    console.log(`Delete response status: ${deleteResponse.status}`);
    
    if (deleteResponse.ok) {
      const deleteResult = await deleteResponse.json();
      console.log('✅ Delete response:', deleteResult);
    } else {
      const errorText = await deleteResponse.text();
      console.log('❌ Delete failed:', errorText);
      return;
    }

    // 4. Verify deletion
    console.log('\n4. Verifying deletion...');
    const verifyResponse = await makeRequest('GET', `/api/photo-stories/${testBook.id}`);
    const verifyData = await verifyResponse.json();
    const remainingQuotes = verifyData?.storyData?.quotes || [];
    
    console.log(`Quotes after deletion: ${remainingQuotes.length}`);
    
    const quoteStillExists = remainingQuotes.some(q => String(q.id) === String(quoteToDelete.id));
    
    if (quoteStillExists) {
      console.log('❌ Quote deletion failed - quote still exists');
    } else {
      console.log('✅ Quote deletion successful - quote removed');
    }

    console.log('\n📊 Summary:');
    console.log(`- Original quotes: ${currentQuotes.length}`);
    console.log(`- Remaining quotes: ${remainingQuotes.length}`);
    console.log(`- Deleted count: ${currentQuotes.length - remainingQuotes.length}`);

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testQuoteDeletion();