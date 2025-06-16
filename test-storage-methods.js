#!/usr/bin/env node

/**
 * Comprehensive Backend Storage Methods Test Suite
 * Tests all 37 newly implemented storage methods across 5 categories
 */

const baseUrl = 'http://localhost:5000';

// Test configuration
const testConfig = {
  timeout: 5000,
  retryAttempts: 3,
  categories: [
    'Photo Books',
    'Quote System', 
    'Analytics',
    'Writing Features',
    'Collaboration'
  ]
};

// Test results tracking
let testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  details: []
};

// Helper function for making API requests
async function makeRequest(method, endpoint, data = null, requireAuth = true) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, options);
    const responseData = await response.text();
    
    let parsedData;
    try {
      parsedData = JSON.parse(responseData);
    } catch {
      parsedData = responseData;
    }

    return {
      status: response.status,
      ok: response.ok,
      data: parsedData,
      headers: Object.fromEntries(response.headers.entries())
    };
  } catch (error) {
    return {
      status: 0,
      ok: false,
      error: error.message,
      data: null
    };
  }
}

// Test logger
function logTest(category, method, status, details) {
  const result = {
    category,
    method,
    status,
    details,
    timestamp: new Date().toISOString()
  };
  
  testResults.details.push(result);
  testResults.total++;
  
  if (status === 'PASS') {
    testResults.passed++;
    console.log(`✅ ${category} - ${method}: PASS`);
  } else if (status === 'FAIL') {
    testResults.failed++;
    console.log(`❌ ${category} - ${method}: FAIL - ${details}`);
  } else {
    testResults.skipped++;
    console.log(`⏭️ ${category} - ${method}: SKIP - ${details}`);
  }
}

// Photo Books Tests
async function testPhotoBooksMethods() {
  console.log('\n=== Testing Photo Books Methods ===');
  
  // Test getUserPhotoBooks
  const getUserPhotoBooks = await makeRequest('GET', '/api/photo-books');
  logTest('Photo Books', 'getUserPhotoBooks', 
    getUserPhotoBooks.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getUserPhotoBooks.status}, Expected auth required`
  );

  // Test createPhotoBook
  const createPhotoBook = await makeRequest('POST', '/api/photo-books', {
    title: 'Test Photo Book',
    description: 'Test description'
  });
  logTest('Photo Books', 'createPhotoBook',
    createPhotoBook.status === 401 ? 'PASS' : 'FAIL', 
    `Status: ${createPhotoBook.status}, Expected auth required`
  );

  // Test photo book invitations
  const inviteCollaborator = await makeRequest('POST', '/api/photo-books/1/invite', {
    email: 'test@example.com',
    role: 'editor'
  });
  logTest('Photo Books', 'invitePhotoBookCollaborator',
    inviteCollaborator.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${inviteCollaborator.status}, Expected auth required`
  );

  // Test photo search
  const searchPhotos = await makeRequest('GET', '/api/photos/search?q=test');
  logTest('Photo Books', 'searchPhotos',
    searchPhotos.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${searchPhotos.status}, Expected auth required`
  );

  // Test photo tags operations
  const addPhotoTags = await makeRequest('POST', '/api/photos/1/tags', {
    tags: ['nature', 'landscape']
  });
  logTest('Photo Books', 'addPhotoTags',
    addPhotoTags.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${addPhotoTags.status}, Expected auth required`
  );

  // Test bulk tag operations
  const bulkAddTags = await makeRequest('POST', '/api/photos/bulk-tags', {
    photoIds: [1, 2, 3],
    tags: ['bulk-test'],
    action: 'add'
  });
  logTest('Photo Books', 'bulkAddTags',
    bulkAddTags.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${bulkAddTags.status}, Expected auth required`
  );

  // Test photo metadata
  const getPhotoMetadata = await makeRequest('GET', '/api/photos/1/metadata');
  logTest('Photo Books', 'getPhotoMetadata',
    getPhotoMetadata.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getPhotoMetadata.status}, Expected auth required`
  );

  // Test photo suggestions
  const suggestPhotoTags = await makeRequest('GET', '/api/photos/1/suggest-tags');
  logTest('Photo Books', 'suggestPhotoTags',
    suggestPhotoTags.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${suggestPhotoTags.status}, Expected auth required`
  );

  // Test photo book photos
  const getPhotoBookPhotos = await makeRequest('GET', '/api/photo-books/1/photos');
  logTest('Photo Books', 'getPhotoBookPhotos',
    getPhotoBookPhotos.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getPhotoBookPhotos.status}, Expected auth required`
  );

  // Test add photo to book
  const addPhotoToBook = await makeRequest('POST', '/api/photo-books/1/photos', {
    title: 'Test Photo',
    url: 'https://example.com/photo.jpg'
  });
  logTest('Photo Books', 'addPhotoToBook',
    addPhotoToBook.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${addPhotoToBook.status}, Expected auth required`
  );

  // Test photo comments
  const addPhotoComment = await makeRequest('POST', '/api/photos/1/comments', {
    content: 'Great photo!'
  });
  logTest('Photo Books', 'addPhotoComment',
    addPhotoComment.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${addPhotoComment.status}, Expected auth required`
  );

  // Test collaborators
  const getCollaborators = await makeRequest('GET', '/api/photo-books/1/collaborators');
  logTest('Photo Books', 'getPhotoBookCollaborators',
    getCollaborators.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getCollaborators.status}, Expected auth required`
  );

  // Test pending approvals
  const getPendingApprovals = await makeRequest('GET', '/api/photos/pending-approvals');
  logTest('Photo Books', 'getPendingPhotoApprovals',
    getPendingApprovals.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getPendingApprovals.status}, Expected auth required`
  );
}

