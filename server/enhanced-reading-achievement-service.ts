import { db } from "./db";
import {
  readingMoodEntries,
  readingCompanionMatches,
  enhancedAchievementProgress,
  users,
  readingSessions,
  achievements,
  userAchievements,
  type ReadingMoodEntry,
  type InsertReadingMoodEntry,
} from "../shared/schema";
import { eq, and, desc, gte, lte, count, sum, avg, sql, inArray } from "drizzle-orm";
import { aiService } from "./aiService";

export interface MoodAchievement {
  id: string;
  name: string;
  description: string;
  moodPattern: string;
  requirements: {
    moodType?: string;
    intensityMin?: number;
    frequency?: number;
    timeframe?: string;
  };
  category: 'emotional_engagement' | 'mood_diversity' | 'emotional_consistency';
  pointsValue: number;
}

export interface ReadingCompanionProfile {
  userId: string;
  readingPreferences: {
    genres: string[];
    pacePagesPerDay: number;
    sessionLength: number;
    timeOfDay: string[];
  };
  moodPatterns: {
    dominantMoods: string[];
    emotionalRange: number;
    intensityAverage: number;
  };
  socialPreferences: {
    discussionStyle: string;
    sharingFrequency: string;
    spoilerTolerance: string;
  };
  compatibility?: {
    matchScore: number;
    sharedInterests: string[];
    recommendations: string[];
  };
}

export interface AchievementPrediction {
  achievementId: string;
  achievementName: string;
  currentProgress: number;
  targetValue: number;
  predictedCompletionDate: Date;
  confidenceScore: number;
  motivationalFactors: string[];
  strugglingIndicators: string[];
  recommendations: string[];
}

// Mood-based achievements for reading engagement
const MOOD_ACHIEVEMENTS: MoodAchievement[] = [
  {
    id: 'emotional_journey',
    name: 'Emotional Journey',
    description: 'Experience 5 different emotions while reading',
    moodPattern: 'emotional_range',
    requirements: { frequency: 5, timeframe: 'session' },
    category: 'mood_diversity',
    pointsValue: 25
  },
  {
    id: 'joy_reader',
    name: 'Joy Reader',
    description: 'Read with happiness 7 days in a row',
    moodPattern: 'consistent_joy',
    requirements: { moodType: 'happy', frequency: 7, timeframe: 'streak' },
    category: 'emotional_consistency',
    pointsValue: 50
  },
  {
    id: 'deep_thinker',
    name: 'Deep Thinker',
    description: 'Have 10 contemplative reading moments',
    moodPattern: 'deep_reflection',
    requirements: { moodType: 'contemplative', intensityMin: 7, frequency: 10 },
    category: 'emotional_engagement',
    pointsValue: 40
  },
  {
    id: 'emotional_roller_coaster',
    name: 'Emotional Roller Coaster',
    description: 'Experience intense emotions (8+ intensity) 3 times in one book',
    moodPattern: 'high_intensity',
    requirements: { intensityMin: 8, frequency: 3, timeframe: 'book' },
    category: 'emotional_engagement',
    pointsValue: 60
  },
  {
    id: 'mood_explorer',
    name: 'Mood Explorer',
    description: 'Record 20 different emotional responses to reading',
    moodPattern: 'mood_diversity',
    requirements: { frequency: 20, timeframe: 'lifetime' },
    category: 'mood_diversity',
    pointsValue: 100
  }
];

export class EnhancedReadingAchievementService {
  
  // Track mood during reading session
  async recordReadingMood(
    userId: string,
    sessionId: string,
    moodData: {
      mood: string;
      intensity: number;
      context?: string;
      bookId?: number;
      chapterId?: number;
      pageNumber?: number;
      quote?: string;
    }
  ): Promise<ReadingMoodEntry> {
    const moodPattern = this.determineMoodPattern(moodData.mood, moodData.intensity);
    
    const [moodEntry] = await db
      .insert(readingMoodEntries)
      .values({
        userId,
        sessionId,
        ...moodData,
        moodPattern,
        achievementTriggered: false
      })
      .returning();

    // Check for mood-based achievements
    await this.checkMoodAchievements(userId, moodEntry);
    
    return moodEntry;
  }

