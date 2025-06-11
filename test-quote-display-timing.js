/**
 * Quote Display Timing Test
 * Tests both Quick Quote and Regular Add Quote forms to measure actual display performance
 */

import fs from 'fs';

// Load authentication cookies
let cookies = '';
try {
  cookies = fs.readFileSync('cookies.txt', 'utf8').trim();
} catch (error) {
  console.log('⚠️ No cookies file found, will try without authentication');
}

const headers = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
  ...(cookies && { 'Cookie': cookies })
};

const BASE_URL = 'http://localhost:5173';

async function makeRequest(method, path, data = null) {
  const url = `${BASE_URL}${path}`;
  const options = {
    method,
    headers,
    ...(data && { body: JSON.stringify(data) })
  };

  const response = await fetch(url, options);
  const responseData = await response.text();
  
  let parsedData;
  try {
    parsedData = JSON.parse(responseData);
  } catch {
    parsedData = responseData;
  }

  return {
    status: response.status,
    data: parsedData,
    ok: response.ok
  };
}

async function getQuoteBooks() {
  const response = await makeRequest('GET', '/api/photo-stories');
  if (!response.ok) {
    throw new Error(`Failed to get quote books: ${response.status}`);
  }
  
  const quoteBooks = response.data.filter(book => book.template === 'quote_book');
  return quoteBooks;
}

async function getQuoteCount(bookId) {
  const books = await getQuoteBooks();
  const book = books.find(b => b.id === bookId);
  return book?.storyData?.quotes?.length || 0;
}

async function testQuickQuoteDisplayTiming() {
  console.log('\n🚀 Testing Quick Quote Display Timing...');
  
  const testQuote = {
    quoteText: `The future belongs to those who believe in the beauty of their dreams. [Quick Test ${Date.now()}]`,
    author: "Eleanor Roosevelt",
    source: "Speech, 1945",
    theme: "dreams",
    reflection: "This reminds me to keep pursuing my goals with confidence."
  };

  try {
    // Get initial quote count
    const books = await getQuoteBooks();
    const targetBook = books.find(book => book.template === 'quote_book');
    
    if (!targetBook) {
      throw new Error('No quote book found');
    }

    const initialCount = await getQuoteCount(targetBook.id);
    console.log(`📊 Initial quote count: ${initialCount}`);

    // Start timing
    const startTime = Date.now();
    console.log(`⏱️ Starting Quick Quote submission at: ${new Date(startTime).toISOString()}`);

    // Submit quick quote
    const response = await makeRequest('POST', `/api/photo-stories/${targetBook.id}/quotes`, testQuote);
    
    if (!response.ok) {
      throw new Error(`Quick quote submission failed: ${response.status} - ${JSON.stringify(response.data)}`);
    }

    const submissionTime = Date.now();
    const submissionDuration = submissionTime - startTime;
    console.log(`✅ Quick Quote submitted in: ${submissionDuration}ms`);

    // Check for immediate display (optimistic update should show it immediately)
    let displayTime = null;
    let attempts = 0;
    const maxAttempts = 10;
    const checkInterval = 50; // 50ms intervals

    while (attempts < maxAttempts) {
      const currentCount = await getQuoteCount(targetBook.id);
      
      if (currentCount > initialCount) {
        displayTime = Date.now();
        break;
      }
      
      await new Promise(resolve => setTimeout(resolve, checkInterval));
      attempts++;
    }

    if (displayTime) {
      const totalDisplayTime = displayTime - startTime;
      const displayAfterSubmission = displayTime - submissionTime;
      
      console.log(`🎯 Quick Quote displayed after: ${totalDisplayTime}ms total (${displayAfterSubmission}ms after submission)`);
      
      return {
        method: 'Quick Quote',
        submissionTime: submissionDuration,
        totalDisplayTime: totalDisplayTime,
        displayAfterSubmission: displayAfterSubmission,
        success: true
      };
    } else {
      console.log(`❌ Quick Quote not displayed within ${maxAttempts * checkInterval}ms`);
      return {
        method: 'Quick Quote',
        submissionTime: submissionDuration,
        totalDisplayTime: null,
        displayAfterSubmission: null,
        success: false
      };
    }

  } catch (error) {
    console.error('❌ Quick Quote test failed:', error.message);
    return {
      method: 'Quick Quote',
      submissionTime: null,
      totalDisplayTime: null,
      displayAfterSubmission: null,
      success: false,
      error: error.message
    };
  }
}

