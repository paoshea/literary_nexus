/**
 * Setup Emoji Reaction Test Data
 * Creates sample emoji reactions for analytics demonstration
 */

import { db } from "./server/db";
import { emojiReactions, users, books, chapters } from "./shared/schema";

async function setupEmojiTestData() {
  try {
    console.log('🎭 Setting up emoji reaction test data...');

    // Get existing users, books, and chapters
    const existingUsers = await db.select().from(users).limit(10);
    const existingBooks = await db.select().from(books).limit(5);
    const existingChapters = await db.select().from(chapters).limit(20);

    if (existingUsers.length === 0 || existingBooks.length === 0 || existingChapters.length === 0) {
      console.log('⚠️ No existing users, books, or chapters found. Please create some content first.');
      return;
    }

    console.log(`📊 Found ${existingUsers.length} users, ${existingBooks.length} books, ${existingChapters.length} chapters`);

    // Define emoji types and their meanings
    const emojiTypes = [
      { emoji: '❤️', label: 'love', weight: 0.25 },
      { emoji: '😍', label: 'amazing', weight: 0.20 },
      { emoji: '😢', label: 'sad', weight: 0.15 },
      { emoji: '😂', label: 'funny', weight: 0.15 },
      { emoji: '😮', label: 'surprised', weight: 0.10 },
      { emoji: '🤔', label: 'thoughtful', weight: 0.08 },
      { emoji: '🔥', label: 'fire', weight: 0.05 },
      { emoji: '👏', label: 'applause', weight: 0.02 }
    ];

    // Generate realistic reaction data
    const reactions = [];
    const totalReactions = 500; // Create 500 sample reactions

    for (let i = 0; i < totalReactions; i++) {
      // Select random user, chapter, and book
      const randomUser = existingUsers[Math.floor(Math.random() * existingUsers.length)];
      const randomChapter = existingChapters[Math.floor(Math.random() * existingChapters.length)];
      const randomBook = existingBooks[Math.floor(Math.random() * existingBooks.length)];

      // Select emoji based on weighted distribution
      let selectedEmoji = emojiTypes[0];
      const rand = Math.random();
      let cumulative = 0;
      
      for (const emojiType of emojiTypes) {
        cumulative += emojiType.weight;
        if (rand <= cumulative) {
          selectedEmoji = emojiType;
          break;
        }
      }

      // Generate random intensity (1-5)
      const intensity = Math.floor(Math.random() * 5) + 1;

      // Generate random timestamp within last 60 days
      const now = new Date();
      const sixtyDaysAgo = new Date(now.getTime() - (60 * 24 * 60 * 60 * 1000));
      const randomTime = new Date(sixtyDaysAgo.getTime() + Math.random() * (now.getTime() - sixtyDaysAgo.getTime()));

      reactions.push({
        userId: randomUser.id,
        bookId: randomBook.id,
        chapterId: randomChapter.id,
        emoji: selectedEmoji.emoji,
        emojiLabel: selectedEmoji.label,
        intensity,
        context: Math.random() > 0.7 ? 'This really resonated with me!' : null,
        createdAt: randomTime,
        updatedAt: randomTime,
      });
    }

    // Insert reactions in batches to avoid overwhelming the database
    const batchSize = 50;
    let insertedCount = 0;

    for (let i = 0; i < reactions.length; i += batchSize) {
      const batch = reactions.slice(i, i + batchSize);
      
      try {
        await db.insert(emojiReactions).values(batch).onConflictDoNothing();
        insertedCount += batch.length;
        console.log(`✅ Inserted batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(reactions.length/batchSize)} (${insertedCount}/${reactions.length})`);
      } catch (error) {
        console.log(`⚠️ Skipped batch due to conflicts: ${error}`);
      }
    }

    console.log('🎉 Emoji reaction test data setup complete!');
    console.log(`📈 Created ${insertedCount} emoji reactions across ${existingChapters.length} chapters`);
    
    // Show distribution summary
    const distribution = {};
    reactions.forEach(r => {
      distribution[r.emoji] = (distribution[r.emoji] || 0) + 1;
    });
    
    console.log('📊 Emoji distribution:');
    Object.entries(distribution).forEach(([emoji, count]) => {
      console.log(`  ${emoji} ${count} reactions`);
    });

  } catch (error) {
    console.error('❌ Error setting up emoji test data:', error);
  } finally {
    process.exit(0);
  }
}

// Run the setup
setupEmojiTestData();