  // Determine mood pattern for achievement tracking
  private determineMoodPattern(mood: string, intensity: number): string {
    if (intensity >= 8) return 'high_intensity';
    if (mood === 'happy' || mood === 'joyful') return 'consistent_joy';
    if (mood === 'contemplative' || mood === 'thoughtful') return 'deep_reflection';
    return 'general_engagement';
  }

  // Check if mood triggers any achievements
  private async checkMoodAchievements(userId: string, moodEntry: ReadingMoodEntry): Promise<void> {
    for (const achievement of MOOD_ACHIEVEMENTS) {
      const progress = await this.calculateMoodAchievementProgress(userId, achievement);
      
      if (progress.isComplete && !progress.alreadyEarned) {
        await this.awardMoodAchievement(userId, achievement, moodEntry);
      }
    }
  }

  // Calculate progress toward mood-based achievements
  private async calculateMoodAchievementProgress(userId: string, achievement: MoodAchievement) {
    const { requirements } = achievement;
    let query = db.select().from(readingMoodEntries).where(eq(readingMoodEntries.userId, userId));
    
    // Apply mood type filter
    if (requirements.moodType) {
      query = query.where(eq(readingMoodEntries.mood, requirements.moodType));
    }
    
    // Apply intensity filter
    if (requirements.intensityMin) {
      query = query.where(gte(readingMoodEntries.intensity, requirements.intensityMin));
    }
    
    // Apply timeframe filter
    if (requirements.timeframe === 'session') {
      // Get distinct moods in recent sessions
      const recentMoods = await db
        .selectDistinct({ mood: readingMoodEntries.mood })
        .from(readingMoodEntries)
        .where(and(
          eq(readingMoodEntries.userId, userId),
          gte(readingMoodEntries.date, new Date(Date.now() - 24 * 60 * 60 * 1000))
        ));
      
      return {
        progress: recentMoods.length,
        isComplete: recentMoods.length >= (requirements.frequency || 1),
        alreadyEarned: await this.hasAchievement(userId, achievement.id)
      };
    }
    
    const moodEntries = await query;
    return {
      progress: moodEntries.length,
      isComplete: moodEntries.length >= (requirements.frequency || 1),
      alreadyEarned: await this.hasAchievement(userId, achievement.id)
    };
  }

  // Award mood-based achievement
  private async awardMoodAchievement(
    userId: string, 
    achievement: MoodAchievement, 
    triggerMood: ReadingMoodEntry
  ): Promise<void> {
    // Mark mood entry as achievement trigger
    await db
      .update(readingMoodEntries)
      .set({ achievementTriggered: true })
      .where(eq(readingMoodEntries.id, triggerMood.id));

    // Award the achievement (integrate with existing achievement system)
    // This would connect to the existing achievement service
    console.log(`🏆 Mood Achievement Earned: ${achievement.name} for user ${userId}`);
  }

  // Check if user already has achievement
  private async hasAchievement(userId: string, achievementId: string): Promise<boolean> {
    const existing = await db
      .select()
      .from(userAchievements)
      .where(and(
        eq(userAchievements.userId, userId),
        // Note: This assumes achievement IDs are stored somewhere accessible
      ))
      .limit(1);
    
    return existing.length > 0;
  }

  // AI-powered reading companion matching
  async findReadingCompanions(userId: string): Promise<ReadingCompanionProfile[]> {
    // Get user's reading patterns and mood history
    const userProfile = await this.buildReadingProfile(userId);
    
    // Find potential companions with similar patterns
    const companions = await this.findCompatibleReaders(userProfile);
    
    // Use AI to score compatibility
    for (const companion of companions) {
      companion.compatibility = await this.calculateCompatibilityWithAI(userProfile, companion);
    }
    
    return companions.sort((a, b) => (b.compatibility?.matchScore || 0) - (a.compatibility?.matchScore || 0));
  }

