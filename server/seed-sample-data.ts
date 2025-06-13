import { db } from "./db";
import { writingMoodEntries, userStatistics, userStreaks, writingGoals } from "@shared/schema";

export async function seedSampleWritingData(userId: string) {
  console.log("Seeding sample writing data for user:", userId);

  // Create user statistics
  await db.insert(userStatistics).values({
    userId,
    totalPoints: 850,
    writingPoints: 450,
    readingPoints: 200,
    socialPoints: 100,
    collaborationPoints: 50,
    streakPoints: 50,
    currentLevel: 3,
    pointsToNextLevel: 150
  }).onConflictDoUpdate({
    target: userStatistics.userId,
    set: {
      totalPoints: 850,
      writingPoints: 450,
      readingPoints: 200,
      socialPoints: 100,
      collaborationPoints: 50,
      streakPoints: 50,
      currentLevel: 3,
      pointsToNextLevel: 150
    }
  });

  // Create user streaks
  await db.insert(userStreaks).values({
    userId,
    writingStreak: 7,
    readingStreak: 5,
    loginStreak: 12,
    lastWritingDate: new Date(),
    lastReadingDate: new Date(),
    lastLoginDate: new Date(),
    longestWritingStreak: 14,
    longestReadingStreak: 9,
    longestLoginStreak: 25
  }).onConflictDoUpdate({
    target: userStreaks.userId,
    set: {
      writingStreak: 7,
      readingStreak: 5,
      loginStreak: 12,
      lastWritingDate: new Date(),
      lastReadingDate: new Date(),
      lastLoginDate: new Date(),
      longestWritingStreak: 14,
      longestReadingStreak: 9,
      longestLoginStreak: 25
    }
  });

  // Create writing mood entries for the past 14 days
  const moodEntries = [];
  for (let i = 0; i < 14; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    moodEntries.push({
      userId,
      date,
      mood: Math.floor(Math.random() * 5) + 1, // 1-5
      energy: Math.floor(Math.random() * 5) + 1, // 1-5
      motivation: Math.floor(Math.random() * 5) + 1, // 1-5
      notes: i === 0 ? "Great writing session today!" : 
             i === 3 ? "Struggled with plot development" :
             i === 7 ? "Found my rhythm again" : ""
    });
  }

  // Delete existing entries first
  await db.delete(writingMoodEntries).where(eq(writingMoodEntries.userId, userId));
  
  // Insert new entries
  await db.insert(writingMoodEntries).values(moodEntries);

  // Create sample writing goals
  const goals = [
    {
      userId,
      title: "Daily Writing Target",
      description: "Write 500 words every day",
      type: "daily_words" as const,
      targetValue: 500,
      currentValue: 350,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      priority: "high" as const,
      status: "active" as const
    },
    {
      userId,
      title: "Weekly Writing Sessions",
      description: "Complete 5 writing sessions per week",
      type: "sessions" as const,
      targetValue: 5,
      currentValue: 3,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      priority: "medium" as const,
      status: "active" as const
    },
    {
      userId,
      title: "Monthly Word Count",
      description: "Write 15,000 words this month",
      type: "monthly_words" as const,
      targetValue: 15000,
      currentValue: 8500,
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
      priority: "high" as const,
      status: "active" as const
    }
  ];

  // Delete existing goals first
  await db.delete(writingGoals).where(eq(writingGoals.userId, userId));
  
  // Insert new goals
  await db.insert(writingGoals).values(goals);

  console.log("Sample writing data seeded successfully");
  return true;
}