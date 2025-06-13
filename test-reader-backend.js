/**
 * Test script to verify Reader section backend functionality
 */

// Test reading analytics API
async function testReadingAnalytics() {
  console.log('\n=== Testing Reading Analytics API ===');
  
  try {
    const response = await fetch('/api/reading/analytics', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Analytics API Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Analytics Data:', JSON.stringify(data, null, 2));
    } else {
      const error = await response.text();
      console.log('Analytics Error:', error);
    }
  } catch (error) {
    console.error('Analytics API Error:', error);
  }
}

// Test reading goals API
async function testReadingGoals() {
  console.log('\n=== Testing Reading Goals API ===');
  
  try {
    const response = await fetch('/api/reading/goals', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Goals API Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Goals Data:', JSON.stringify(data, null, 2));
    } else {
      const error = await response.text();
      console.log('Goals Error:', error);
    }
  } catch (error) {
    console.error('Goals API Error:', error);
  }
}

// Test reading achievements API
async function testReadingAchievements() {
  console.log('\n=== Testing Reading Achievements API ===');
  
  try {
    const response = await fetch('/api/reading/achievements', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Achievements API Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Achievements Data:', JSON.stringify(data, null, 2));
    } else {
      const error = await response.text();
      console.log('Achievements Error:', error);
    }
  } catch (error) {
    console.error('Achievements API Error:', error);
  }
}

// Test creating a reading session
async function testCreateReadingSession() {
  console.log('\n=== Testing Create Reading Session API ===');
  
  const sessionData = {
    bookTitle: 'Test Book',
    pagesRead: 10,
    timeSpent: 30,
    mood: 'engaged',
    notes: 'Backend API test session'
  };
  
  try {
    const response = await fetch('/api/reading/sessions', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(sessionData)
    });
    
    console.log('Session API Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Session Response:', JSON.stringify(data, null, 2));
    } else {
      const error = await response.text();
      console.log('Session Error:', error);
    }
  } catch (error) {
    console.error('Session API Error:', error);
  }
}

// Test recording reading mood
async function testRecordReadingMood() {
  console.log('\n=== Testing Record Reading Mood API ===');
  
  const moodData = {
    moodLevel: 8,
    energyLevel: 7,
    focusLevel: 9,
    readingContext: 'Backend API test'
  };
  
  try {
    const response = await fetch('/api/reading/mood', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(moodData)
    });
    
    console.log('Mood API Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Mood Response:', JSON.stringify(data, null, 2));
    } else {
      const error = await response.text();
      console.log('Mood Error:', error);
    }
  } catch (error) {
    console.error('Mood API Error:', error);
  }
}

// Run all tests
async function runAllTests() {
  console.log('Starting Reader Backend API Tests...');
  
  await testReadingAnalytics();
  await testReadingGoals();
  await testReadingAchievements();
  await testCreateReadingSession();
  await testRecordReadingMood();
  
  console.log('\n=== Reader Backend Tests Complete ===');
}

// Auto-run tests when loaded
if (typeof window !== 'undefined') {
  // Browser environment
  runAllTests();
} else {
  // Node.js environment
  module.exports = { runAllTests };
}