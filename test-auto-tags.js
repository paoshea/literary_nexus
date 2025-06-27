// Test automatic tag creation system
const fetch = require('node-fetch');

async function testAutoTagCreation() {
  console.log('🧪 Testing automatic tag creation system...');
  
  try {
    // Test data with custom Source and Theme
    const testQuote = {
      storyData: {
        quotes: [
          {
            id: Date.now(),
            quoteText: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
            author: "Winston Churchill",
            source: "Phil O'Shea's Personal Journal", // Custom source - should create tag
            theme: "perseverance", // Should create theme tag
            reflection: "This quote reminds me to keep pushing forward despite setbacks.",
            contributor: {
              id: "9023199",
              name: "Phil O'Shea"
            },
            createdAt: new Date().toISOString()
          }
        ]
      }
    };

    // Submit quote to Family Book to trigger auto-tag creation
    const response = await fetch('http://localhost:5000/api/photo-stories/12', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': 'connect.sid=s%3AeWRjwQp_kLhPUKE6xN6LhR6FYVwvOoEy.%2F%2BiRZVNpfrNF2l%2BgEiWM1xT%2Bzi3BQ6yXP6aZ5kc'
      },
      body: JSON.stringify(testQuote)
    });

    if (response.ok) {
      console.log('✅ Quote added successfully - auto-tag creation should be triggered');
      
      // Wait for tag processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Check if tags were created
      const tagResponse = await fetch('http://localhost:5000/api/tags/search?q=phil', {
        headers: {
          'Cookie': 'connect.sid=s%3AeWRjwQp_kLhPUKE6xN6LhR6FYVwvOoEy.%2F%2BiRZVNpfrNF2l%2BgEiWM1xT%2Bzi3BQ6yXP6aZ5kc'
        }
      });
      
      if (tagResponse.ok) {
        const tags = await tagResponse.json();
        console.log('🏷️ Found tags matching "phil":', tags.length);
        tags.forEach(tag => {
          console.log(`  - ${tag.name} (${tag.category}) - ${tag.color}`);
        });
      }
      
      // Check for perseverance theme tag
      const themeResponse = await fetch('http://localhost:5000/api/tags/search?q=perseverance', {
        headers: {
          'Cookie': 'connect.sid=s%3AeWRjwQp_kLhPUKE6xN6LhR6FYVwvOoEy.%2F%2BiRZVNpfrNF2l%2BgEiWM1xT%2Bzi3BQ6yXP6aZ5kc'
        }
      });
      
      if (themeResponse.ok) {
        const themeTags = await themeResponse.json();
        console.log('🎯 Found perseverance theme tags:', themeTags.length);
        themeTags.forEach(tag => {
          console.log(`  - ${tag.name} (${tag.category}) - ${tag.color}`);
        });
      }
      
    } else {
      console.log('❌ Failed to add quote:', response.status, await response.text());
    }
    
  } catch (error) {
    console.error('💥 Test failed:', error);
  }
}

testAutoTagCreation();