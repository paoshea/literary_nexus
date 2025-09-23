import { db } from "./db";
import {
  enhancedAchievementProgress,
  userAchievements,
  achievements,
  readingSessions as readingSessionsTable,
  writingSessions as writingSessionsTable,
  readingMoodEntries,
  userReadingStats,
  writingGoals,
  users,
} from "../shared/schema";
import { eq, and, desc, gte, lte, count, sum, avg, sql } from "drizzle-orm";
import { aiService } from "./aiService";

export interface AchievementPrediction {
  achievementId: string;
  achievementName: string;
  achievementDescription: string;
  currentProgress: number;
  targetValue: number;
  progressPercentage: number;
  predictedCompletionDate: Date;
  confidenceScore: number; // 1-100
  timeToCompletion: {
    days: number;
    weeks: number;
    confidence: string;
  };
  motivationalFactors: string[];
  strugglingIndicators: string[];
  recommendations: {
    immediate: string[];
    weekly: string[];
    longTerm: string[];
  };
  patternAnalysis: {
    consistencyScore: number;
    trendDirection: 'improving' | 'stable' | 'declining';
    peakPerformanceDays: string[];
    strugglingDays: string[];
  };
}

export interface UserBehaviorPattern {
  userId: string;
  readingPatterns: {
    averageSessionLength: number;
    preferredTimes: string[];
    consistencyScore: number;
    moodTrends: Record<string, number>;
    genrePreferences: string[];
  };
  writingPatterns: {
    averageWordsPerSession: number;
    productivityTimes: string[];
    streakTendency: number;
    goalAchievementRate: number;
    creativityIndicators: number;
  };
  socialEngagement: {
    sharingFrequency: number;
    responseToEncouragement: number;
    collaborationTendency: number;
  };
  motivationalProfile: {
    primaryDrivers: string[];
    responseToRewards: number;
    challengeAcceptanceRate: number;
    perfectionism: number;
  };
}

export interface GoalLikelihoodPrediction {
  goalId: string;
  goalType: 'reading' | 'writing' | 'social';
  goalDescription: string;
  targetDate: Date;
  currentProgress: number;
  likelihoodPercentage: number;
  riskFactors: Array<{
    factor: string;
    impact: 'high' | 'medium' | 'low';
    recommendation: string;
  }>;
  successFactors: Array<{
    factor: string;
    strength: 'high' | 'medium' | 'low';
    leverage: string;
  }>;
  adjustmentSuggestions?: {
    revisedTarget: number;
    reasonableTimeline: Date;
    alternativeApproach: string;
  };
}

export class PredictiveAchievementAnalytics {

  // Main prediction method for all user achievements
  async generateAchievementPredictions(userId: string): Promise<AchievementPrediction[]> {
    // Get user's current achievement progress
    const progressData = await this.getUserAchievementProgress(userId);
    const behaviorPattern = await this.buildUserBehaviorPattern(userId);
    
    const predictions: AchievementPrediction[] = [];
    
    for (const progress of progressData) {
      const prediction = await this.predictSingleAchievement(
        userId,
        progress,
        behaviorPattern
      );
      predictions.push(prediction);
    }
    
    return predictions.sort((a, b) => b.confidenceScore - a.confidenceScore);
  }

  // Predict likelihood of goal achievement
  async predictGoalLikelihood(
    userId: string, 
    goalId: string, 
    goalType: 'reading' | 'writing' | 'social'
  ): Promise<GoalLikelihoodPrediction> {
    const behaviorPattern = await this.buildUserBehaviorPattern(userId);
    const goalDetails = await this.getGoalDetails(goalId, goalType);
    const historicalData = await this.getHistoricalGoalPerformance(userId, goalType);
    
    try {
      const prediction = await this.generateAIGoalPrediction(
        userId,
        goalDetails,
        behaviorPattern,
        historicalData
      );
      
      return prediction;
    } catch (error) {
      // Fallback to rule-based prediction
      return this.generateRuleBasedGoalPrediction(goalDetails, behaviorPattern, historicalData);
    }
  }

