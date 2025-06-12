/**
 * Test Quote Addition and Deletion Flow
 * Adds quotes first, then tests the deletion functionality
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

async function testCompleteQuoteFlow() {
  try {
    console.log('🧪 Testing Complete Quote Addition and Deletion Flow\n');

    // 1. Get quote books
    console.log('1. Fetching quote books...');
    const booksResponse = await makeRequest('GET', '/api/photo-stories');
    
    if (!booksResponse.ok) {
      console.log('❌ Failed to fetch books:', booksResponse.status);
      return;
    }
    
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

    // 2. Add a test quote first
    console.log('\n2. Adding a test quote...');
    const testQuoteData = {
      storyData: {
        quotes: [
          {
            id: Date.now(),
            quoteText: "Test quote for deletion testing",
            author: "Test Author",
            source: "Test Source",
            contributor: {
              id: "test-user-1",
              name: "Test User"
            },
            theme: "testing",
            tags: ["test"],
            reactions: [],
            comments: [],
            createdAt: new Date().toISOString()
          }
        ]
      }
    };

    const addResponse = await makeRequest('PUT', `/api/photo-stories/${testBook.id}`, testQuoteData);
    
    if (!addResponse.ok) {
      const errorText = await addResponse.text();
      console.log('❌ Failed to add quote:', addResponse.status, errorText);
      return;
    }

    console.log('✅ Test quote added successfully');

    // 3. Verify quote was added
    console.log('\n3. Verifying quote addition...');
    const verifyResponse = await makeRequest('GET', `/api/photo-stories/${testBook.id}`);
    
    if (!verifyResponse.ok) {
      console.log('❌ Failed to verify quote addition:', verifyResponse.status);
      return;
    }
    
    const bookData = await verifyResponse.json();
    const currentQuotes = bookData?.storyData?.quotes || [];
    
    console.log(`Current quotes: ${currentQuotes.length}`);
    if (currentQuotes.length === 0) {
      console.log('❌ No quotes found after addition');
      return;
    }

    const quoteToDelete = currentQuotes[0];
    console.log(`🎯 Target quote: "${quoteToDelete.quoteText}" (ID: ${quoteToDelete.id})`);

    // 4. Test direct deletion endpoint
    console.log('\n4. Testing direct quote deletion...');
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

    // 5. Verify deletion
    console.log('\n5. Verifying deletion...');
    const finalVerifyResponse = await makeRequest('GET', `/api/photo-stories/${testBook.id}`);
    const finalData = await finalVerifyResponse.json();
    const remainingQuotes = finalData?.storyData?.quotes || [];
    
    console.log(`Quotes after deletion: ${remainingQuotes.length}`);
    
    const quoteStillExists = remainingQuotes.some(q => String(q.id) === String(quoteToDelete.id));
    
    if (quoteStillExists) {
      console.log('❌ Quote deletion failed - quote still exists');
    } else {
      console.log('✅ Quote deletion successful - quote removed');
    }

    console.log('\n📊 Final Summary:');
    console.log(`- Added quotes: 1`);
    console.log(`- Remaining quotes: ${remainingQuotes.length}`);
    console.log(`- Deletion successful: ${!quoteStillExists ? 'YES' : 'NO'}`);

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testCompleteQuoteFlow();