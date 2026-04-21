import { db } from "./db";
import {
  writingAccountabilityPartnerships,
  users,
  writingGoals,
  writingSessions,
  enhancedAchievementProgress,
  type WritingGoal,
  type WritingSession,
  type User,
} from "../shared/schema";
import { eq, and, desc, gte, lte, count, sum, avg, sql } from "drizzle-orm";
import { aiService } from "./aiService";
import { enhancedNotificationService } from "./enhanced-notification-service";

export interface AccountabilityPartnership {
  id: string;
  authorId: string;
  partnerId: string;
  partnershipType: 'daily_check_in' | 'weekly_goals' | 'milestone_buddy' | 'writing_sprint';
  sharedGoals: any[];
  individualGoals: any[];
  checkInFrequency: 'daily' | 'weekly' | 'bi-weekly';
  motivationStyle: 'supportive' | 'competitive' | 'structured' | 'casual';
  currentStreak: number;
  totalCheckIns: number;
  successRate: number;
  status: 'active' | 'paused' | 'completed';
  establishedAt: Date;
  lastCheckIn?: Date;
}

export interface PartnerProfile {
  userId: string;
  writingStats: {
    averageWordsPerDay: number;
    preferredWritingTime: string[];
    writingStreak: number;
    genresFocus: string[];
    sessionLength: number;
  };
  accountabilityPreferences: {
    motivationStyle: string;
    checkInFrequency: string;
    goalSharingLevel: string;
    feedbackStyle: string;
  };
  socialStyle: {
    communicationFrequency: string;
    encouragementStyle: string;
    competitiveLevel: number;
  };
}

export interface CheckInData {
  date: Date;
  wordsWritten: number;
  timeSpent: number;
  moodRating: number;
  goalsMet: boolean;
  challenges: string[];
  wins: string[];
  planForTomorrow: string;
  partnerFeedback?: string;
}

export interface AIWritingInsight {
  productivityTrend: 'increasing' | 'stable' | 'decreasing';
  recommendedActions: string[];
  motivationalMessage: string;
  partnerSuggestions: string[];
  goalAdjustments?: {
    suggested: boolean;
    reasoning: string;
    newTarget: number;
  };
  strugglingIndicators: string[];
  strengthAreas: string[];
}

export class WritingAccountabilityService {
  
  // Find compatible writing partners using AI
  async findWritingPartners(userId: string): Promise<PartnerProfile[]> {
    const userProfile = await this.buildWriterProfile(userId);
    const potentialPartners = await this.findPotentialPartners(userId);
    
    // Use AI to score compatibility
    const scoredPartners: PartnerProfile[] = [];
    for (const partner of potentialPartners) {
      const compatibility = await this.calculatePartnerCompatibility(userProfile, partner);
      if (compatibility.score > 60) { // Minimum compatibility threshold
        scoredPartners.push({
          ...partner,
          compatibility
        } as any);
      }
    }
    
    return scoredPartners.sort((a: any, b: any) => b.compatibility.score - a.compatibility.score);
  }

  // Build comprehensive writer profile for matching
  private async buildWriterProfile(userId: string): Promise<PartnerProfile> {
    // Get recent writing sessions
    const recentSessions = await db
      .select()
      .from(writingSessions)
      .where(and(
        eq(writingSessions.userId, userId),
        gte(writingSessions.createdAt, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      ))
      .limit(50);

    // Get writing goals
    const goals = await db
      .select()
      .from(writingGoals)
      .where(eq(writingGoals.userId, userId))
      .limit(10);

    // Calculate writing statistics
    const totalWords = recentSessions.reduce((sum: number, s: any) => sum + (s.wordsWritten || 0), 0);
    const averageWordsPerDay = recentSessions.length > 0 ? Math.round(totalWords / 30) : 0;
    const averageSessionLength = recentSessions.length > 0 
      ? Math.round(recentSessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0) / recentSessions.length)
      : 30;

    // Analyze preferred writing times
    const writingHours = recentSessions.map((s: any) => new Date(s.startTime).getHours());
    const preferredTimes = this.categorizeWritingTimes(writingHours);

    return {
      userId,
      writingStats: {
        averageWordsPerDay,
        preferredWritingTime: preferredTimes,
        writingStreak: 0, // Would calculate from streak data
        genresFocus: [], // Would analyze from user's books/chapters
        sessionLength: averageSessionLength
      },
      accountabilityPreferences: {
        motivationStyle: 'supportive', // Default, could be from user preferences
        checkInFrequency: 'daily',
        goalSharingLevel: 'partial',
        feedbackStyle: 'constructive'
      },
      socialStyle: {
        communicationFrequency: 'moderate',
        encouragementStyle: 'positive',
        competitiveLevel: 3 // 1-5 scale
      }
    };
  }

  // Find potential writing partners
  private async findPotentialPartners(userId: string): Promise<PartnerProfile[]> {
    // Get other active writers
    const otherUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(sql`${users.id} != ${userId}`)
      .limit(100);

    const partners: PartnerProfile[] = [];
    for (const user of otherUsers) {
      try {
        const profile = await this.buildWriterProfile(user.id);
        // Only include users with recent writing activity
        if (profile.writingStats.averageWordsPerDay > 0) {
          partners.push(profile);
        }
      } catch (error) {
        // Skip users with insufficient data
        continue;
      }
    }
    
    return partners;
  }

