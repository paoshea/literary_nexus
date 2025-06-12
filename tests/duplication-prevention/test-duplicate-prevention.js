/**
 * Test Duplicate Photo Story Prevention
 * Verifies that the duplicate prevention system works correctly
 */

async function makeRequest(method, path, data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`http://localhost:5000${path}`, options);
    const responseText = await response.text();
    
    console.log(`${method} ${path} - Status: ${response.status}`);
    
    if (!response.ok) {
      throw new Error(`${response.status}: ${responseText}`);
    }
    
    return response.json ? JSON.parse(responseText) : responseText;
  } catch (error) {
    console.error(`Error with ${method} ${path}:`, error.message);
    throw error;
  }
}

async function testDuplicatePrevention() {
  try {
    console.log('🧪 Testing Duplicate Photo Story Prevention...\n');

    // Test 1: Authenticate
    console.log('1. Authenticating...');
    const loginResult = await makeRequest('POST', '/api/auth/login', {
      email: 'test-user@example.com',
      password: 'password123'
    });
    console.log('✅ Authenticated successfully');

    // Test 2: Create test story data
    const testStoryData = {
      title: 'Duplicate Test Story',
      description: 'Testing duplicate prevention',
      template: 'modern',
      theme: 'gallery',
      storyData: {
        photos: [{
          id: 'test-photo-1',
          caption: 'Test photo',
          storyText: 'Test story text'
        }],
        chapters: [],
        settings: { theme: 'modern', template: 'modern' }
      },
      tags: ['test', 'duplicate-prevention'],
      isPublic: true,
      publishSettings: {
        allowComments: true,
        allowSharing: true,
        seoEnabled: true
      }
    };

    // Test 3: Send multiple simultaneous publish requests
    console.log('\n2. Testing simultaneous publish requests...');
    
    const publishPromises = [];
    for (let i = 0; i < 3; i++) {
      publishPromises.push(
        makeRequest('POST', '/api/photo-stories/publish', testStoryData)
          .then(result => ({ success: true, result }))
          .catch(error => ({ success: false, error: error.message }))
      );
    }

    const results = await Promise.all(publishPromises);
    
    console.log('\n📊 Results:');
    let successCount = 0;
    let duplicateCount = 0;
    
    results.forEach((result, index) => {
      console.log(`Request ${index + 1}:`, result.success ? '✅ Success' : `❌ ${result.error}`);
      
      if (result.success) {
        successCount++;
      } else if (result.error.includes('already being published') || result.error.includes('409')) {
        duplicateCount++;
      }
    });

    console.log(`\n📈 Summary:`);
    console.log(`- Successful publishes: ${successCount}`);
    console.log(`- Rejected duplicates: ${duplicateCount}`);
    console.log(`- Expected: 1 success, 2 duplicates`);

    if (successCount === 1 && duplicateCount === 2) {
      console.log('\n🎉 Duplicate prevention working correctly!');
    } else {
      console.log('\n⚠️ Duplicate prevention may need adjustment');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testDuplicatePrevention();