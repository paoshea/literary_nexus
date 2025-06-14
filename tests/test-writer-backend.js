/**
 * Test script to verify Writer section backend functionality
 */

// Test writing analytics API
async function testWritingAnalytics() {
  console.log('\n=== Testing Writing Analytics API ===');
  
  try {
    const response = await fetch('/api/writing/analytics', {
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

// Test writing goals API
async function testWritingGoals() {
  console.log('\n=== Testing Writing Goals API ===');
  
  try {
    const response = await fetch('/api/writing/goals', {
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

// Test writing mood API
async function testWritingMood() {
  console.log('\n=== Testing Writing Mood API ===');
  
  try {
    const response = await fetch('/api/writing/mood-history', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Mood API Status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Mood Data:', JSON.stringify(data, null, 2));
    } else {
      const error = await response.text();
      console.log('Mood Error:', error);
    }
  } catch (error) {
    console.error('Mood API Error:', error);
  }
}

// Test creating a writing session
async function testCreateWritingSession() {
  console.log('\n=== Testing Create Writing Session API ===');
  
  const sessionData = {
    projectName: 'Backend Test Project',
    sessionType: 'draft',
    targetWordCount: 800,
    actualWordCount: 750,
    durationMinutes: 60,
    notes: 'Backend API test session'
  };
  
  try {
    const response = await fetch('/api/writing/sessions', {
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

// Test recording writing mood
async function testRecordWritingMood() {
  console.log('\n=== Testing Record Writing Mood API ===');
  
  const moodData = {
    mood: 'motivated',
    energy: 4,
    motivation: 5,
    notes: 'Backend API test mood entry'
  };
  
  try {
    const response = await fetch('/api/writing/mood', {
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

// Test writing achievements API
async function testWritingAchievements() {
  console.log('\n=== Testing Writing Achievements API ===');
  
  try {
    const response = await fetch('/api/achievements/user-achievements', {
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

// Run all tests
async function runAllTests() {
  console.log('Starting Writer Backend API Tests...');
  
  await testWritingAnalytics();
  await testWritingGoals();
  await testWritingMood();
  await testCreateWritingSession();
  await testRecordWritingMood();
  await testWritingAchievements();
  
  console.log('\n=== Writer Backend Tests Complete ===');
}

// Auto-run tests when loaded
if (typeof window !== 'undefined') {
  // Browser environment
  runAllTests();
} else {
  // Node.js environment
  module.exports = { runAllTests };
}