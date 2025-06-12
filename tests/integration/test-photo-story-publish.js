/**
 * Test Photo Story Publishing
 * Reproduces the exact publishing flow to capture error details
 */

import fs from 'fs';

async function makeRequest(method, path, data = null) {
  // Use proper session authentication instead of malformed cookie file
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
    
    console.log(`${method} ${path}`);
    console.log(`Status: ${response.status} ${response.statusText}`);
    console.log(`Response: ${responseText}`);
    
    if (!response.ok) {
      throw new Error(`${response.status}: ${responseText}`);
    }
    
    return response.json ? JSON.parse(responseText) : responseText;
  } catch (error) {
    console.error(`Error with ${method} ${path}:`, error.message);
    throw error;
  }
}

async function testPhotoStoryPublishing() {
  try {
    console.log('🧪 Testing Photo Story Publishing...\n');

    // Test 1: First authenticate properly
    console.log('1. Authenticating...');
    const loginResult = await makeRequest('POST', '/api/auth/login', {
      email: 'test-user@example.com',
      password: 'password123'
    });
    console.log('✅ Authenticated successfully\n');

    // Test 2: Verify user session
    console.log('2. Checking user session...');
    const user = await makeRequest('GET', '/api/auth/user');
    console.log(`✅ Session verified: ${user.firstName} ${user.lastName} (${user.id})\n`);

    // Test 3: Attempt minimal publishing
    console.log('3. Testing minimal story publishing...');
    const publishData = {
      title: "Test Life Story",
      description: "A test story for debugging publishing issues",
      template: "modern",
      theme: "gallery",
      storyData: {
        photos: [{
          id: "test-1",
          caption: "Test photo",
          storyText: "This is a test photo for debugging",
          tags: ["test"],
          rotation: 0,
          filters: {
            brightness: 100,
            contrast: 100,
            saturation: 100,
            blur: 0
          }
        }],
        chapters: [{
          id: "test-chapter-1",
          title: "My Life Journey",
          content: "This is the story of my life...",
          photos: ["test-1"],
          order: 1
        }],
        settings: {
          theme: "modern",
          template: "modern"
        }
      },
      tags: ["test", "life", "story"],
      isPublic: true
    };

    console.log('Publishing data:', JSON.stringify(publishData, null, 2));
    
    const result = await makeRequest('POST', '/api/photo-stories/publish', publishData);
    console.log('✅ Publishing successful!');
    console.log(`Share URL: ${result.shareUrl}`);
    console.log(`QR Code URL: ${result.qrCodeUrl}`);

  } catch (error) {
    console.error('❌ Publishing test failed:', error.message);
  }
}

// Run the test
testPhotoStoryPublishing();