  // Build comprehensive reading profile
  private async buildReadingProfile(userId: string): Promise<ReadingCompanionProfile> {
    // Get reading sessions data
    const recentSessions = await db
      .select()
      .from(readingSessions)
      .where(and(
        eq(readingSessions.userId, userId),
        gte(readingSessions.sessionStart, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      ));

    // Get mood patterns
    const moodEntries = await db
      .select()
      .from(readingMoodEntries)
      .where(and(
        eq(readingMoodEntries.userId, userId),
        gte(readingMoodEntries.date, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      ));

    // Calculate reading preferences
    const avgPagesPerDay = recentSessions.length > 0 
      ? Math.round(recentSessions.reduce((sum: number, s: any) => sum + (s.pagesRead || 0), 0) / recentSessions.length)
      : 10;

    const avgSessionLength = recentSessions.length > 0
      ? Math.round(recentSessions.reduce((sum: number, s: any) => sum + (s.timeSpent || 0), 0) / recentSessions.length / 60)
      : 30;

    // Analyze mood patterns
    const dominantMoods = this.findDominantMoods(moodEntries);
    const emotionalRange = new Set(moodEntries.map((m: any) => m.mood)).size;
    const intensityAverage = moodEntries.length > 0
      ? moodEntries.reduce((sum: number, m: any) => sum + m.intensity, 0) / moodEntries.length
      : 5;

    return {
      userId,
      readingPreferences: {
        genres: [], // Would be populated from user's book history
        pacePagesPerDay: avgPagesPerDay,
        sessionLength: avgSessionLength,
        timeOfDay: this.getPreferredReadingTimes(recentSessions)
      },
      moodPatterns: {
        dominantMoods,
        emotionalRange,
        intensityAverage
      },
      socialPreferences: {
        discussionStyle: 'balanced', // Would be from user preferences
        sharingFrequency: 'moderate',
        spoilerTolerance: 'careful'
      }
    };
  }

  // Find compatible readers based on patterns
  private async findCompatibleReaders(userProfile: ReadingCompanionProfile): Promise<ReadingCompanionProfile[]> {
    // Get other active readers
    const otherUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(sql`${users.id} != ${userProfile.userId}`)
      .limit(50);

    const companions: ReadingCompanionProfile[] = [];
    
    for (const user of otherUsers) {
      try {
        const companionProfile = await this.buildReadingProfile(user.id);
        companions.push(companionProfile);
      } catch (error) {
        // Skip users with insufficient data
        continue;
      }
    }
    
    return companions;
  }

  // AI-powered compatibility calculation
  private async calculateCompatibilityWithAI(
    userProfile: ReadingCompanionProfile, 
    companionProfile: ReadingCompanionProfile
  ): Promise<{ matchScore: number; sharedInterests: string[]; recommendations: string[] }> {
    try {
      const prompt = `Analyze reading companion compatibility:

User A: 
- Reading pace: ${userProfile.readingPreferences.pacePagesPerDay} pages/day
- Session length: ${userProfile.readingPreferences.sessionLength} minutes
- Dominant moods: ${userProfile.moodPatterns.dominantMoods.join(', ')}
- Emotional range: ${userProfile.moodPatterns.emotionalRange} different emotions
- Intensity average: ${userProfile.moodPatterns.intensityAverage}/10

User B:
- Reading pace: ${companionProfile.readingPreferences.pacePagesPerDay} pages/day  
- Session length: ${companionProfile.readingPreferences.sessionLength} minutes
- Dominant moods: ${companionProfile.moodPatterns.dominantMoods.join(', ')}
- Emotional range: ${companionProfile.moodPatterns.emotionalRange} different emotions
- Intensity average: ${companionProfile.moodPatterns.intensityAverage}/10

Provide compatibility analysis as JSON with:
- matchScore (1-100)
- sharedInterests (array of strings)
- recommendations (array of specific suggestions)`;

      const response = await aiService.generateContent(
        { id: 'system', isFoundingAuthor: true } as any, // Fallback user for system calls
        { 
          draftText: prompt,
          expansionType: 'continue_story',
          styleOptions: { tone: 'maintain_original', perspective: 'maintain_original', voice: 'maintain_original' },
          targetLength: 'double'
        }
      );
      return JSON.parse(response.generatedContent);
    } catch (error) {
      // Fallback to rule-based compatibility
      return this.calculateBasicCompatibility(userProfile, companionProfile);
    }
  }

  // Fallback compatibility calculation
  private calculateBasicCompatibility(
    userProfile: ReadingCompanionProfile,
    companionProfile: ReadingCompanionProfile
  ): { matchScore: number; sharedInterests: string[]; recommendations: string[] } {
    let score = 0;
    const sharedInterests: string[] = [];
    
    // Pace compatibility (40% weight)
    const paceDiff = Math.abs(userProfile.readingPreferences.pacePagesPerDay - companionProfile.readingPreferences.pacePagesPerDay);
    const paceScore = Math.max(0, 100 - (paceDiff * 2));
    score += paceScore * 0.4;
    
    // Mood compatibility (30% weight)
    const sharedMoods = userProfile.moodPatterns.dominantMoods.filter(mood =>
      companionProfile.moodPatterns.dominantMoods.includes(mood)
    );
    if (sharedMoods.length > 0) {
      sharedInterests.push(`Shared emotional responses: ${sharedMoods.join(', ')}`);
    }
    const moodScore = (sharedMoods.length / Math.max(userProfile.moodPatterns.dominantMoods.length, 1)) * 100;
    score += moodScore * 0.3;
    
    // Session length compatibility (30% weight)
    const sessionDiff = Math.abs(userProfile.readingPreferences.sessionLength - companionProfile.readingPreferences.sessionLength);
    const sessionScore = Math.max(0, 100 - sessionDiff);
    score += sessionScore * 0.3;
    
    return {
      matchScore: Math.round(score),
      sharedInterests,
      recommendations: [
        `Try reading together for ${Math.min(userProfile.readingPreferences.sessionLength, companionProfile.readingPreferences.sessionLength)} minutes`,
        'Start with a book that matches both your pace preferences'
      ]
    };
  }

  // Helper methods
  private findDominantMoods(moodEntries: ReadingMoodEntry[]): string[] {
    const moodCounts: Record<string, number> = {};
    moodEntries.forEach(entry => {
      if (entry.mood) { // Guard against null/undefined mood values
        moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
      }
    });
    
    return Object.entries(moodCounts)
      .sort(([,a]: [string, number], [,b]: [string, number]) => b - a)
      .slice(0, 3)
      .map(([mood]: [string, number]) => mood);
  }

  private getPreferredReadingTimes(sessions: any[]): string[] {
    // Analyze session start times to determine preferred reading times
    const hours = sessions.map((s: any) => new Date(s.sessionStart).getHours());
    const timeSlots: Record<string, number> = {
      'morning': 0, 'afternoon': 0, 'evening': 0, 'night': 0
    };
    
    hours.forEach(hour => {
      if (hour >= 6 && hour < 12) timeSlots.morning++;
      else if (hour >= 12 && hour < 17) timeSlots.afternoon++;
      else if (hour >= 17 && hour < 22) timeSlots.evening++;
      else timeSlots.night++;
    });
    
    return Object.entries(timeSlots)
      .filter(([, count]: [string, number]) => count > 0)
      .sort(([,a]: [string, number], [,b]: [string, number]) => b - a)
      .map(([time]: [string, number]) => time);
  }

  // Get mood-based achievement recommendations
  async getMoodAchievementRecommendations(userId: string): Promise<{
    available: MoodAchievement[];
    inProgress: Array<{ achievement: MoodAchievement; progress: number; total: number }>;
    completed: MoodAchievement[];
  }> {
    const available: MoodAchievement[] = [];
    const inProgress: Array<{ achievement: MoodAchievement; progress: number; total: number }> = [];
    const completed: MoodAchievement[] = [];
    
    for (const achievement of MOOD_ACHIEVEMENTS) {
      const progress = await this.calculateMoodAchievementProgress(userId, achievement);
      
      if (progress.alreadyEarned) {
        completed.push(achievement);
      } else if (progress.progress > 0) {
        inProgress.push({
          achievement,
          progress: progress.progress,
          total: achievement.requirements.frequency || 1
        });
      } else {
        available.push(achievement);
      }
    }
    
    return { available, inProgress, completed };
  }
}

export const enhancedReadingAchievementService = new EnhancedReadingAchievementService();