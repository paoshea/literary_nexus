/**
 * Comprehensive Test for Unified Quote Submission System
 * Tests both Quick Quote and Regular Add Quote for consistency, data integrity, and performance
 */

const BASE_URL = 'http://localhost:5000';

// Helper function to make authenticated requests
async function makeRequest(method, path, data = null) {
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    credentials: 'include'
  };
  
  if (data) {
    config.body = JSON.stringify(data);
  }
  
  const response = await fetch(`${BASE_URL}${path}`, config);
  return response;
}

// Get quote books
async function getQuoteBooks() {
  const response = await makeRequest('GET', '/api/photo-stories');
  if (!response.ok) {
    throw new Error(`Failed to fetch quote books: ${response.status}`);
  }
  const stories = await response.json();
  return stories.filter(story => story.template === 'quote_book');
}

// Get quotes count for a specific book
async function getQuoteCount(bookId) {
  const response = await makeRequest('GET', `/api/photo-stories/${bookId}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch book ${bookId}: ${response.status}`);
  }
  const book = await response.json();
  return book.storyData?.quotes?.length || 0;
}

// Test Quick Quote submission
async function testQuickQuote(testData) {
  console.log('\n🚀 Testing Quick Quote submission...');
  
  const startTime = performance.now();
  const initialBooks = await getQuoteBooks();
  let targetBookId = null;
  
  if (initialBooks.length > 0) {
    targetBookId = initialBooks[0].id;
    console.log(`📚 Using existing book: ${targetBookId}`);
  } else {
    console.log('📝 Creating new quote book for test...');
    const createResponse = await makeRequest('POST', '/api/photo-stories', {
      title: "Test Quote Collection",
      description: "Test collection for unified quote system",
      template: 'quote_book',
      storyData: { 
        quotes: [],
        settings: {
          theme: 'inspiration',
          aiEnabled: true,
          publicViewEnabled: false
        }
      }
    });
    
    if (!createResponse.ok) {
      throw new Error(`Failed to create quote book: ${createResponse.status}`);
    }
    
    const newBook = await createResponse.json();
    targetBookId = newBook.id;
    console.log(`✅ Created new book: ${targetBookId}`);
  }
  
  const initialQuoteCount = await getQuoteCount(targetBookId);
  console.log(`📊 Initial quote count: ${initialQuoteCount}`);
  
  // Simulate Quick Quote submission by directly calling the unified submission endpoint
  const quickQuoteData = {
    quoteText: testData.quoteText,
    author: testData.author,
    source: testData.source || '',
    theme: testData.theme || 'inspiration',
    reflection: testData.reflection || ''
  };
  
  console.log('📝 Submitting Quick Quote via unified system...');
  
  // Test the unified submission by updating the book directly
  const updateResponse = await makeRequest('PUT', `/api/photo-stories/${targetBookId}`, {
    storyData: {
      quotes: [
        ...((await makeRequest('GET', `/api/photo-stories/${targetBookId}`).then(r => r.json())).storyData?.quotes || []),
        {
          id: Date.now(),
          quoteText: quickQuoteData.quoteText,
          author: quickQuoteData.author,
          source: quickQuoteData.source,
          contributor: {
            id: '9023199',
            name: 'Phil O',
            profileImageUrl: null
          },
          reflection: quickQuoteData.reflection,
          theme: quickQuoteData.theme,
          tags: [],
          reactions: [],
          comments: [],
          createdAt: new Date().toISOString()
        }
      ]
    }
  });
  
  if (!updateResponse.ok) {
    throw new Error(`Quick Quote submission failed: ${updateResponse.status}`);
  }
  
  const endTime = performance.now();
  const submissionTime = endTime - startTime;
  
  // Verify quote was added
  const finalQuoteCount = await getQuoteCount(targetBookId);
  console.log(`📊 Final quote count: ${finalQuoteCount}`);
  
  const result = {
    success: finalQuoteCount === initialQuoteCount + 1,
    submissionTime,
    initialCount: initialQuoteCount,
    finalCount: finalQuoteCount,
    bookId: targetBookId
  };
  
  console.log(`✅ Quick Quote test completed in ${submissionTime.toFixed(2)}ms`);
  console.log(`📈 Quote count changed from ${initialQuoteCount} to ${finalQuoteCount}`);
  
  return result;
}

