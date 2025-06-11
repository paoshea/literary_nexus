/**
 * Performance Test for Quote Submission Flows
 * Tests both Quick Quote and Regular Add Quote forms for consistency and performance
 */

const TEST_CONFIG = {
  baseUrl: 'http://localhost:5173',
  testQuotes: [
    {
      quoteText: "The only way to do great work is to love what you do.",
      author: "Steve Jobs",
      source: "Stanford Commencement Address",
      theme: "inspiration",
      reflection: "This quote reminds me to pursue passion over paycheck."
    },
    {
      quoteText: "Life is what happens to you while you're busy making other plans.",
      author: "John Lennon", 
      source: "Beautiful Boy (Darling Boy)",
      theme: "wisdom",
      reflection: "" // Testing empty reflection
    }
  ]
};

async function makeAuthenticatedRequest(method, path, data = null) {
  const url = `${TEST_CONFIG.baseUrl}${path}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include'
  };
  
  if (data) {
    options.body = JSON.stringify(data);
  }
  
  const response = await fetch(url, options);
  return response;
}

async function testQuickQuotePerformance(quoteData) {
  console.log('\n🚀 Testing Quick Quote Performance...');
  const startTime = performance.now();
  
  try {
    // Get existing quote books
    const booksResponse = await makeAuthenticatedRequest('GET', '/api/photo-stories');
    const books = await booksResponse.json();
    const quoteBooks = books.filter(book => book.template === 'quote_book');
    
    if (quoteBooks.length === 0) {
      console.log('📝 Creating new quote book for test...');
      const newBookResponse = await makeAuthenticatedRequest('POST', '/api/photo-stories', {
        title: "Performance Test Book",
        description: "Testing quote submission performance",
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
      
      if (!newBookResponse.ok) {
        throw new Error(`Failed to create book: ${newBookResponse.status}`);
      }
      
      const newBook = await newBookResponse.json();
      quoteBooks.push(newBook);
    }
    
    const targetBook = quoteBooks[0];
    
    // Get fresh book data
    const bookResponse = await makeAuthenticatedRequest('GET', `/api/photo-stories/${targetBook.id}`);
    const currentBook = await bookResponse.json();
    const existingQuotes = currentBook?.storyData?.quotes || [];
    
    // Create new quote entry (simulating Quick Quote flow)
    const newQuoteEntry = {
      id: Date.now(),
      quoteText: quoteData.quoteText,
      author: quoteData.author,
      source: quoteData.source || "",
      contributor: {
        id: 'test-user',
        name: 'Test User',
        profileImageUrl: null
      },
      reflection: quoteData.reflection || "",
      theme: quoteData.theme || 'inspiration',
      tags: [],
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    
    const updatedQuotes = [...existingQuotes, newQuoteEntry];
    const updatedStoryData = {
      ...currentBook.storyData,
      quotes: updatedQuotes
    };
    
    // Submit quote
    const submitResponse = await makeAuthenticatedRequest('PUT', `/api/photo-stories/${targetBook.id}`, {
      storyData: updatedStoryData
    });
    
    if (!submitResponse.ok) {
      throw new Error(`Quick Quote submission failed: ${submitResponse.status}`);
    }
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.log(`✅ Quick Quote completed in ${duration.toFixed(2)}ms`);
    return {
      success: true,
      duration,
      type: 'quick_quote',
      quoteId: newQuoteEntry.id
    };
    
  } catch (error) {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.error(`❌ Quick Quote failed after ${duration.toFixed(2)}ms:`, error.message);
    return {
      success: false,
      duration,
      type: 'quick_quote',
      error: error.message
    };
  }
}

async function testRegularQuotePerformance(quoteData) {
  console.log('\n📝 Testing Regular Add Quote Performance...');
  const startTime = performance.now();
  
  try {
    // Get existing quote books
    const booksResponse = await makeAuthenticatedRequest('GET', '/api/photo-stories');
    const books = await booksResponse.json();
    const quoteBooks = books.filter(book => book.template === 'quote_book');
    
    const targetBook = quoteBooks[0];
    
    // Get fresh book data (simulating regular form flow)
    const bookResponse = await makeAuthenticatedRequest('GET', `/api/photo-stories/${targetBook.id}`);
    const currentBook = await bookResponse.json();
    const existingQuotes = currentBook?.storyData?.quotes || [];
    
    // Create new quote entry (simulating Regular Add Quote flow)
    const newQuoteEntry = {
      id: Date.now() + 1, // Ensure unique ID
      quoteText: quoteData.quoteText,
      author: quoteData.author,
      source: quoteData.source || '',
      contributor: {
        id: 'test-user',
        name: 'Test User',
        profileImageUrl: null
      },
      reflection: quoteData.reflection || '',
      theme: quoteData.theme,
      tags: [],
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    
    const updatedQuotes = [...existingQuotes, newQuoteEntry];
    const updatedStoryData = {
      ...currentBook.storyData,
      quotes: updatedQuotes
    };
    
    // Submit quote using fetch (simulating regular form submission)
    const submitResponse = await fetch(`${TEST_CONFIG.baseUrl}/api/photo-stories/${targetBook.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ storyData: updatedStoryData }),
      credentials: 'include',
    });
    
    if (!submitResponse.ok) {
      throw new Error(`Regular Quote submission failed: ${submitResponse.status}`);
    }
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.log(`✅ Regular Add Quote completed in ${duration.toFixed(2)}ms`);
    return {
      success: true,
      duration,
      type: 'regular_quote',
      quoteId: newQuoteEntry.id
    };
    
  } catch (error) {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.error(`❌ Regular Quote failed after ${duration.toFixed(2)}ms:`, error.message);
    return {
      success: false,
      duration,
      type: 'regular_quote',
      error: error.message
    };
  }
}

