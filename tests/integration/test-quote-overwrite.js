import { db } from './server/db.js';
import { photoStories } from './shared/schema.js';
import { eq } from 'drizzle-orm';

async function testQuoteOverwrite() {
  console.log('🧪 Testing quote overwrite detection...');
  
  try {
    // Get existing quote books
    const stories = await db.select().from(photoStories).where(eq(photoStories.userId, '9023199'));
    console.log('📚 Found quote books:', stories.length);
    
    if (stories.length === 0) {
      console.log('❌ No quote books found for testing');
      return;
    }
    
    const targetBook = stories[0];
    console.log('🎯 Testing with book:', {
      id: targetBook.id,
      title: targetBook.title,
      currentQuotes: targetBook.storyData?.quotes?.length || 0
    });
    
    const existingQuotes = targetBook.storyData?.quotes || [];
    console.log('📊 Current state:');
    console.log('   📖 Existing quotes:', existingQuotes.length);
    console.log('   🔍 Quote IDs:', existingQuotes.map(q => q.id));
    
    // Create a new quote to add
    const newQuote = {
      id: Date.now(),
      quoteText: "Testing quote overwrite detection",
      author: "Test System",
      source: "Automated Test",
      contributor: {
        id: "9023199",
        name: "Phil O",
        profileImageUrl: null
      },
      reflection: "This quote tests the overwrite detection system",
      theme: "wisdom",
      tags: [],
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    
    // Simulate the correct behavior - adding to existing quotes
    const correctQuotes = [...existingQuotes, newQuote];
    console.log('✅ Correct behavior would result in:', correctQuotes.length, 'quotes');
    
    // Simulate the incorrect behavior - overwriting with just new quote
    const incorrectQuotes = [newQuote];
    console.log('❌ Incorrect behavior would result in:', incorrectQuotes.length, 'quotes');
    
    // Test the actual update to see which pattern occurs
    const updateData = {
      storyData: {
        ...targetBook.storyData,
        quotes: correctQuotes
      }
    };
    
    console.log('🔄 Performing update with correct data...');
    
    // Make a direct API request to test the server logging
    const response = await fetch(`http://localhost:5000/api/photo-stories/${targetBook.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
      credentials: 'include'
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Update successful');
      console.log('📋 Result quotes count:', result.storyData?.quotes?.length || 0);
    } else {
      console.log('❌ Update failed:', response.status, response.statusText);
      const errorText = await response.text();
      console.log('Error details:', errorText);
    }
    
  } catch (error) {
    console.error('💥 Test failed:', error);
  }
}

testQuoteOverwrite();