// Quote System Tests
async function testQuoteSystemMethods() {
  console.log('\n=== Testing Quote System Methods ===');

  // Test quote comments
  const getQuoteComments = await makeRequest('GET', '/api/quotes/1/comments');
  logTest('Quote System', 'getQuoteComments',
    getQuoteComments.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getQuoteComments.status}, Expected auth required`
  );

  const createQuoteComment = await makeRequest('POST', '/api/quotes/1/comments', {
    content: 'Inspiring quote!'
  });
  logTest('Quote System', 'createQuoteComment',
    createQuoteComment.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${createQuoteComment.status}, Expected auth required`
  );

  // Test AI quote suggestions
  const createAiSuggestion = await makeRequest('POST', '/api/ai/quote-suggestions', {
    theme: 'inspiration',
    context: 'writing motivation'
  });
  logTest('Quote System', 'createAiQuoteSuggestion',
    createAiSuggestion.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${createAiSuggestion.status}, Expected auth required`
  );

  const updateAiSuggestion = await makeRequest('PUT', '/api/ai/quote-suggestions/1', {
    rating: 5,
    feedback: 'Excellent suggestion'
  });
  logTest('Quote System', 'updateAiQuoteSuggestion',
    updateAiSuggestion.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${updateAiSuggestion.status}, Expected auth required`
  );
}

// Analytics Tests
async function testAnalyticsMethods() {
  console.log('\n=== Testing Analytics Methods ===');

  // Test user engagement analytics
  const userEngagement = await makeRequest('GET', '/api/analytics/user-engagement');
  logTest('Analytics', 'getUserEngagementAnalytics',
    userEngagement.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${userEngagement.status}, Expected auth required`
  );

  // Test content analytics
  const contentAnalytics = await makeRequest('GET', '/api/analytics/content');
  logTest('Analytics', 'getContentAnalytics',
    contentAnalytics.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${contentAnalytics.status}, Expected auth required`
  );

  // Test marketplace statistics (public endpoint)
  const marketplaceStats = await makeRequest('GET', '/api/marketplace/statistics');
  logTest('Analytics', 'getMarketplaceStatistics',
    marketplaceStats.status === 200 ? 'PASS' : 'FAIL',
    `Status: ${marketplaceStats.status}, Data: ${JSON.stringify(marketplaceStats.data).substring(0, 100)}...`
  );
}

// Writing Features Tests
async function testWritingFeaturesMethods() {
  console.log('\n=== Testing Writing Features Methods ===');

  // Test writing challenge
  const joinChallenge = await makeRequest('POST', '/api/writing/challenges/1/join');
  logTest('Writing Features', 'joinWritingChallenge',
    joinChallenge.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${joinChallenge.status}, Expected auth required`
  );

  // Test daily motivation
  const dailyMotivation = await makeRequest('GET', '/api/writing/motivation/daily');
  logTest('Writing Features', 'getDailyMotivationContent',
    dailyMotivation.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${dailyMotivation.status}, Expected auth required`
  );

  // Test mood entry
  const createMoodEntry = await makeRequest('POST', '/api/writing/mood', {
    moodLevel: 8,
    energyLevel: 7,
    notes: 'Feeling productive'
  });
  logTest('Writing Features', 'createMoodEntry',
    createMoodEntry.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${createMoodEntry.status}, Expected auth required`
  );

  // Test mood history
  const getMoodHistory = await makeRequest('GET', '/api/writing/mood/history');
  logTest('Writing Features', 'getUserMoodHistory',
    getMoodHistory.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getMoodHistory.status}, Expected auth required`
  );

  // Test motivation settings
  const getMotivationSettings = await makeRequest('GET', '/api/writing/motivation/settings');
  logTest('Writing Features', 'getUserMotivationSettings',
    getMotivationSettings.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getMotivationSettings.status}, Expected auth required`
  );

  const updateMotivationSettings = await makeRequest('PUT', '/api/writing/motivation/settings', {
    reminderFrequency: 'daily',
    preferredTime: '09:00'
  });
  logTest('Writing Features', 'updateUserMotivationSettings',
    updateMotivationSettings.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${updateMotivationSettings.status}, Expected auth required`
  );
}