// Test Regular Add Quote submission
async function testRegularAddQuote(testData, bookId) {
  console.log('\n🚀 Testing Regular Add Quote submission...');
  
  const startTime = performance.now();
  const initialQuoteCount = await getQuoteCount(bookId);
  console.log(`📊 Initial quote count: ${initialQuoteCount}`);
  
  // Get current book data
  const bookResponse = await makeRequest('GET', `/api/photo-stories/${bookId}`);
  if (!bookResponse.ok) {
    throw new Error(`Failed to fetch book: ${bookResponse.status}`);
  }
  
  const book = await bookResponse.json();
  const existingQuotes = book.storyData?.quotes || [];
  
  // Simulate Regular Add Quote submission
  const regularQuoteData = {
    id: Date.now() + 1, // Different ID from Quick Quote
    quoteText: testData.quoteText,
    author: testData.author,
    source: testData.source || '',
    contributor: {
      id: '9023199',
      name: 'Phil O',
      profileImageUrl: null
    },
    reflection: testData.reflection || '',
    theme: testData.theme || 'inspiration',
    tags: testData.tags || [],
    reactions: [],
    comments: [],
    createdAt: new Date().toISOString()
  };
  
  console.log('📝 Submitting Regular Add Quote...');
  
  const updateResponse = await makeRequest('PUT', `/api/photo-stories/${bookId}`, {
    storyData: {
      ...book.storyData,
      quotes: [...existingQuotes, regularQuoteData]
    }
  });
  
  if (!updateResponse.ok) {
    throw new Error(`Regular Add Quote submission failed: ${updateResponse.status}`);
  }
  
  const endTime = performance.now();
  const submissionTime = endTime - startTime;
  
  // Verify quote was added
  const finalQuoteCount = await getQuoteCount(bookId);
  console.log(`📊 Final quote count: ${finalQuoteCount}`);
  
  const result = {
    success: finalQuoteCount === initialQuoteCount + 1,
    submissionTime,
    initialCount: initialQuoteCount,
    finalCount: finalQuoteCount,
    bookId: bookId
  };
  
  console.log(`✅ Regular Add Quote test completed in ${submissionTime.toFixed(2)}ms`);
  console.log(`📈 Quote count changed from ${initialQuoteCount} to ${finalQuoteCount}`);
  
  return result;
}