  // Build comprehensive user behavior pattern
  private async buildUserBehaviorPattern(userId: string): Promise<UserBehaviorPattern> {
    // Get reading data
    const readingSessionRows = await db
      .select()
      .from(readingSessionsTable)
      .where(and(
        eq(readingSessionsTable.userId, userId),
        gte(readingSessionsTable.sessionStart, new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)) // 60 days
      ));

    // Get writing data
    const writingSessionRows = await db
      .select()
      .from(writingSessionsTable)
      .where(and(
        eq(writingSessionsTable.userId, userId),
        gte(writingSessionsTable.startTime, new Date(Date.now() - 60 * 24 * 60 * 60 * 1000))
      ));

    // Get mood data
    const moodEntries = await db
      .select()
      .from(readingMoodEntries)
      .where(and(
        eq(readingMoodEntries.userId, userId),
        gte(readingMoodEntries.date, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      ));

    // Analyze reading patterns
    const readingPatterns = {
      averageSessionLength: this.calculateAverageSessionLength(readingSessionRows),
      preferredTimes: this.analyzePreferredTimes(readingSessionRows.map((s: any) => s.sessionStart)),
      consistencyScore: this.calculateConsistencyScore(readingSessionRows.map((s: any) => s.sessionStart)),
      moodTrends: this.analyzeMoodTrends(moodEntries),
      genrePreferences: [] // Would analyze from user's book history
    };

    // Analyze writing patterns
    const writingPatterns = {
      averageWordsPerSession: this.calculateAverageWords(writingSessionRows),
      productivityTimes: this.analyzePreferredTimes(writingSessionRows.map((s: any) => s.startTime)),
      streakTendency: this.calculateStreakTendency(writingSessionRows.map((s: any) => s.startTime)),
      goalAchievementRate: await this.calculateGoalAchievementRate(userId),
      creativityIndicators: this.calculateCreativityScore(writingSessionRows)
    };

    return {
      userId,
      readingPatterns,
      writingPatterns,
      socialEngagement: {
        sharingFrequency: 0.5, // Would calculate from social interactions
        responseToEncouragement: 0.7,
        collaborationTendency: 0.6
      },
      motivationalProfile: {
        primaryDrivers: this.identifyMotivationalDrivers(moodEntries, readingSessionRows),
        responseToRewards: 0.8,
        challengeAcceptanceRate: 0.6,
        perfectionism: 0.4
      }
    };
  }

  // Predict single achievement completion
  private async predictSingleAchievement(
    userId: string,
    progressData: any,
    behaviorPattern: UserBehaviorPattern
  ): Promise<AchievementPrediction> {
    const currentProgress = progressData.progressValue || 0;
    const targetValue = progressData.targetValue || 100;
    const progressPercentage = (currentProgress / targetValue) * 100;
    
    // Calculate completion prediction based on patterns
    const predictionResult = await this.calculateCompletionPrediction(
      userId,
      progressData,
      behaviorPattern
    );

    return {
      achievementId: progressData.achievementId,
      achievementName: progressData.achievementName || 'Unknown Achievement',
      achievementDescription: progressData.achievementDescription || '',
      currentProgress,
      targetValue,
      progressPercentage,
      predictedCompletionDate: predictionResult.completionDate,
      confidenceScore: predictionResult.confidence,
      timeToCompletion: {
        days: predictionResult.daysToCompletion,
        weeks: Math.ceil(predictionResult.daysToCompletion / 7),
        confidence: predictionResult.confidence > 70 ? 'high' : predictionResult.confidence > 40 ? 'medium' : 'low'
      },
      motivationalFactors: predictionResult.motivationalFactors,
      strugglingIndicators: predictionResult.strugglingIndicators,
      recommendations: predictionResult.recommendations,
      patternAnalysis: predictionResult.patternAnalysis
    };
  }

