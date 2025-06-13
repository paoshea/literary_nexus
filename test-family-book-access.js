/**
 * Test script to verify founding member access to Family Book of Favorite Quotes
 * This tests the permissions fix for collaborative quote submission
 */

const TEST_CONFIG = {
  baseUrl: 'http://localhost:3000',
  familyBookId: 12,
  // Test with Aidan's credentials (founding member #7)
  testUser: {
    email: 'aidan@example.com',
    password: 'testpassword123'
  }
};

async function makeRequest(method, endpoint, data) {
  const url = `${TEST_CONFIG.baseUrl}${endpoint}`;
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
  const responseData = await response.json();
  
  return {
    status: response.status,
    ok: response.ok,
    data: responseData
  };
}

async function testFamilyBookAccess() {
  console.log('🧪 Testing Family Book of Favorite Quotes Access Fix\n');
  
  try {
    // 1. Login as a founding member (simulate Aidan)
    console.log('1. Testing founding member login...');
    const loginResponse = await makeRequest('POST', '/api/auth/login', TEST_CONFIG.testUser);
    
    if (loginResponse.status !== 200) {
      console.log('⚠️ Login failed, but continuing with session-based auth');
    } else {
      console.log('✅ Login successful');
    }
    
    // 2. Check current user status
    console.log('\n2. Checking user authentication...');
    const authResponse = await makeRequest('GET', '/api/auth/user');
    console.log(`Auth Status: ${authResponse.status}`);
    
    if (authResponse.ok) {
      const user = authResponse.data;
      console.log(`✅ User: ${user.firstName} ${user.lastName}`);
      console.log(`   Founding Author: ${user.isFoundingAuthor}`);
      console.log(`   Founding Reader: ${user.isFoundingReader}`);
      console.log(`   Founding Number: ${user.foundingMemberNumber}`);
    }
    
    // 3. Get Family Book details
    console.log('\n3. Fetching Family Book of Favorite Quotes...');
    const bookResponse = await makeRequest('GET', `/api/photo-stories/${TEST_CONFIG.familyBookId}`);
    console.log(`Book Fetch Status: ${bookResponse.status}`);
    
    if (bookResponse.ok) {
      const book = bookResponse.data;
      console.log(`✅ Book found: "${book.title}"`);
      console.log(`   Owner ID: ${book.userId}`);
      console.log(`   Template: ${book.template}`);
      console.log(`   Current quotes: ${book.storyData?.quotes?.length || 0}`);
    } else {
      console.log(`❌ Failed to fetch book: ${JSON.stringify(bookResponse.data)}`);
      return;
    }
    
    // 4. Test quote submission to Family Book
    console.log('\n4. Testing quote submission to Family Book...');
    
    const currentQuotes = bookResponse.data.storyData?.quotes || [];
    const testQuote = {
      id: Date.now(),
      quoteText: "The future belongs to those who believe in the beauty of their dreams.",
      author: "Eleanor Roosevelt",
      source: "Founding Member Test",
      reflection: "This quote inspires us to pursue our aspirations with unwavering faith.",
      theme: "dreams",
      tags: ["inspiration", "future", "dreams"],
      contributor: {
        id: authResponse.data?.id || "test-user",
        name: authResponse.data ? `${authResponse.data.firstName} ${authResponse.data.lastName}` : "Test User",
        profileImageUrl: null
      },
      createdAt: new Date().toISOString(),
      reactions: [],
      comments: []
    };
    
    const updateData = {
      storyData: {
        ...bookResponse.data.storyData,
        quotes: [...currentQuotes, testQuote]
      }
    };
    
    const submitResponse = await makeRequest('PUT', `/api/photo-stories/${TEST_CONFIG.familyBookId}`, updateData);
    console.log(`Quote Submission Status: ${submitResponse.status}`);
    
    if (submitResponse.ok) {
      console.log('✅ Quote submitted successfully to Family Book!');
      console.log(`   New quote count: ${submitResponse.data.storyData?.quotes?.length || 'unknown'}`);
    } else {
      console.log(`❌ Quote submission failed: ${JSON.stringify(submitResponse.data)}`);
    }
    
    // 5. Verify the quote was added
    console.log('\n5. Verifying quote was added...');
    const verifyResponse = await makeRequest('GET', `/api/photo-stories/${TEST_CONFIG.familyBookId}`);
    
    if (verifyResponse.ok) {
      const updatedQuotes = verifyResponse.data.storyData?.quotes || [];
      const addedQuote = updatedQuotes.find(q => q.id === testQuote.id);
      
      if (addedQuote) {
        console.log('✅ Quote verification successful!');
        console.log(`   Quote: "${addedQuote.quoteText.substring(0, 50)}..."`);
        console.log(`   Author: ${addedQuote.author}`);
        console.log(`   Contributor: ${addedQuote.contributor?.name}`);
      } else {
        console.log('❌ Quote not found in updated book');
      }
    }
    
    console.log('\n🎉 Family Book access test completed!');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
}

// Run the test
testFamilyBookAccess();