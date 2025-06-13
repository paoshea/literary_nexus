import { db } from "./db";
import { 
  userWritingStats,
  userPoints,
  userStreaks,
  writingGoals,
  writingChallenges,
  achievements,
  userAchievements,
  weeklyChallenges,
  activityLogs,
  writingMoodEntries
} from "@shared/schema";

export async function seedMotivationData(userId: string) {
  console.log(`Seeding motivation data for user ${userId}`);
  
  try {
    // Initialize user writing stats
    await db.insert(userWritingStats).values({
      userId,
      totalWordsWritten: 45620,
      totalWritingTime: 2847,
      totalSessions: 54,
      avgWordsPerSession: 847,
      currentStreak: 12,
      longestStreak: 28,
      lastWritingDate: new Date(),
      achievementsUnlocked: [1, 2, 3, 4, 5],
      level: 7
    }).onConflictDoNothing();

    // Initialize user points
    await db.insert(userPoints).values({
      userId,
      totalPoints: 7500,
      level: 7,
      pointsThisWeek: 380,
      pointsThisMonth: 1650
    }).onConflictDoNothing();

    // Initialize user streaks
    await db.insert(userStreaks).values({
      userId,
      currentWritingStreak: 12,
      longestWritingStreak: 28,
      currentReadingStreak: 8,
      longestReadingStreak: 21,
      lastWritingDate: new Date(),
      lastReadingDate: new Date()
    }).onConflictDoNothing();

    // Insert writing goals
    const goals = [
      {
        userId,
        title: "Daily 1000 Words",
        description: "Write at least 1000 words every day",
        type: "daily_words",
        targetValue: 1000,
        currentProgress: 780,
        targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: "active"
      },
      {
        userId,
        title: "Complete Novel Draft",
        description: "Finish the first draft of my novel",
        type: "total_words",
        targetValue: 80000,
        currentProgress: 27200,
        targetDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
        status: "active"
      },
      {
        userId,
        title: "Write 5 Days per Week",
        description: "Maintain consistent writing schedule",
        type: "frequency",
        targetValue: 5,
        currentProgress: 5,
        targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: "active"
      },
      {
        userId,
        title: "Monthly Chapter Goal",
        description: "Complete 6 chapters this month",
        type: "chapters",
        targetValue: 6,
        currentProgress: 4,
        targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        status: "active"
      }
    ];

    for (const goal of goals) {
      await db.insert(writingGoals).values(goal).onConflictDoNothing();
    }

    // Insert achievements
    const achievementData = [
      {
        title: "First Steps",
        description: "Write your first 1,000 words",
        category: "writing",
        targetValue: 1000,
        badgeIcon: "✏️",
        badgeColor: "#10B981",
        rarity: "common",
        rewardPoints: 50,
        isActive: true
      },
      {
        title: "Word Warrior",
        description: "Write 10,000 words total",
        category: "writing",
        targetValue: 10000,
        badgeIcon: "⚔️",
        badgeColor: "#3B82F6",
        rarity: "rare",
        rewardPoints: 200,
        isActive: true
      },
      {
        title: "Streak Master",
        description: "Maintain a 7-day writing streak",
        category: "consistency",
        targetValue: 7,
        badgeIcon: "🔥",
        badgeColor: "#F59E0B",
        rarity: "epic",
        rewardPoints: 150,
        isActive: true
      },
      {
        title: "Goal Crusher",
        description: "Complete your first writing goal",
        category: "goals",
        targetValue: 1,
        badgeIcon: "🎯",
        badgeColor: "#8B5CF6",
        rarity: "rare",
        rewardPoints: 100,
        isActive: true
      },
      {
        title: "Marathon Writer",
        description: "Write for 3 hours in a single session",
        category: "endurance",
        targetValue: 180,
        badgeIcon: "🏃",
        badgeColor: "#EF4444",
        rarity: "legendary",
        rewardPoints: 300,
        isActive: true
      }
    ];

    for (const achievement of achievementData) {
      await db.insert(achievements).values(achievement).onConflictDoNothing();
    }

    // Link user achievements
    const userAchievementData = [
      {
        userId,
        achievementId: 1,
        progress: 100,
        isCompleted: true,
        completedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
      },
      {
        userId,
        achievementId: 2,
        progress: 85,
        isCompleted: false
      },
      {
        userId,
        achievementId: 3,
        progress: 100,
        isCompleted: true,
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      },
      {
        userId,
        achievementId: 4,
        progress: 75,
        isCompleted: false
      },
      {
        userId,
        achievementId: 5,
        progress: 60,
        isCompleted: false
      }
    ];

    for (const userAchievement of userAchievementData) {
      await db.insert(userAchievements).values(userAchievement).onConflictDoNothing();
    }

    // Insert writing activity logs (30 days)
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const dayOfWeek = date.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const baseWords = isWeekend ? 600 + Math.random() * 400 : 800 + Math.random() * 600;
      const variance = Math.random() * 0.4 + 0.8;
      const words = Math.round(baseWords * variance);
      const minutes = Math.round(words / 12 + Math.random() * 20);

      if (Math.random() > 0.2) { // 80% chance of writing each day
        await db.insert(activityLogs).values({
          userId,
          activityType: "writing",
          entityType: "session",
          entityId: `session-${i}`,
          value: words,
          createdAt: date
        }).onConflictDoNothing();

        await db.insert(activityLogs).values({
          userId,
          activityType: "writing_time",
          entityType: "session",
          entityId: `session-${i}`,
          value: minutes,
          createdAt: date
        }).onConflictDoNothing();
      }
    }

    // Insert mood entries (14 days)
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const baseEnergy = 3 + Math.random() * 1.5;
      const baseMood = 3 + Math.random() * 1.8;
      const words = 600 + Math.random() * 800;
      const minutes = Math.round(words / 12 + Math.random() * 30);

      if (Math.random() > 0.3) { // 70% chance of mood entry each day
        await db.insert(writingMoodEntries).values({
          userId,
          sessionDate: date,
          moodRating: Math.round(baseMood * 10) / 10,
          energyLevel: Math.round(baseEnergy * 10) / 10,
          wordsWritten: Math.round(words),
          timeSpent: minutes,
          projectName: i % 3 === 0 ? "Novel Chapter 12" : i % 3 === 1 ? "Short Story Collection" : "Blog Post Series",
          notes: `Writing session ${i + 1} - feeling productive`
        }).onConflictDoNothing();
      }
    }

    // Insert weekly challenges
    const challenges = [
      {
        title: "Daily Writing Challenge",
        description: "Write every day this week",
        targetValue: 7,
        rewardPoints: 200,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        isActive: true
      },
      {
        title: "Word Count Warrior",
        description: "Write 5,000 words this week",
        targetValue: 5000,
        rewardPoints: 300,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        isActive: true
      }
    ];

    for (const challenge of challenges) {
      await db.insert(weeklyChallenges).values(challenge).onConflictDoNothing();
    }

    // Insert writing challenges
    const writingChallengeData = [
      {
        title: "30-Day Novel Challenge",
        description: "Write 50,000 words in 30 days",
        challengeType: "word_count",
        targetValue: 50000,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        rewardPoints: 1000,
        isActive: true
      },
      {
        title: "Consistency Master",
        description: "Write every day for 21 days",
        challengeType: "streak",
        targetValue: 21,
        startDate: new Date(),
        endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
        rewardPoints: 500,
        isActive: true
      }
    ];

    for (const challenge of writingChallengeData) {
      await db.insert(writingChallenges).values(challenge).onConflictDoNothing();
    }

    console.log(`Successfully seeded motivation data for user ${userId}`);
    return true;
  } catch (error) {
    console.error('Error seeding motivation data:', error);
    throw error;
  }
}