  // AI-powered goal prediction
  private async generateAIGoalPrediction(
    userId: string,
    goalDetails: any,
    behaviorPattern: UserBehaviorPattern,
    historicalData: any
  ): Promise<GoalLikelihoodPrediction> {
    const prompt = `Analyze goal achievement likelihood:

Goal Details:
- Type: ${goalDetails.type}
- Target: ${goalDetails.target}
- Deadline: ${goalDetails.deadline}
- Current Progress: ${goalDetails.currentProgress}

User Behavior Pattern:
- Reading consistency: ${behaviorPattern.readingPatterns.consistencyScore}/10
- Writing productivity: ${behaviorPattern.writingPatterns.averageWordsPerSession} words/session
- Goal achievement rate: ${behaviorPattern.writingPatterns.goalAchievementRate}%
- Motivation drivers: ${behaviorPattern.motivationalProfile.primaryDrivers.join(', ')}

Historical Performance:
- Previous goals achieved: ${historicalData.goalsAchieved}/${historicalData.totalGoals}
- Average completion time: ${historicalData.averageCompletionTime} days
- Most common failure reasons: ${historicalData.failureReasons.join(', ')}

Provide detailed analysis as JSON with:
- likelihoodPercentage (1-100)
- riskFactors (array with factor, impact, recommendation)
- successFactors (array with factor, strength, leverage)
- adjustmentSuggestions (if likelihood < 60%)`;

    const response = await aiService.generateContent(
      { id: 'system', isFoundingAuthor: true } as any, // Fallback user for system calls
      { 
        draftText: prompt,
        expansionType: 'continue_story',
        styleOptions: { tone: 'maintain_original', perspective: 'maintain_original', voice: 'maintain_original' },
        targetLength: 'double'
      }
    );
    const aiPrediction = JSON.parse(response.generatedContent);

    return {
      goalId: goalDetails.id,
      goalType: goalDetails.type,
      goalDescription: goalDetails.description,
      targetDate: new Date(goalDetails.deadline),
      currentProgress: goalDetails.currentProgress,
      ...aiPrediction
    };
  }

  // Calculate completion prediction with pattern analysis
  private async calculateCompletionPrediction(
    userId: string,
    progressData: any,
    behaviorPattern: UserBehaviorPattern
  ): Promise<{
    completionDate: Date;
    confidence: number;
    daysToCompletion: number;
    motivationalFactors: string[];
    strugglingIndicators: string[];
    recommendations: any;
    patternAnalysis: any;
  }> {
    const remainingProgress = progressData.targetValue - progressData.progressValue;
    const consistencyScore = this.getRelevantConsistencyScore(progressData.achievementType, behaviorPattern);
    const averageRate = this.getAverageProgressRate(progressData.achievementType, behaviorPattern);
    
    // Calculate estimated days to completion
    let daysToCompletion = remainingProgress / Math.max(averageRate, 0.1);
    
    // Adjust based on consistency
    const consistencyMultiplier = 0.5 + (consistencyScore / 10) * 1.5;
    daysToCompletion = daysToCompletion / consistencyMultiplier;
    
    // Calculate confidence based on patterns
    const confidence = Math.min(100, consistencyScore * 10 + 
      (behaviorPattern.motivationalProfile.responseToRewards * 30));
    
    const completionDate = new Date(Date.now() + daysToCompletion * 24 * 60 * 60 * 1000);
    
    return {
      completionDate,
      confidence: Math.round(confidence),
      daysToCompletion: Math.ceil(daysToCompletion),
      motivationalFactors: this.identifyMotivationalFactors(behaviorPattern, progressData),
      strugglingIndicators: this.identifyStrugglingIndicators(behaviorPattern, progressData),
      recommendations: this.generateRecommendations(behaviorPattern, progressData, daysToCompletion),
      patternAnalysis: {
        consistencyScore: Math.round(consistencyScore * 10),
        trendDirection: this.determineTrend(behaviorPattern) as any,
        peakPerformanceDays: this.identifyPeakDays(behaviorPattern),
        strugglingDays: this.identifyStrugglingDays(behaviorPattern)
      }
    };
  }