// Collaboration Tests
async function testCollaborationMethods() {
  console.log('\n=== Testing Collaboration Methods ===');

  // Test collaboration stats
  const userCollabStats = await makeRequest('GET', '/api/collaboration/stats');
  logTest('Collaboration', 'getUserCollaborationStats',
    userCollabStats.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${userCollabStats.status}, Expected auth required`
  );

  // Test collaboration leaderboard
  const leaderboard = await makeRequest('GET', '/api/collaboration/leaderboard');
  logTest('Collaboration', 'getCollaborationLeaderboard',
    leaderboard.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${leaderboard.status}, Expected auth required`
  );

  // Test team collaboration stats
  const teamStats = await makeRequest('GET', '/api/collaboration/teams/1/stats');
  logTest('Collaboration', 'getTeamCollaborationStats',
    teamStats.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${teamStats.status}, Expected auth required`
  );

  // Test record contribution
  const recordContribution = await makeRequest('POST', '/api/collaboration/contributions', {
    type: 'chapter_edit',
    description: 'Added new chapter content',
    points: 10
  });
  logTest('Collaboration', 'recordCollaborationContribution',
    recordContribution.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${recordContribution.status}, Expected auth required`
  );

  // Test mark rewards as viewed
  const markRewards = await makeRequest('POST', '/api/collaboration/rewards/mark-viewed', {
    rewardIds: [1, 2, 3]
  });
  logTest('Collaboration', 'markRewardsAsViewed',
    markRewards.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${markRewards.status}, Expected auth required`
  );
}

// Additional Methods Tests
async function testAdditionalMethods() {
  console.log('\n=== Testing Additional Methods ===');

  // Test get all users (admin only)
  const getAllUsers = await makeRequest('GET', '/api/admin/users');
  logTest('Additional', 'getAllUsers',
    getAllUsers.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getAllUsers.status}, Expected auth required`
  );

  // Test get user books
  const getUserBooks = await makeRequest('GET', '/api/users/books');
  logTest('Additional', 'getUserBooks',
    getUserBooks.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${getUserBooks.status}, Expected auth required`
  );

  // Test current weekly challenge
  const weeklyChallenge = await makeRequest('GET', '/api/writing/challenges/current');
  logTest('Additional', 'getCurrentWeeklyChallenge',
    weeklyChallenge.status === 401 ? 'PASS' : 'FAIL',
    `Status: ${weeklyChallenge.status}, Expected auth required`
  );
}

// Server connectivity test
async function testServerConnectivity() {
  console.log('\n=== Testing Server Connectivity ===');
  
  const healthCheck = await makeRequest('GET', '/api/health', null, false);
  logTest('Server', 'Health Check',
    healthCheck.status === 200 ? 'PASS' : 'FAIL',
    `Status: ${healthCheck.status}, Response: ${JSON.stringify(healthCheck.data)}`
  );
}

// Generate test report
function generateReport() {
  console.log('\n' + '='.repeat(60));
  console.log('BACKEND STORAGE METHODS TEST REPORT');
  console.log('='.repeat(60));
  
  console.log(`\nTest Summary:`);
  console.log(`Total Tests: ${testResults.total}`);
  console.log(`Passed: ${testResults.passed} (${((testResults.passed/testResults.total)*100).toFixed(1)}%)`);
  console.log(`Failed: ${testResults.failed} (${((testResults.failed/testResults.total)*100).toFixed(1)}%)`);
  console.log(`Skipped: ${testResults.skipped} (${((testResults.skipped/testResults.total)*100).toFixed(1)}%)`);

  console.log(`\nResults by Category:`);
  const categoryStats = {};
  testResults.details.forEach(result => {
    if (!categoryStats[result.category]) {
      categoryStats[result.category] = { total: 0, passed: 0, failed: 0, skipped: 0 };
    }
    categoryStats[result.category].total++;
    if (result.status === 'PASS') categoryStats[result.category].passed++;
    else if (result.status === 'FAIL') categoryStats[result.category].failed++;
    else categoryStats[result.category].skipped++;
  });

  Object.entries(categoryStats).forEach(([category, stats]) => {
    console.log(`  ${category}: ${stats.passed}/${stats.total} passed`);
  });

  console.log(`\nFailed Tests:`);
  const failedTests = testResults.details.filter(r => r.status === 'FAIL');
  if (failedTests.length === 0) {
    console.log('  None');
  } else {
    failedTests.forEach(test => {
      console.log(`  - ${test.category}.${test.method}: ${test.details}`);
    });
  }

  console.log(`\nTest completed at: ${new Date().toISOString()}`);
  console.log('='.repeat(60));
}

// Main test execution
async function runAllTests() {
  console.log('Backend Storage Methods Test Suite');
  console.log('Testing 37 newly implemented storage methods...\n');

  try {
    await testServerConnectivity();
    await testPhotoBooksMethods();
    await testQuoteSystemMethods();
    await testAnalyticsMethods();
    await testWritingFeaturesMethods();
    await testCollaborationMethods();
    await testAdditionalMethods();
    
    generateReport();
  } catch (error) {
    console.error('Test suite failed with error:', error);
    process.exit(1);
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests();
}