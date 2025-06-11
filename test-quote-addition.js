const { db } = require('./server/db.ts');
const { photoStories } = require('./shared/schema.ts');

async function testQuoteAddition() {
  try {
    console.log('🧪 Testing quote addition functionality...');
    
    // First, get existing quote books
    const stories = await db.select().from(photoStories).where(eq(photoStories.userId, '9023199'));
    console.log('📚 Found quote books:', stories.length);
    
    if (stories.length === 0) {
      console.log('❌ No quote books found for user');
      return;
    }
    
    const targetBook = stories[0];
    console.log('🎯 Target book:', {
      id: targetBook.id,
      title: targetBook.title,
      template: targetBook.template
    });
    
    // Simulate the quote addition data structure
    const newQuote = {
      id: Date.now(),
      quoteText: "Money not handled well is the source of a multitude of problems",
      author: "Philip",
      source: "Life",
      reflection: "from personal experience",
      theme: "Wisdom",
      tags: [],
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString(),
      contributor: {
        id: "9023199",
        name: "Phil O",
        profileImageUrl: null
      }
    };
    
    // Get current storyData
    const currentStoryData = targetBook.storyData || {};
    const currentQuotes = currentStoryData.quotes || [];
    
    console.log('📝 Current quotes count:', currentQuotes.length);
    
    // Add new quote
    const updatedQuotes = [...currentQuotes, newQuote];
    const updatedStoryData = {
      ...currentStoryData,
      quotes: updatedQuotes
    };
    
    // Test the update
    console.log('🔄 Testing database update...');
    const [updatedStory] = await db
      .update(photoStories)
      .set({
        storyData: updatedStoryData,
        updatedAt: new Date()
      })
      .where(eq(photoStories.id, targetBook.id))
      .returning();
    
    console.log('✅ Quote addition test successful');
    console.log('📊 New quotes count:', (updatedStory.storyData?.quotes || []).length);
    
  } catch (error) {
    console.error('💥 Quote addition test failed:', error);
    console.error('Error details:', error.message);
    console.error('Error stack:', error.stack);
  }
}

testQuoteAddition();