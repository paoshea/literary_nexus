/**
 * Comprehensive test script for Publisher backend API endpoints
 * Tests organization management, author analytics, book metrics, and revenue tracking
 */

const API_BASE_URL = 'http://localhost:3000';

async function makeRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const contentType = response.headers.get('content-type');
    let data;
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    return {
      status: response.status,
      statusText: response.statusText,
      data,
      headers: Object.fromEntries(response.headers.entries())
    };
  } catch (error) {
    console.error(`Request failed for ${endpoint}:`, error.message);
    return { status: 0, error: error.message };
  }
}

async function testPublisherOrganizationStats() {
  console.log('\n🏢 Testing Publisher Organization Statistics...');
  
  const response = await makeRequest('/api/organization/stats');
  
  console.log(`Status: ${response.status} ${response.statusText}`);
  console.log('Response:', JSON.stringify(response.data, null, 2));
  
  if (response.status === 200) {
    console.log('✅ Organization stats endpoint working');
    const stats = response.data;
    console.log(`📊 Stats: ${stats.totalAuthors} authors, ${stats.totalBooks} books, $${stats.monthlyRevenue} monthly revenue`);
  } else if (response.status === 404) {
    console.log('ℹ️ No organization found for current user - this is expected for individual users');
  } else {
    console.log('❌ Organization stats endpoint failed');
  }
  
  return response;
}

async function testPublisherOrganizationAuthors() {
  console.log('\n👥 Testing Publisher Organization Authors...');
  
  const response = await makeRequest('/api/organization/authors');
  
  console.log(`Status: ${response.status} ${response.statusText}`);
  console.log('Response:', JSON.stringify(response.data, null, 2));
  
  if (response.status === 200) {
    console.log('✅ Organization authors endpoint working');
    const authors = response.data;
    console.log(`📚 Found ${authors.length} authors in organization`);
    
    if (authors.length > 0) {
      console.log('Sample author:', {
        name: authors[0].name,
        email: authors[0].email,
        status: authors[0].status,
        booksPublished: authors[0].booksPublished
      });
    }
  } else if (response.status === 404) {
    console.log('ℹ️ No organization found for current user');
  } else {
    console.log('❌ Organization authors endpoint failed');
  }
  
  return response;
}

async function testPublisherBookMetrics() {
  console.log('\n📖 Testing Publisher Book Metrics...');
  
  const response = await makeRequest('/api/organization/book-metrics');
  
  console.log(`Status: ${response.status} ${response.statusText}`);
  console.log('Response:', JSON.stringify(response.data, null, 2));
  
  if (response.status === 200) {
    console.log('✅ Organization book metrics endpoint working');
    const books = response.data;
    console.log(`📊 Found ${books.length} books in organization`);
    
    if (books.length > 0) {
      console.log('Sample book metrics:', {
        title: books[0].title,
        author: books[0].author,
        status: books[0].status,
        readers: books[0].readers,
        revenue: books[0].revenue
      });
    }
  } else if (response.status === 404) {
    console.log('ℹ️ No organization found for current user');
  } else {
    console.log('❌ Organization book metrics endpoint failed');
  }
  
  return response;
}

async function testPublisherRevenueData() {
  console.log('\n💰 Testing Publisher Revenue Data...');
  
  const response = await makeRequest('/api/organization/revenue-data');
  
  console.log(`Status: ${response.status} ${response.statusText}`);
  console.log('Response:', JSON.stringify(response.data, null, 2));
  
  if (response.status === 200) {
    console.log('✅ Organization revenue data endpoint working');
    const revenueData = response.data;
    console.log(`📈 Found ${revenueData.length} months of revenue data`);
    
    if (revenueData.length > 0) {
      console.log('Recent revenue data:', revenueData.slice(-3));
    }
  } else if (response.status === 404) {
    console.log('ℹ️ No organization found for current user');
  } else {
    console.log('❌ Organization revenue data endpoint failed');
  }
  
  return response;
}

async function testPublisherInviteAuthor() {
  console.log('\n✉️ Testing Publisher Author Invitation...');
  
  const invitationData = {
    email: 'test-author@example.com',
    role: 'author',
    message: 'Welcome to our publishing organization!'
  };
  
  const response = await makeRequest('/api/organization/invite-author', {
    method: 'POST',
    body: JSON.stringify(invitationData)
  });
  
  console.log(`Status: ${response.status} ${response.statusText}`);
  console.log('Response:', JSON.stringify(response.data, null, 2));
  
  if (response.status === 200) {
    console.log('✅ Author invitation endpoint working');
    console.log('📧 Invitation created:', response.data.invitation?.id);
  } else if (response.status === 404) {
    console.log('ℹ️ No organization found for current user');
  } else {
    console.log('❌ Author invitation endpoint failed');
  }
  
  return response;
}

async function runAllPublisherTests() {
  console.log('🧪 Starting Publisher Backend API Tests');
  console.log('=====================================');
  
  const tests = [
    testPublisherOrganizationStats,
    testPublisherOrganizationAuthors,
    testPublisherBookMetrics,
    testPublisherRevenueData,
    testPublisherInviteAuthor
  ];
  
  const results = [];
  
  for (const test of tests) {
    try {
      const result = await test();
      results.push({
        testName: test.name,
        status: result.status,
        success: result.status >= 200 && result.status < 300
      });
    } catch (error) {
      console.error(`Test ${test.name} failed:`, error);
      results.push({
        testName: test.name,
        status: 0,
        success: false,
        error: error.message
      });
    }
  }
  
  console.log('\n📋 Publisher Test Results Summary:');
  console.log('===================================');
  
  results.forEach(result => {
    const status = result.success ? '✅' : '❌';
    console.log(`${status} ${result.testName}: ${result.status}`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
  });
  
  const successCount = results.filter(r => r.success).length;
  console.log(`\n🎯 Success Rate: ${successCount}/${results.length} tests passed`);
  
  if (successCount === results.length) {
    console.log('🎉 All Publisher API endpoints are working correctly!');
  } else {
    console.log('⚠️  Some Publisher API endpoints need attention');
  }
}

// Run the tests
runAllPublisherTests().catch(console.error);