  // Helper methods for pattern analysis
  private calculateAverageSessionLength(sessions: any[]): number {
    if (sessions.length === 0) return 0;
    return sessions.reduce((sum, s) => sum + (s.timeSpent || s.duration || 0), 0) / sessions.length;
  }

  private analyzePreferredTimes(timestamps: Date[]): string[] {
    const hours = timestamps.map(t => new Date(t).getHours());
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
      .filter(([, count]) => count > 0)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 2)
      .map(([time]) => time);
  }

  private calculateConsistencyScore(timestamps: Date[]): number {
    if (timestamps.length < 2) return 0;
    
    // Calculate day gaps between sessions
    const dayGaps = [];
    const sortedDates = timestamps.sort((a, b) => a.getTime() - b.getTime());
    
    for (let i = 1; i < sortedDates.length; i++) {
      const gap = Math.abs(sortedDates[i].getTime() - sortedDates[i-1].getTime()) / (1000 * 60 * 60 * 24);
      dayGaps.push(gap);
    }
    
    // Lower variance = higher consistency
    const avgGap = dayGaps.reduce((sum, gap) => sum + gap, 0) / dayGaps.length;
    const variance = dayGaps.reduce((sum, gap) => sum + Math.pow(gap - avgGap, 2), 0) / dayGaps.length;
    
    return Math.max(0, 10 - Math.sqrt(variance));
  }

  private analyzeMoodTrends(moodEntries: any[]): Record<string, number> {
    const moodCounts: Record<string, number> = {};
    moodEntries.forEach(entry => {
      const mood = entry.mood || 'neutral';
      moodCounts[mood] = (moodCounts[mood] || 0) + 1;
    });
    
    // Convert to percentages
    const total = moodEntries.length;
    return Object.fromEntries(
      Object.entries(moodCounts).map(([mood, count]) => [mood, (count / total) * 100])
    );
  }

  private calculateAverageWords(sessions: any[]): number {
    if (sessions.length === 0) return 0;
    return sessions.reduce((sum, s) => sum + (s.wordsWritten || 0), 0) / sessions.length;
  }

  private calculateStreakTendency(timestamps: Date[]): number {
    // Calculate longest streak and average streak length
    if (timestamps.length < 2) return 0;
    
    const sortedDates = timestamps.sort((a, b) => a.getTime() - b.getTime());
    let currentStreak = 1;
    let longestStreak = 1;
    
    for (let i = 1; i < sortedDates.length; i++) {
      const dayDiff = Math.abs(sortedDates[i].getTime() - sortedDates[i-1].getTime()) / (1000 * 60 * 60 * 24);
      if (dayDiff <= 1.5) { // Allow for some variance in daily timing
        currentStreak++;
      } else {
        longestStreak = Math.max(longestStreak, currentStreak);
        currentStreak = 1;
      }
    }
    
    return Math.max(longestStreak, currentStreak);
  }

  private async calculateGoalAchievementRate(userId: string): Promise<number> {
    // This would query historical goal completion data
    // For now, return a default rate
    return 75; // 75% achievement rate
  }

  private calculateCreativityScore(sessions: any[]): number {
    // Analyze variance in word count, session timing, etc. to gauge creativity
    if (sessions.length < 2) return 5;
    
    const wordCounts = sessions.map(s => s.wordsWritten || 0);
    const avg = wordCounts.reduce((sum, count) => sum + count, 0) / wordCounts.length;
    const variance = wordCounts.reduce((sum, count) => sum + Math.pow(count - avg, 2), 0) / wordCounts.length;
    
    // Higher variance might indicate bursts of creativity
    return Math.min(10, Math.sqrt(variance) / 100);
  }

  // Additional helper methods would be implemented here...
  private identifyMotivationalDrivers(moodEntries: any[], sessions: any[]): string[] {
    return ['consistency', 'achievement', 'social recognition'];
  }

  private getRelevantConsistencyScore(achievementType: string, pattern: UserBehaviorPattern): number {
    if (achievementType.includes('reading')) {
      return pattern.readingPatterns.consistencyScore;
    } else if (achievementType.includes('writing')) {
      return pattern.writingPatterns.streakTendency;
    }
    return 5; // Default moderate consistency
  }

  private getAverageProgressRate(achievementType: string, pattern: UserBehaviorPattern): number {
    if (achievementType.includes('reading')) {
      return pattern.readingPatterns.averageSessionLength / 30; // Progress per day
    } else if (achievementType.includes('writing')) {
      return pattern.writingPatterns.averageWordsPerSession / 100; // Progress per day
    }
    return 1; // Default progress rate
  }

  private async getUserAchievementProgress(userId: string): Promise<any[]> {
    // Query enhanced achievement progress table
    const progress = await db
      .select()
      .from(enhancedAchievementProgress)
      .where(eq(enhancedAchievementProgress.userId, userId))
      .orderBy(desc(enhancedAchievementProgress.lastUpdated));

    return progress;
  }

  private async getGoalDetails(goalId: string, goalType: string): Promise<any> {
    // This would query the appropriate goals table based on type
    return {
      id: goalId,
      type: goalType,
      target: 100,
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      currentProgress: 45,
      description: 'Sample goal'
    };
  }

  private async getHistoricalGoalPerformance(userId: string, goalType: string): Promise<any> {
    // Query historical goal completion data
    return {
      goalsAchieved: 8,
      totalGoals: 12,
      averageCompletionTime: 25,
      failureReasons: ['time management', 'unrealistic targets']
    };
  }

  private generateRuleBasedGoalPrediction(goalDetails: any, pattern: UserBehaviorPattern, historical: any): GoalLikelihoodPrediction {
    // Fallback rule-based prediction
    const baseSuccess = (historical.goalsAchieved / historical.totalGoals) * 100;
    const consistencyBonus = pattern.readingPatterns.consistencyScore * 5;
    const likelihood = Math.min(100, baseSuccess + consistencyBonus);

    return {
      goalId: goalDetails.id,
      goalType: goalDetails.type,
      goalDescription: goalDetails.description,
      targetDate: goalDetails.deadline,
      currentProgress: goalDetails.currentProgress,
      likelihoodPercentage: Math.round(likelihood),
      riskFactors: [
        {
          factor: 'Historical completion rate',
          impact: baseSuccess < 70 ? 'high' : 'medium',
          recommendation: 'Set smaller, achievable milestones'
        }
      ],
      successFactors: [
        {
          factor: 'Consistency score',
          strength: pattern.readingPatterns.consistencyScore > 7 ? 'high' : 'medium',
          leverage: 'Build on your consistent habits'
        }
      ]
    };
  }

  // More helper methods...
  private identifyMotivationalFactors(pattern: UserBehaviorPattern, progressData: any): string[] {
    return pattern.motivationalProfile.primaryDrivers;
  }

  private identifyStrugglingIndicators(pattern: UserBehaviorPattern, progressData: any): string[] {
    const indicators = [];
    if (pattern.readingPatterns.consistencyScore < 5) {
      indicators.push('Inconsistent activity patterns');
    }
    if (pattern.writingPatterns.goalAchievementRate < 60) {
      indicators.push('Low goal completion rate');
    }
    return indicators;
  }

  private generateRecommendations(pattern: UserBehaviorPattern, progressData: any, daysToCompletion: number): any {
    return {
      immediate: ['Set daily micro-goals', 'Track progress visually'],
      weekly: ['Review and adjust targets', 'Celebrate small wins'],
      longTerm: ['Build consistency habits', 'Join accountability groups']
    };
  }

  private determineTrend(pattern: UserBehaviorPattern): string {
    // Analyze if user patterns are improving, stable, or declining
    return 'stable'; // Simplified for now
  }

  private identifyPeakDays(pattern: UserBehaviorPattern): string[] {
    // Return preferred/most productive days
    return ['weekends', 'evenings'];
  }

  private identifyStrugglingDays(pattern: UserBehaviorPattern): string[] {
    // Return days where user typically struggles
    return ['monday mornings'];
  }
}

export const predictiveAchievementAnalytics = new PredictiveAchievementAnalytics();