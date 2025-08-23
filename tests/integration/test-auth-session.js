import { storage } from '../../server/storage.ts';

async function createTestAuthSession() {
  try {
    // Ensure test user exists
    const testUser = await storage.upsertUser({
      id: 'test-user-1',
      email: 'test-user@example.com',
      firstName: 'Test',
      lastName: 'User',
      profileImageUrl: null
    });
    
    console.log('Test user created/updated:', testUser.id);
    
    // Check if user has photo stories
    const stories = await storage.getUserPhotoStories('test-user-1');
    console.log('User has', stories.length, 'photo stories');
    
    if (stories.length > 0) {
      console.log('Sample story for testing delete:', {
        id: stories[0].id,
        title: stories[0].title,
        template: stories[0].template
      });
    }
    
    console.log('Authentication test setup complete');
  } catch (error) {
    console.error('Error setting up test auth session:', error);
  }
}

createTestAuthSession();