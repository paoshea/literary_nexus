/**
 * Test script to verify Aidan's access to Quick Quote AI feature
 */

import https from 'https';
import { db } from './server/db.js';
import { users } from './shared/schema.js';
import { eq } from 'drizzle-orm';

async function testAidanQuoteAI() {
  console.log('🧪 Testing Aidan\'s Quick Quote AI Access');
  console.log('==========================================');
  
  try {
    // Verify Aidan's founding member status
    const [aidan] = await db
      .select()
      .from(users)
      .where(eq(users.email, 'aidanoshea0@gmail.com'))
      .limit(1);
    
    if (!aidan) {
      console.log('❌ Aidan not found in database');
      return;
    }
    
    console.log('✅ Found Aidan in database:');
    console.log(`   Email: ${aidan.email}`);
    console.log(`   Name: ${aidan.firstName} ${aidan.lastName}`);
    console.log(`   Founding Author: ${aidan.isFoundingAuthor ? 'YES' : 'NO'}`);
    console.log(`   Founding Reader: ${aidan.isFoundingReader ? 'YES' : 'NO'}`);
    console.log(`   Lifetime Membership: ${aidan.lifetimeMembership ? 'YES' : 'NO'}`);
    console.log(`   Founding Member #: ${aidan.foundingMemberNumber}`);
    console.log(`   AI Usage Enabled: ${aidan.aiUsageEnabled ? 'YES' : 'NO'}`);
    console.log('');
    
    // Check if Aidan qualifies for Quick Quote AI
    const isFoundingMember = aidan.isFoundingAuthor || aidan.isFoundingReader || aidan.lifetimeMembership;
    
    if (!isFoundingMember) {
      console.log('❌ Aidan does not qualify for Quick Quote AI feature');
      return;
    }
    
    console.log('✅ Aidan qualifies for Quick Quote AI feature');
    console.log('');
    
    // Test the AI service directly
    const { aiService } = await import('./server/aiService.js');
    
    console.log('🤖 Testing AI Reflection Generation...');
    
    const testQuote = {
      quoteText: "The best time to plant a tree was 20 years ago. The second best time is now.",
      author: "Chinese Proverb",
      theme: "opportunity",
      source: "Ancient Wisdom"
    };
    
    console.log(`Quote: "${testQuote.quoteText}"`);
    console.log(`Author: ${testQuote.author}`);
    console.log(`Theme: ${testQuote.theme}`);
    console.log('');
    
    try {
      const reflection = await aiService.generateQuoteReflection(aidan, testQuote);
      
      console.log('✅ AI Reflection Generated Successfully:');
      console.log('---------------------------------------');
      console.log(`"${reflection}"`);
      console.log('');
      console.log('🎉 SUCCESS: Aidan can use Quick Quote AI feature!');
      
    } catch (aiError) {
      console.log('❌ AI Reflection Generation Failed:', aiError.message);
      console.log('');
      
      if (aiError.message.includes('API key')) {
        console.log('💡 Issue: OpenAI API key not properly configured');
        console.log('   Solution: Platform admin needs to set OPENAI_API_KEY environment variable');
      } else {
        console.log('💡 Issue: Other AI service error');
        console.log('   Details:', aiError.message);
      }
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testAidanQuoteAI().then(() => {
  console.log('\n📋 Test Complete');
  process.exit(0);
}).catch(error => {
  console.error('Test error:', error);
  process.exit(1);
});