  // AI-powered compatibility scoring
  private async calculatePartnerCompatibility(
    userProfile: PartnerProfile, 
    partnerProfile: PartnerProfile
  ): Promise<{ score: number; reasoning: string; sharedStrengths: string[] }> {
    try {
      const prompt = `Analyze writing accountability partnership compatibility:

Writer A:
- Average words/day: ${userProfile.writingStats.averageWordsPerDay}
- Preferred writing times: ${userProfile.writingStats.preferredWritingTime.join(', ')}
- Session length: ${userProfile.writingStats.sessionLength} minutes
- Motivation style: ${userProfile.accountabilityPreferences.motivationStyle}
- Check-in frequency: ${userProfile.accountabilityPreferences.checkInFrequency}

Writer B:
- Average words/day: ${partnerProfile.writingStats.averageWordsPerDay}
- Preferred writing times: ${partnerProfile.writingStats.preferredWritingTime.join(', ')}
- Session length: ${partnerProfile.writingStats.sessionLength} minutes
- Motivation style: ${partnerProfile.accountabilityPreferences.motivationStyle}
- Check-in frequency: ${partnerProfile.accountabilityPreferences.checkInFrequency}

Analyze compatibility for a writing accountability partnership. Consider:
- Complementary vs. similar working styles
- Goal alignment potential
- Communication compatibility
- Motivation style synergy

Provide JSON response with:
- score (1-100)
- reasoning (brief explanation)
- sharedStrengths (array of compatibility factors)`;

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
      return this.calculateBasicPartnerCompatibility(userProfile, partnerProfile);
    }
  }

  // Fallback compatibility calculation
  private calculateBasicPartnerCompatibility(
    userProfile: PartnerProfile,
    partnerProfile: PartnerProfile
  ): { score: number; reasoning: string; sharedStrengths: string[] } {
    let score = 0;
    const sharedStrengths: string[] = [];
    
    // Writing output compatibility (30% weight)
    const outputDiff = Math.abs(userProfile.writingStats.averageWordsPerDay - partnerProfile.writingStats.averageWordsPerDay);
    const outputCompatibility = Math.max(0, 100 - (outputDiff / 100));
    score += outputCompatibility * 0.3;
    
    // Schedule compatibility (25% weight)
    const sharedTimes = userProfile.writingStats.preferredWritingTime.filter(time =>
      partnerProfile.writingStats.preferredWritingTime.includes(time)
    );
    if (sharedTimes.length > 0) {
      sharedStrengths.push(`Shared writing times: ${sharedTimes.join(', ')}`);
      score += 100 * 0.25;
    }
    
    // Motivation style compatibility (25% weight)
    if (userProfile.accountabilityPreferences.motivationStyle === partnerProfile.accountabilityPreferences.motivationStyle) {
      sharedStrengths.push('Compatible motivation styles');
      score += 100 * 0.25;
    }
    
    // Check-in frequency alignment (20% weight)
    if (userProfile.accountabilityPreferences.checkInFrequency === partnerProfile.accountabilityPreferences.checkInFrequency) {
      sharedStrengths.push('Aligned check-in preferences');
      score += 100 * 0.2;
    }
    
    return {
      score: Math.round(score),
      reasoning: `Compatibility based on ${sharedStrengths.length} shared factors`,
      sharedStrengths
    };
  }

  // Create accountability partnership
  async createPartnership(
    authorId: string,
    partnerId: string,
    partnershipType: string,
    goals: any[]
  ): Promise<AccountabilityPartnership> {
    const [partnership] = await db
      .insert(writingAccountabilityPartnerships)
      .values({
        authorId,
        partnerId,
        partnershipType,
        sharedGoals: goals.filter(g => g.shared),
        individualGoals: goals.filter(g => !g.shared),
        checkInFrequency: 'daily',
        motivationStyle: 'supportive',
        currentStreak: 0,
        totalCheckIns: 0,
        successRate: 0,
        status: 'active'
      })
      .returning();

    // Send partnership establishment notification
    await enhancedNotificationService.createNotification(authorId, {
      type: 'partnership_established',
      title: 'Writing Partnership Created!',
      message: `You're now accountability partners with your writing buddy. Start your journey together!`,
      actionUrl: `/partnerships/${partnership.id}`,
      priority: 'high'
    });

    return partnership as AccountabilityPartnership;
  }

