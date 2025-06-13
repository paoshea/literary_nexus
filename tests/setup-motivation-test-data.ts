#!/usr/bin/env tsx

/**
 * Setup Writing Motivation Dashboard Test Data
 * 
 * This script creates comprehensive test data for the Writing Motivation Dashboard
 * including writing goals, challenges, motivation content, and user stats.
 * 
 * Usage:
 *   npm run test:motivation-data
 *   or
 *   tsx tests/setup-motivation-test-data.ts
 * 
 * Features:
 * - Creates writing goals for test users
 * - Sets up writing challenges and participation
 * - Adds motivational quotes and tips
 * - Initializes user writing statistics
 * - Creates mood tracking entries
 * - Sets up motivation settings
 */

import { db } from "../server/db";
import {
  writingGoals,
  writingChallenges,
  challengeParticipants,
  motivationContent,
  userWritingStats,
  writingMoodEntries,
  userMotivationSettings,
  userMotivationHistory,
  writingSessionTimers
} from "../shared/schema";

async function setupMotivationTestData() {
  console.log("🎯 Setting up Writing Motivation Dashboard test data...");

  try {
    // Test user ID (platform owner)
    const testUserId = "9023199";

    // 1. Create Writing Goals
    console.log("📝 Creating writing goals...");
    const goals = await db.insert(writingGoals).values([
      {
        userId: testUserId,
        title: "Daily Writing Habit",
        description: "Write at least 500 words every day",
        type: "daily_words",
        targetValue: 500,
        currentProgress: 350,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: true
      },
      {
        userId: testUserId,
        title: "Complete Novel Draft",
        description: "Finish the first draft of my fantasy novel",
        type: "project_completion",
        targetValue: 80000,
        currentProgress: 45000,
        deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
        isActive: true
      },
      {
        userId: testUserId,
        title: "Weekly Writing Sessions",
        description: "Have at least 5 writing sessions per week",
        type: "weekly_sessions",
        targetValue: 5,
        currentProgress: 3,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
        isActive: true
      },
      {
        userId: testUserId,
        title: "30-Day Writing Streak",
        description: "Write something every day for 30 days",
        type: "monthly_streak",
        targetValue: 30,
        currentProgress: 12,
        deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000), // 18 days from now
        isActive: true
      }
    ]).returning();

    console.log(`✅ Created ${goals.length} writing goals`);

    // 2. Create Writing Challenges
    console.log("🏆 Creating writing challenges...");
    const challenges = await db.insert(writingChallenges).values([
      {
        title: "NaNoWriMo Prep Challenge",
        description: "Get ready for National Novel Writing Month by building your writing habit",
        type: "monthly",
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        targetValue: 50000,
        currentParticipants: 15,
        maxParticipants: 100,
        isActive: true,
        category: "novel_writing"
      },
      {
        title: "Daily Micro-Fiction",
        description: "Write a 100-word story every day for a week",
        type: "weekly",
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        targetValue: 7,
        currentParticipants: 32,
        maxParticipants: 50,
        isActive: true,
        category: "short_stories"
      },
      {
        title: "Poetry Marathon",
        description: "Write 30 poems in 30 days",
        type: "monthly",
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        targetValue: 30,
        currentParticipants: 8,
        maxParticipants: 25,
        isActive: true,
        category: "poetry"
      }
    ]).returning();

    console.log(`✅ Created ${challenges.length} writing challenges`);

    // 3. Join user to challenges
    console.log("🤝 Adding challenge participation...");
    const participations = await db.insert(challengeParticipants).values([
      {
        challengeId: challenges[0].id,
        userId: testUserId,
        progress: 15000,
        status: "active"
      },
      {
        challengeId: challenges[1].id,
        userId: testUserId,
        progress: 3,
        status: "active"
      }
    ]).returning();

    console.log(`✅ Added ${participations.length} challenge participations`);

    // 4. Create Motivational Content
    console.log("💡 Creating motivational content...");
    const motivationalQuotes = await db.insert(motivationContent).values([
      {
        content: "The secret to getting ahead is getting started.",
        author: "Mark Twain",
        type: "quote",
        category: "inspiration",
        isActive: true,
        usageCount: 0
      },
      {
        content: "You can't use up creativity. The more you use, the more you have.",
        author: "Maya Angelou",
        type: "quote",
        category: "creativity",
        isActive: true,
        usageCount: 0
      },
      {
        content: "Start writing before you're ready. The perfect moment doesn't exist.",
        author: "Writing Coach",
        type: "tip",
        category: "productivity",
        isActive: true,
        usageCount: 0
      },
      {
        content: "Every expert was once a beginner. Every pro was once an amateur.",
        author: "Robin Sharma",
        type: "quote",
        category: "motivation",
        isActive: true,
        usageCount: 0
      },
      {
        content: "Set a timer for 15 minutes and write without stopping. Don't worry about quality.",
        author: "Writing Mentor",
        type: "tip",
        category: "technique",
        isActive: true,
        usageCount: 0
      }
    ]).returning();

    console.log(`✅ Created ${motivationalQuotes.length} motivational content items`);

    // 5. Initialize User Writing Stats
    console.log("📊 Setting up user writing statistics...");
    const userStats = await db.insert(userWritingStats).values({
      userId: testUserId,
      totalWordsWritten: 45000,
      totalWritingTime: 3600, // 60 hours in minutes
      totalSessions: 28,
      currentStreak: 12,
      longestStreak: 15,
      level: 3,
      experiencePoints: 2450,
      achievementsUnlocked: ["first_1000_words", "week_streak", "early_bird"],
      favoriteWritingTime: "morning",
      averageSessionLength: 45,
      wordsPerMinute: 35
    }).returning();

    console.log(`✅ Created user writing statistics`);

    // 6. Create Writing Sessions
    console.log("⏱️ Creating writing session history...");
    const sessions = [];
    for (let i = 0; i < 7; i++) {
      const sessionDate = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      sessions.push({
        userId: testUserId,
        duration: Math.floor(Math.random() * 60) + 30, // 30-90 minutes
        wordsWritten: Math.floor(Math.random() * 500) + 200, // 200-700 words
        createdAt: sessionDate,
        notes: `Writing session ${i + 1} - productive day`
      });
    }

    const writingSessions = await db.insert(writingSessionTimers).values(sessions).returning();
    console.log(`✅ Created ${writingSessions.length} writing sessions`);

    // 7. Create Mood Entries
    console.log("😊 Creating mood tracking entries...");
    const moodEntries = [];
    const moods = ["excited", "focused", "creative", "motivated", "peaceful", "energetic", "inspired"];
    
    for (let i = 0; i < 14; i++) {
      const moodDate = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      moodEntries.push({
        userId: testUserId,
        mood: moods[Math.floor(Math.random() * moods.length)],
        energy: Math.floor(Math.random() * 5) + 1, // 1-5
        motivation: Math.floor(Math.random() * 5) + 1, // 1-5
        notes: i === 0 ? "Feeling great about today's writing session!" : undefined,
        date: moodDate
      });
    }

    const moodTrackingEntries = await db.insert(writingMoodEntries).values(moodEntries).returning();
    console.log(`✅ Created ${moodTrackingEntries.length} mood tracking entries`);

    // 8. Set up Motivation Settings
    console.log("⚙️ Creating motivation settings...");
    const settings = await db.insert(userMotivationSettings).values({
      userId: testUserId,
      dailyReminders: true,
      reminderTime: "09:00",
      motivationalQuotes: true,
      goalNotifications: true,
      streakReminders: true,
      weeklyReports: true,
      preferredMotivationType: "quotes",
      challengeNotifications: true
    }).returning();

    console.log(`✅ Created motivation settings`);

    // 9. Create Motivation History
    console.log("📚 Creating motivation content history...");
    const motivationHistory = await db.insert(userMotivationHistory).values([
      {
        userId: testUserId,
        motivationContentId: motivationalQuotes[0].id
      },
      {
        userId: testUserId,
        motivationContentId: motivationalQuotes[1].id
      },
      {
        userId: testUserId,
        motivationContentId: motivationalQuotes[2].id
      }
    ]).returning();

    console.log(`✅ Created ${motivationHistory.length} motivation history entries`);

    console.log("\n🎉 Writing Motivation Dashboard test data setup complete!");
    console.log("\n📋 Summary:");
    console.log(`   • ${goals.length} writing goals created`);
    console.log(`   • ${challenges.length} writing challenges created`);
    console.log(`   • ${participations.length} challenge participations added`);
    console.log(`   • ${motivationalQuotes.length} motivational content items created`);
    console.log(`   • ${writingSessions.length} writing sessions created`);
    console.log(`   • ${moodTrackingEntries.length} mood tracking entries created`);
    console.log(`   • User writing statistics initialized`);
    console.log(`   • Motivation settings configured`);
    console.log(`   • ${motivationHistory.length} motivation history entries created`);
    
    console.log("\n🔗 Access the Writing Motivation Dashboard:");
    console.log("   Visit: /writing-motivation");

  } catch (error) {
    console.error("❌ Error setting up motivation test data:", error);
    process.exit(1);
  }
}

// Run the setup if this file is executed directly
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  setupMotivationTestData()
    .then(() => {
      console.log("\n✅ Test data setup completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Failed to setup test data:", error);
      process.exit(1);
    });
}

export { setupMotivationTestData };