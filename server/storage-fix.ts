// Database Storage Method Fixes for Writing Motivation Dashboard
// This file contains the corrected storage methods that align with the actual database schema

import { db } from "./db";
import { writingGoals, writingSessionTimers, writingMoodEntries, writingChallenges, challengeParticipants, motivationContent, type WritingGoal, type WritingChallenge, type WritingMoodEntry } from "../shared/schema";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export class FixedDatabaseStorage {
  
  async getMotivationDashboard(userId: string): Promise<any> {
    try {
      // Get recent writing sessions (last 30 days)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const recentSessions = await db
        .select()
        .from(writingSessionTimers)
        .where(and(
          eq(writingSessionTimers.userId, userId),
          gte(writingSessionTimers.startedAt, thirtyDaysAgo)
        ))
        .orderBy(desc(writingSessionTimers.startedAt));

      // Calculate current streak
      let currentStreak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      for (let i = 0; i < 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() - i);
        const nextDate = new Date(checkDate);
        nextDate.setDate(checkDate.getDate() + 1);
        
        const hasSession = recentSessions.some((session: any) => {
          const sessionDate = new Date(session.startedAt);
          return sessionDate >= checkDate && sessionDate < nextDate;
        });
        
        if (hasSession) {
          currentStreak++;
        } else if (i > 0) { // Don't break on today if no session yet
          break;
        }
      }

      // Calculate longest streak from all sessions
      const allSessions = await db
        .select()
        .from(writingSessionTimers)
        .where(eq(writingSessionTimers.userId, userId))
        .orderBy(writingSessionTimers.startedAt);

      let longestStreak = 0;
      let tempStreak = 0;
      let lastSessionDate: Date | null = null;

      for (const session of allSessions) {
        const sessionDate = new Date(session.sessionStart);
        sessionDate.setHours(0, 0, 0, 0);
        
        if (lastSessionDate) {
          const daysDiff = Math.floor((sessionDate.getTime() - lastSessionDate.getTime()) / (1000 * 60 * 60 * 24));
          if (daysDiff === 1) {
            tempStreak++;
          } else if (daysDiff > 1) {
            longestStreak = Math.max(longestStreak, tempStreak);
            tempStreak = 1;
          }
        } else {
          tempStreak = 1;
        }
        lastSessionDate = sessionDate;
      }
      longestStreak = Math.max(longestStreak, tempStreak);

      // Get total words and time from sessions
      const totalWordsWritten = recentSessions.reduce((sum: number, session: any) => sum + (session.wordsWritten || 0), 0);
      const totalWritingTime = recentSessions.reduce((sum: number, session: any) => sum + (session.duration || 0), 0);
      const avgWordsPerSession = recentSessions.length > 0 ? Math.round(totalWordsWritten / recentSessions.length) : 0;

      // Get goal progress
      const goals = await db
        .select()
        .from(writingGoals)
        .where(eq(writingGoals.userId, userId))
        .orderBy(desc(writingGoals.createdAt))
        .limit(5);

      const goalProgress = goals.map((goal: any) => ({
        name: goal.title,
        progress: Math.min(((goal.currentProgress || 0) / (goal.targetValue || 1)) * 100, 100)
      }));

      // Get writing trends (last 7 days)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const weekSessions = recentSessions.filter((session: any) => 
        new Date(session.sessionStart) >= sevenDaysAgo
      );

      const writingTrends = Array.from({length: 7}, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(date.getDate() + 1);
        
        const daySession = weekSessions.find((session: any) => {
          const sessionDate = new Date(session.sessionStart);
          return sessionDate >= date && sessionDate < nextDate;
        });

        return {
          date: date.toISOString().split('T')[0],
          words: daySession?.wordsWritten || 0,
          minutes: daySession ? Math.round((daySession.duration || 0) / 60) : 0
        };
      });

      // Get mood trends (last 7 days)
      const sevenDaysAgoString = sevenDaysAgo.toISOString().split('T')[0]; // Convert to YYYY-MM-DD format
      const moodEntries = await db
        .select()
        .from(writingMoodEntries)
        .where(and(
          eq(writingMoodEntries.userId, userId),
          gte(writingMoodEntries.date, sevenDaysAgoString)
        ))
        .orderBy(desc(writingMoodEntries.date));

      const moodTrends = Array.from({length: 7}, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(date.getDate() + 1);
        
        const dayMood = moodEntries.find((mood: any) => {
          const moodDate = new Date(mood.createdAt);
          return moodDate >= date && moodDate < nextDate;
        });

        return {
          date: date.toISOString().split('T')[0],
          mood: dayMood?.moodLevel || null,
          energy: dayMood?.energyLevel || null
        };
      });

      return {
        currentStreak,
        longestStreak,
        totalWordsWritten,
        totalWritingTime: Math.round(totalWritingTime / 60), // Convert to minutes
        avgWordsPerSession,
        writingTrends,
        goalProgress,
        moodTrends,
        recentSessions: recentSessions.slice(0, 5).map((session: any) => ({
          date: session.sessionStart,
          words: session.wordsWritten || 0,
          duration: Math.round((session.duration || 0) / 60),
          projectType: session.projectType || 'General'
        }))
      };
    } catch (error) {
      console.error('Error fetching motivation dashboard:', error);
      // Return safe default values to prevent NaN errors
      return {
        currentStreak: 0,
        longestStreak: 0,
        totalWordsWritten: 0,
        totalWritingTime: 0,
        avgWordsPerSession: 0,
        writingTrends: Array.from({length: 7}, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          return {
            date: date.toISOString().split('T')[0],
            words: 0,
            minutes: 0
          };
        }),
        goalProgress: [],
        moodTrends: Array.from({length: 7}, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          return {
            date: date.toISOString().split('T')[0],
            mood: null,
            energy: null
          };
        }),
        recentSessions: []
      };
    }
  }

  async getUserWritingGoals(userId: string): Promise<WritingGoal[]> {
    try {
      const goals = await db
        .select()
        .from(writingGoals)
        .where(eq(writingGoals.userId, userId))
        .orderBy(desc(writingGoals.createdAt));

      return goals.map((goal: any) => ({
        ...goal,
        progressPercentage: Math.min(((goal.currentProgress || 0) / (goal.targetValue || 1)) * 100, 100)
      }));
    } catch (error) {
      console.error('Error fetching writing goals:', error);
      return [];
    }
  }

  async getActiveWritingChallenges(userId: string): Promise<WritingChallenge[]> {
    try {
      const challenges = await db
        .select()
        .from(writingChallenges)
        .where(eq(writingChallenges.isActive, true))
        .orderBy(desc(writingChallenges.createdAt));

      return challenges;
    } catch (error) {
      console.error('Error fetching writing challenges:', error);
      return [];
    }
  }

  async getMoodHistory(userId: string): Promise<WritingMoodEntry[]> {
    try {
      const moodEntries = await db
        .select()
        .from(writingMoodEntries)
        .where(eq(writingMoodEntries.userId, userId))
        .orderBy(desc(writingMoodEntries.date))
        .limit(30);

      return moodEntries;
    } catch (error) {
      console.error('Error fetching mood history:', error);
      return [];
    }
  }

  async getDailyMotivationContent(userId: string): Promise<any> {
    try {
      const [content] = await db
        .select()
        .from(motivationContent)
        .where(eq(motivationContent.isActive, true))
        .orderBy(sql`RANDOM()`)
        .limit(1);

      return content || null;
    } catch (error) {
      console.error('Error fetching daily motivation content:', error);
      return null;
    }
  }
}

export const fixedStorage = new FixedDatabaseStorage();