  // Record daily check-in
  async recordCheckIn(partnershipId: string, userId: string, checkInData: CheckInData): Promise<void> {
    // Update partnership stats
    await db
      .update(writingAccountabilityPartnerships)
      .set({
        lastCheckIn: new Date(),
        totalCheckIns: sql`${writingAccountabilityPartnerships.totalCheckIns} + 1`
      })
      .where(eq(writingAccountabilityPartnerships.id, partnershipId));

    // Generate AI insights for the writer
    const insights = await this.generateWritingInsights(userId, checkInData);
    
    // Notify partner of check-in
    const partnership = await this.getPartnership(partnershipId);
    if (partnership) {
      const partnerId = partnership.authorId === userId ? partnership.partnerId : partnership.authorId;
      
      await enhancedNotificationService.createNotification(partnerId, {
        type: 'partner_check_in',
        title: 'Partner Check-In',
        message: `Your writing buddy completed their daily check-in: ${checkInData.wordsWritten} words written!`,
        actionUrl: `/partnerships/${partnershipId}`,
        priority: 'medium'
      });
    }

    // Store insights for dashboard display
    // This would typically go to a check-ins table
    console.log('📝 Check-in recorded with AI insights:', insights);
  }

  // Generate AI-powered writing insights
  async generateWritingInsights(userId: string, checkInData: CheckInData): Promise<AIWritingInsight> {
    // Get recent writing history
    const recentSessions = await db
      .select()
      .from(writingSessions)
      .where(and(
        eq(writingSessions.userId, userId),
        gte(writingSessions.createdAt, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
      ));

    try {
      const prompt = `Analyze writing productivity and provide insights:

Recent Check-in:
- Words written: ${checkInData.wordsWritten}
- Time spent: ${checkInData.timeSpent} minutes
- Mood: ${checkInData.moodRating}/5
- Goals met: ${checkInData.goalsMet}
- Challenges: ${checkInData.challenges.join(', ')}
- Wins: ${checkInData.wins.join(', ')}

Recent 7-day history:
- Total sessions: ${recentSessions.length}
- Average words: ${recentSessions.length > 0 ? Math.round(recentSessions.reduce((sum: number, s: any) => sum + (s.wordsWritten || 0), 0) / recentSessions.length) : 0}
- Average duration: ${recentSessions.length > 0 ? Math.round(recentSessions.reduce((sum: number, s: any) => sum + (s.duration || 0), 0) / recentSessions.length) : 0} minutes

Provide detailed analysis as JSON with:
- productivityTrend ('increasing'|'stable'|'decreasing')
- recommendedActions (array of specific suggestions)
- motivationalMessage (encouraging message)
- partnerSuggestions (how partner can help)
- goalAdjustments (if any needed)
- strugglingIndicators (areas of concern)
- strengthAreas (what's working well)`;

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
      // Fallback insights
      return {
        productivityTrend: 'stable',
        recommendedActions: ['Maintain current writing schedule', 'Focus on consistency'],
        motivationalMessage: 'Keep up the great work! Consistency is key to writing success.',
        partnerSuggestions: ['Share daily progress', 'Celebrate small wins together'],
        strugglingIndicators: [],
        strengthAreas: ['Regular check-ins', 'Goal tracking']
      };
    }
  }

  // Get partnership details
  async getPartnership(partnershipId: string): Promise<AccountabilityPartnership | null> {
    const [partnership] = await db
      .select()
      .from(writingAccountabilityPartnerships)
      .where(eq(writingAccountabilityPartnerships.id, partnershipId));

    return partnership as AccountabilityPartnership || null;
  }

  // Get user's partnerships
  async getUserPartnerships(userId: string): Promise<AccountabilityPartnership[]> {
    const partnerships = await db
      .select()
      .from(writingAccountabilityPartnerships)
      .where(sql`${writingAccountabilityPartnerships.authorId} = ${userId} OR ${writingAccountabilityPartnerships.partnerId} = ${userId}`)
      .orderBy(desc(writingAccountabilityPartnerships.establishedAt));

    return partnerships as AccountabilityPartnership[];
  }

  // Helper methods
  private categorizeWritingTimes(hours: number[]): string[] {
    const timeSlots: Record<string, number> = {
      'early-morning': 0, 'morning': 0, 'afternoon': 0, 'evening': 0, 'late-night': 0
    };
    
    hours.forEach(hour => {
      if (hour >= 5 && hour < 8) timeSlots['early-morning']++;
      else if (hour >= 8 && hour < 12) timeSlots['morning']++;
      else if (hour >= 12 && hour < 17) timeSlots['afternoon']++;
      else if (hour >= 17 && hour < 22) timeSlots['evening']++;
      else timeSlots['late-night']++;
    });
    
    return Object.entries(timeSlots)
      .filter(([, count]: [string, number]) => count > 0)
      .sort(([,a]: [string, number], [,b]: [string, number]) => b - a)
      .slice(0, 2)
      .map(([time]: [string, number]) => time);
  }

  // Update partnership success metrics
  async updatePartnershipMetrics(partnershipId: string): Promise<void> {
    const partnership = await this.getPartnership(partnershipId);
    if (!partnership) return;

    // Calculate success rate based on check-ins and goal completion
    // This would analyze check-in history and goal achievement
    const successRate = Math.min(100, partnership.totalCheckIns * 2); // Simplified calculation
    
    await db
      .update(writingAccountabilityPartnerships)
      .set({
        successRate,
        currentStreak: successRate > 80 ? partnership.currentStreak + 1 : 0
      })
      .where(eq(writingAccountabilityPartnerships.id, partnershipId));
  }
}

export const writingAccountabilityService = new WritingAccountabilityService();