async function testDisplayConsistency() {
  console.log('\n🔍 Testing Display Consistency...');
  
  try {
    // Get quote books
    const booksResponse = await makeAuthenticatedRequest('GET', '/api/photo-stories');
    const books = await booksResponse.json();
    const quoteBooks = books.filter(book => book.template === 'quote_book');
    
    if (quoteBooks.length === 0) {
      console.log('⚠️ No quote books found for display test');
      return { success: false, error: 'No quote books available' };
    }
    
    const book = quoteBooks[0];
    const quotes = book?.storyData?.quotes || [];
    
    console.log(`📚 Found ${quotes.length} quotes in "${book.title}"`);
    
    // Check quote structure consistency
    const inconsistencies = [];
    quotes.forEach((quote, index) => {
      const requiredFields = ['id', 'quoteText', 'author', 'theme', 'createdAt'];
      const optionalFields = ['source', 'reflection', 'contributor', 'tags', 'reactions', 'comments'];
      
      requiredFields.forEach(field => {
        if (!quote.hasOwnProperty(field)) {
          inconsistencies.push(`Quote ${index}: missing required field '${field}'`);
        }
      });
      
      // Check that reflection is properly handled as optional
      if (quote.reflection === undefined) {
        inconsistencies.push(`Quote ${index}: reflection should be empty string, not undefined`);
      }
    });
    
    if (inconsistencies.length > 0) {
      console.log('❌ Display inconsistencies found:');
      inconsistencies.forEach(issue => console.log(`  - ${issue}`));
      return { success: false, inconsistencies };
    }
    
    console.log('✅ Display consistency verified');
    return { success: true, quoteCount: quotes.length };
    
  } catch (error) {
    console.error('❌ Display consistency test failed:', error.message);
    return { success: false, error: error.message };
  }
}

async function runPerformanceTests() {
  console.log('🧪 Starting Quote Performance Tests...');
  console.log('='.repeat(50));
  
  const results = [];
  
  // Test each quote with both methods
  for (let i = 0; i < TEST_CONFIG.testQuotes.length; i++) {
    const quote = TEST_CONFIG.testQuotes[i];
    console.log(`\nTesting Quote ${i + 1}: "${quote.quoteText.substring(0, 50)}..."`);
    
    // Test Quick Quote
    const quickResult = await testQuickQuotePerformance(quote);
    results.push(quickResult);
    
    // Wait a moment between tests
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Test Regular Quote
    const regularResult = await testRegularQuotePerformance(quote);
    results.push(regularResult);
    
    // Wait a moment between tests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // Test display consistency
  const displayResult = await testDisplayConsistency();
  results.push(displayResult);
  
  // Analyze results
  console.log('\n📊 PERFORMANCE ANALYSIS');
  console.log('='.repeat(50));
  
  const quickQuoteResults = results.filter(r => r.type === 'quick_quote' && r.success);
  const regularQuoteResults = results.filter(r => r.type === 'regular_quote' && r.success);
  
  if (quickQuoteResults.length > 0) {
    const avgQuickTime = quickQuoteResults.reduce((sum, r) => sum + r.duration, 0) / quickQuoteResults.length;
    console.log(`Quick Quote Average: ${avgQuickTime.toFixed(2)}ms`);
  }
  
  if (regularQuoteResults.length > 0) {
    const avgRegularTime = regularQuoteResults.reduce((sum, r) => sum + r.duration, 0) / regularQuoteResults.length;
    console.log(`Regular Quote Average: ${avgRegularTime.toFixed(2)}ms`);
  }
  
  if (quickQuoteResults.length > 0 && regularQuoteResults.length > 0) {
    const quickAvg = quickQuoteResults.reduce((sum, r) => sum + r.duration, 0) / quickQuoteResults.length;
    const regularAvg = regularQuoteResults.reduce((sum, r) => sum + r.duration, 0) / regularQuoteResults.length;
    const difference = Math.abs(quickAvg - regularAvg);
    const percentDiff = (difference / Math.min(quickAvg, regularAvg)) * 100;
    
    console.log(`Performance Difference: ${difference.toFixed(2)}ms (${percentDiff.toFixed(1)}%)`);
    
    if (percentDiff < 10) {
      console.log('✅ Performance is consistent between both methods');
    } else {
      console.log('⚠️ Significant performance difference detected');
    }
  }
  
  // Display consistency results
  if (displayResult.success) {
    console.log(`✅ Display consistency verified for ${displayResult.quoteCount || 0} quotes`);
  } else {
    console.log('❌ Display consistency issues found');
  }
  
  console.log('\n🏁 Test completed');
  return results;
}

// Run the tests
runPerformanceTests().catch(console.error);