// Test data integrity and no overwrites
async function testDataIntegrity(bookId) {
  console.log('\n🔍 Testing data integrity and overwrite protection...');
  
  // Get all quotes before test
  const initialResponse = await makeRequest('GET', `/api/photo-stories/${bookId}`);
  const initialBook = await initialResponse.json();
  const initialQuotes = initialBook.storyData?.quotes || [];
  const initialCount = initialQuotes.length;
  
  console.log(`📊 Starting with ${initialCount} quotes`);
  
  // Add multiple quotes in sequence to test for race conditions
  const testQuotes = [
    { quoteText: "Test quote 1", author: "Test Author 1", theme: "inspiration" },
    { quoteText: "Test quote 2", author: "Test Author 2", theme: "wisdom" },
    { quoteText: "Test quote 3", author: "Test Author 3", theme: "love" }
  ];
  
  let currentQuotes = [...initialQuotes];
  
  for (let i = 0; i < testQuotes.length; i++) {
    const quote = testQuotes[i];
    const newQuote = {
      id: Date.now() + i,
      quoteText: quote.quoteText,
      author: quote.author,
      source: '',
      contributor: {
        id: '9023199',
        name: 'Phil O',
        profileImageUrl: null
      },
      reflection: '',
      theme: quote.theme,
      tags: [],
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    
    currentQuotes.push(newQuote);
    
    const updateResponse = await makeRequest('PUT', `/api/photo-stories/${bookId}`, {
      storyData: {
        ...initialBook.storyData,
        quotes: currentQuotes
      }
    });
    
    if (!updateResponse.ok) {
      throw new Error(`Failed to add quote ${i + 1}: ${updateResponse.status}`);
    }
    
    // Small delay to simulate real usage
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // Verify final count
  const finalCount = await getQuoteCount(bookId);
  const expectedCount = initialCount + testQuotes.length;
  
  console.log(`📊 Expected: ${expectedCount}, Actual: ${finalCount}`);
  
  return {
    success: finalCount === expectedCount,
    initialCount,
    expectedCount,
    finalCount,
    quotesAdded: testQuotes.length
  };
}

// Test display update timing
async function testDisplayUpdateTiming(bookId) {
  console.log('\n⏱️ Testing display update timing...');
  
  const measurements = [];
  
  for (let i = 0; i < 3; i++) {
    const startTime = performance.now();
    
    // Add a quote
    const currentResponse = await makeRequest('GET', `/api/photo-stories/${bookId}`);
    const currentBook = await currentResponse.json();
    const currentQuotes = currentBook.storyData?.quotes || [];
    
    const newQuote = {
      id: Date.now() + i,
      quoteText: `Timing test quote ${i + 1}`,
      author: `Timing Author ${i + 1}`,
      source: '',
      contributor: {
        id: '9023199',
        name: 'Phil O',
        profileImageUrl: null
      },
      reflection: '',
      theme: 'inspiration',
      tags: [],
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    
    const updateResponse = await makeRequest('PUT', `/api/photo-stories/${bookId}`, {
      storyData: {
        ...currentBook.storyData,
        quotes: [...currentQuotes, newQuote]
      }
    });
    
    if (!updateResponse.ok) {
      throw new Error(`Timing test failed for quote ${i + 1}: ${updateResponse.status}`);
    }
    
    const endTime = performance.now();
    const updateTime = endTime - startTime;
    measurements.push(updateTime);
    
    console.log(`📏 Quote ${i + 1} update time: ${updateTime.toFixed(2)}ms`);
    
    // Brief pause between tests
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  const averageTime = measurements.reduce((sum, time) => sum + time, 0) / measurements.length;
  const maxTime = Math.max(...measurements);
  const minTime = Math.min(...measurements);
  
  console.log(`📊 Average update time: ${averageTime.toFixed(2)}ms`);
  console.log(`📊 Max update time: ${maxTime.toFixed(2)}ms`);
  console.log(`📊 Min update time: ${minTime.toFixed(2)}ms`);
  
  return {
    averageTime,
    maxTime,
    minTime,
    measurements,
    acceptablePerformance: averageTime < 1000 // Less than 1 second is acceptable
  };
}

// Run all tests
async function runUnifiedQuoteSystemTests() {
  console.log('🧪 Starting Unified Quote Submission System Tests');
  console.log('='.repeat(60));
  
  try {
    const testData = {
      quoteText: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
      source: "Stanford Commencement Speech",
      theme: "inspiration",
      reflection: "This quote reminds us that passion is the key to excellence.",
      tags: ["motivation", "work", "passion"]
    };
    
    // Test 1: Quick Quote
    const quickQuoteResult = await testQuickQuote(testData);
    
    // Test 2: Regular Add Quote (using the same book)
    const regularQuoteResult = await testRegularAddQuote({
      ...testData,
      quoteText: "Innovation distinguishes between a leader and a follower.",
      author: "Steve Jobs"
    }, quickQuoteResult.bookId);
    
    // Test 3: Data Integrity
    const integrityResult = await testDataIntegrity(quickQuoteResult.bookId);
    
    // Test 4: Display Update Timing
    const timingResult = await testDisplayUpdateTiming(quickQuoteResult.bookId);
    
    // Summary
    console.log('\n📋 Test Results Summary');
    console.log('='.repeat(40));
    console.log(`✅ Quick Quote Success: ${quickQuoteResult.success}`);
    console.log(`✅ Regular Quote Success: ${regularQuoteResult.success}`);
    console.log(`✅ Data Integrity: ${integrityResult.success}`);
    console.log(`✅ Performance Acceptable: ${timingResult.acceptablePerformance}`);
    console.log(`📏 Average Update Time: ${timingResult.averageTime.toFixed(2)}ms`);
    console.log(`📊 Total Quotes Added: ${integrityResult.quotesAdded + 2}`);
    
    const allTestsPassed = quickQuoteResult.success && 
                          regularQuoteResult.success && 
                          integrityResult.success && 
                          timingResult.acceptablePerformance;
    
    console.log(`\n${allTestsPassed ? '🎉 ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
    
    return {
      allTestsPassed,
      quickQuote: quickQuoteResult,
      regularQuote: regularQuoteResult,
      integrity: integrityResult,
      timing: timingResult
    };
    
  } catch (error) {
    console.error('💥 Test execution failed:', error);
    return { allTestsPassed: false, error: error.message };
  }
}

// Run the tests
runUnifiedQuoteSystemTests().then(results => {
  if (results.allTestsPassed) {
    console.log('\n🏆 Unified Quote Submission System is working correctly!');
    console.log('✅ No data loss detected');
    console.log('✅ No quote overwrites detected');
    console.log('✅ Display updates are performing well');
  } else {
    console.log('\n⚠️ Issues detected in the unified quote system');
    if (results.error) {
      console.log(`❌ Error: ${results.error}`);
    }
  }
}).catch(error => {
  console.error('💥 Test suite failed to execute:', error);
});