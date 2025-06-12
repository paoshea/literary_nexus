/**
 * Setup Test User for Duplication Prevention Test
 * Creates a test user that can be used for the duplication testing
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
    
    if (!response.ok && response.status !== 409) { // 409 means user already exists
      throw new Error(`${response.status}: ${responseText}`);
    }
    
    return response.json ? JSON.parse(responseText) : responseText;
  } catch (error) {
    console.error(`Error with ${method} ${path}:`, error.message);
    return { error: error.message, status: 0 };
  }
}

async function setupTestUser() {
  try {
    console.log('Setting up test user for duplication prevention test...\n');

    // Create test user
    console.log('1. Creating test user...');
    const testUser = {
      email: 'test-user@example.com',
      password: 'password123',
      firstName: 'Test',
      lastName: 'User',
      subscriptionTier: 'founding_member'
    };

    const createResult = await makeRequest('POST', '/api/auth/register', testUser);
    
    if (createResult.error && !createResult.error.includes('409')) {
      console.log('User creation failed, but continuing with login test...');
    } else {
      console.log('Test user created or already exists');
    }

    // Test login
    console.log('\n2. Testing login...');
    const loginResult = await makeRequest('POST', '/api/auth/login', {
      email: testUser.email,
      password: testUser.password
    });

    if (loginResult.error) {
      console.error('Login test failed:', loginResult.error);
      return false;
    }

    console.log('Login test successful');
    console.log('\nTest user is ready for duplication prevention testing');
    return true;

  } catch (error) {
    console.error('Setup failed:', error.message);
    return false;
  }
}

setupTestUser();