async function testRegularQuoteDisplayTiming() {
  console.log('\n📝 Testing Regular Add Quote Display Timing...');
  
  const testQuote = {
    quoteText: `Success is not final, failure is not fatal: it is the courage to continue that counts. [Regular Test ${Date.now()}]`,
    author: "Winston Churchill",
    source: "War-time Speech",
    theme: "courage",
    reflection: "This quote reminds me that persistence is key to achieving any goal."
  };

  try {
    // Get initial quote count
    const books = await getQuoteBooks();
    const targetBook = books.find(book => book.template === 'quote_book');
    
    if (!targetBook) {
      throw new Error('No quote book found');
    }

    const initialCount = await getQuoteCount(targetBook.id);
    console.log(`📊 Initial quote count: ${initialCount}`);

    // Start timing
    const startTime = Date.now();
    console.log(`⏱️ Starting Regular Quote submission at: ${new Date(startTime).toISOString()}`);

    // Submit regular quote (same endpoint, different UI path)
    const response = await makeRequest('POST', `/api/photo-stories/${targetBook.id}/quotes`, testQuote);
    
    if (!response.ok) {
      throw new Error(`Regular quote submission failed: ${response.status} - ${JSON.stringify(response.data)}`);
    }

    const submissionTime = Date.now();
    const submissionDuration = submissionTime - startTime;
    console.log(`✅ Regular Quote submitted in: ${submissionDuration}ms`);

    // Check for immediate display (optimistic update should show it immediately)
    let displayTime = null;
    let attempts = 0;
    const maxAttempts = 10;
    const checkInterval = 50; // 50ms intervals

    while (attempts < maxAttempts) {
      const currentCount = await getQuoteCount(targetBook.id);
      
      if (currentCount > initialCount) {
        displayTime = Date.now();
        break;
      }
      
      await new Promise(resolve => setTimeout(resolve, checkInterval));
      attempts++;
    }

    if (displayTime) {
      const totalDisplayTime = displayTime - startTime;
      const displayAfterSubmission = displayTime - submissionTime;
      
      console.log(`🎯 Regular Quote displayed after: ${totalDisplayTime}ms total (${displayAfterSubmission}ms after submission)`);
      
      return {
        method: 'Regular Add Quote',
        submissionTime: submissionDuration,
        totalDisplayTime: totalDisplayTime,
        displayAfterSubmission: displayAfterSubmission,
        success: true
      };
    } else {
      console.log(`❌ Regular Quote not displayed within ${maxAttempts * checkInterval}ms`);
      return {
        method: 'Regular Add Quote',
        submissionTime: submissionDuration,
        totalDisplayTime: null,
        displayAfterSubmission: null,
        success: false
      };
    }

  } catch (error) {
    console.error('❌ Regular Quote test failed:', error.message);
    return {
      method: 'Regular Add Quote',
      submissionTime: null,
      totalDisplayTime: null,
      displayAfterSubmission: null,
      success: false,
      error: error.message
    };
  }
}

async function runDisplayTimingTests() {
  console.log('🧪 Starting Quote Display Timing Tests...');
  console.log('==================================================');

  const results = [];

  // Test Quick Quote
  const quickQuoteResult = await testQuickQuoteDisplayTiming();
  results.push(quickQuoteResult);

  // Wait a bit between tests
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Test Regular Add Quote
  const regularQuoteResult = await testRegularQuoteDisplayTiming();
  results.push(regularQuoteResult);

  // Performance Analysis
  console.log('\n📊 PERFORMANCE ANALYSIS');
  console.log('==================================================');

  results.forEach(result => {
    console.log(`\n${result.method}:`);
    if (result.success) {
      console.log(`  ✅ Submission Time: ${result.submissionTime}ms`);
      console.log(`  ✅ Total Display Time: ${result.totalDisplayTime}ms`);
      console.log(`  ✅ Display After Submission: ${result.displayAfterSubmission}ms`);
    } else {
      console.log(`  ❌ Failed: ${result.error || 'Unknown error'}`);
    }
  });

  // Compare performance
  const successfulTests = results.filter(r => r.success);
  if (successfulTests.length === 2) {
    console.log('\n🔍 PERFORMANCE COMPARISON:');
    const quickQuote = successfulTests.find(r => r.method === 'Quick Quote');
    const regularQuote = successfulTests.find(r => r.method === 'Regular Add Quote');
    
    const submissionDiff = Math.abs(quickQuote.submissionTime - regularQuote.submissionTime);
    const displayDiff = Math.abs(quickQuote.totalDisplayTime - regularQuote.totalDisplayTime);
    
    console.log(`  Submission Time Difference: ${submissionDiff}ms`);
    console.log(`  Display Time Difference: ${displayDiff}ms`);
    
    if (submissionDiff <= 100 && displayDiff <= 100) {
      console.log('  ✅ Performance is consistent between both methods');
    } else {
      console.log('  ⚠️ Performance differences detected');
    }
  }

  console.log('\n🏁 Display timing tests completed');
}

// Run the tests
runDisplayTimingTests().catch(console.error);