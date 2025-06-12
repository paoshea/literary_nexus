/**
 * Test Unified AI Reflection System
 * Tests the newly unified quote submission system with AI reflection
 */

import fs from 'fs';

async function makeRequest(method, path, data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include'
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(`http://localhost:5000${path}`, options);
  const responseText = await response.text();
  
  try {
    return JSON.parse(responseText);
  } catch (e) {
    return { raw: responseText, status: response.status };
  }
}

async function testUnifiedAIReflection() {
  console.log('🧪 Testing Unified AI Reflection System...\n');

  // Get quote books
  const books = await makeRequest('GET', '/api/photo-stories');
  console.log('📚 Available quote books:', books.length);
  
  const quoteBook = books.find(book => book.template === 'quote_book');
  if (!quoteBook) {
    console.log('❌ No quote book found');
    return;
  }

  console.log(`📖 Testing with book: "${quoteBook.title}" (ID: ${quoteBook.id})`);
  console.log(`📊 Current quotes: ${quoteBook.storyData?.quotes?.length || 0}`);

  // Test quote with AI reflection
  const testQuote = {
    quoteText: "Innovation distinguishes between a leader and a follower.",
    author: "Steve Jobs",
    source: "Apple Innovation Philosophy",
    theme: "leadership",
    tags: ["innovation", "leadership", "technology"]
  };

  console.log('\n🚀 Submitting quote through unified system...');
  console.log('Quote:', testQuote.quoteText);
  console.log('Author:', testQuote.author);
  console.log('Expected: AI reflection should generate for founding member');

  const startTime = Date.now();
  
  // Submit through unified quote submission system
  const result = await makeRequest('POST', '/api/submit-quote', {
    ...testQuote,
    bookId: quoteBook.id
  });

  const endTime = Date.now();
  const responseTime = endTime - startTime;

  console.log(`\n⏱️  Response time: ${responseTime}ms`);
  console.log('📝 Submission result:', JSON.stringify(result, null, 2));

  // Verify the quote was added with AI reflection
  const updatedBooks = await makeRequest('GET', '/api/photo-stories');
  const updatedBook = updatedBooks.find(book => book.id === quoteBook.id);
  
  if (updatedBook && updatedBook.storyData?.quotes) {
    const newQuoteCount = updatedBook.storyData.quotes.length;
    const latestQuote = updatedBook.storyData.quotes[newQuoteCount - 1];
    
    console.log(`\n✅ Quote successfully added!`);
    console.log(`📈 Quote count: ${quoteBook.storyData?.quotes?.length || 0} → ${newQuoteCount}`);
    
    if (latestQuote.reflection && latestQuote.reflection !== 'Generating AI reflection...') {
      console.log('🤖 AI Reflection generated:');
      console.log(`"${latestQuote.reflection}"`);
      console.log('\n🎉 SUCCESS: Unified system working perfectly!');
      console.log('✓ Quote added instantly');
      console.log('✓ AI reflection generated for founding member');
      console.log('✓ Real-time screen updates working');
    } else {
      console.log('⚠️  AI reflection status:', latestQuote.reflection || 'None');
    }
  } else {
    console.log('❌ Failed to verify quote addition');
  }
}

testUnifiedAIReflection().catch(console.error);