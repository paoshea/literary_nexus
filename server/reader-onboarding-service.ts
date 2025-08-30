import { db } from './db';
import { storage } from './storage';
import { 
  readerOnboardingProgress,
  onboardingSteps,
  onboardingReminders,
  books,
  readingGoals,
  users
} from '@shared/schema';
import { eq, and, desc, gte, lt } from 'drizzle-orm';
import type { 
  ReaderOnboardingProgress, 
  OnboardingStep, 
  OnboardingReminder,
  InsertReaderOnboardingProgress,
  InsertOnboardingStep,
  InsertOnboardingReminder
} from '@shared/schema';

interface OnboardingFlowDefinition {
  day: number;
  week: number;
  stepKey: string;
  title: string;
  description: string;
  content: any;
  requiredActions: string[];
  unlockedFeatures: string[];
  estimatedDuration: number;
}

export class ReaderOnboardingService {
  
  // Define the 7-day onboarding flow with progressive feature revelation
  private readonly onboardingFlow: OnboardingFlowDefinition[] = [
    {
      day: 1,
      week: 1,
      stepKey: "day1_welcome",
      title: "Welcome to Your Reading Journey! 📚",
      description: "Let's get you started with the basics and set up your reading profile.",
      content: {
        welcomeMessage: "Welcome to BookBridge! We're excited to help you discover amazing books and build lasting reading habits.",
        goals: ["Set up your reading profile", "Explore the platform", "Add your first book"],
        features: ["Basic library access", "Reading timer", "Progress tracking"]
      },
      requiredActions: ["complete_profile", "platform_tour"],
      unlockedFeatures: ["basic_library", "reading_timer", "progress_tracking"],
      estimatedDuration: 10
    },
    {
      day: 2,
      week: 1,
      stepKey: "day2_preferences",
      title: "Discover Your Reading Style 🎯",
      description: "Tell us about your reading preferences so we can personalize your experience.",
      content: {
        sections: ["Reading genres", "Preferred reading times", "Reading goals", "Device preferences"],
        benefits: "Personalized book recommendations based on your preferences"
      },
      requiredActions: ["set_reading_preferences", "choose_genres"],
      unlockedFeatures: ["personalized_recommendations", "genre_filtering"],
      estimatedDuration: 8
    },
    {
      day: 3,
      week: 1,
      stepKey: "day3_first_book",
      title: "Add Your First Book 📖",
      description: "Let's add your first book and set up your reading goals.",
      content: {
        instructions: "Search for a book you'd like to read or choose from our recommendations",
        goalSetting: "Set realistic daily and weekly reading goals"
      },
      requiredActions: ["add_first_book", "set_reading_goal"],
      unlockedFeatures: ["book_search", "goal_tracking", "reading_streak"],
      estimatedDuration: 15
    },
    {
      day: 4,
      week: 1,
      stepKey: "day4_reading_habits",
      title: "Build Reading Habits ⏰",
      description: "Set up reminders and establish your daily reading routine.",
      content: {
        habitBuilding: "Consistency is key to developing a strong reading habit",
        reminderOptions: ["Daily reading reminders", "Weekly goal check-ins", "Achievement celebrations"]
      },
      requiredActions: ["setup_reminders", "choose_reading_time"],
      unlockedFeatures: ["smart_reminders", "habit_tracking", "streak_celebrations"],
      estimatedDuration: 7
    },
    {
      day: 5,
      week: 1,
      stepKey: "day5_tracking",
      title: "Track Your Progress 📊",
      description: "Learn how to monitor your reading progress and achievements.",
      content: {
        features: ["Reading analytics", "Progress charts", "Achievement system", "Mood tracking"],
        benefits: "See your reading journey visualized and celebrate milestones"
      },
      requiredActions: ["explore_analytics", "set_mood_preference"],
      unlockedFeatures: ["reading_analytics", "mood_tracking", "achievement_system"],
      estimatedDuration: 10
    },
    {
      day: 6,
      week: 1,
      stepKey: "day6_community",
      title: "Join the Reading Community 👥",
      description: "Discover book clubs, discussions, and connect with fellow readers.",
      content: {
        community: ["Book clubs", "Reading discussions", "Book recommendations", "Reading challenges"],
        social: "Share your reading journey and discover new books through community"
      },
      requiredActions: ["explore_book_clubs", "join_community"],
      unlockedFeatures: ["book_clubs", "community_discussions", "reading_challenges"],
      estimatedDuration: 12
    },
    {
      day: 7,
      week: 1,
      stepKey: "day7_mastery",
      title: "Reading Mastery Unlocked! 🏆",
      description: "You've completed the basics! Explore advanced features and start your reading adventure.",
      content: {
        celebration: "Congratulations! You've completed your first week and unlocked all core features",
        advanced: ["Offline reading", "Advanced analytics", "Reading mood insights", "Goal optimization"],
        nextSteps: "Continue building your reading habit and explore advanced features over the coming weeks"
      },
      requiredActions: ["complete_onboarding", "set_future_goals"],
      unlockedFeatures: ["offline_reading", "advanced_analytics", "full_gamification", "premium_recommendations"],
      estimatedDuration: 8
    }
  ];

  /**
   * Initialize onboarding for a new user
   */
  async initializeOnboarding(userId: string): Promise<ReaderOnboardingProgress> {
    try {
      // Check if user already has onboarding progress
      const existing = await this.getOnboardingProgress(userId);
      if (existing) {
        return existing;
      }

      // Create new onboarding progress
      const [progress] = await db
        .insert(readerOnboardingProgress)
        .values({
          userId,
          onboardingStartedAt: new Date(),
          currentStep: 1,
          currentWeek: 1,
          completedSteps: {},
          readingPreferences: {},
          featureUnlocks: {}
        })
        .returning();

      // Initialize the predefined onboarding steps if they don't exist
      await this.initializeOnboardingSteps();
      
      // Schedule first reminder
      await this.scheduleNextReminder(userId, 1);

      return progress;
    } catch (error) {
      console.error('Error initializing onboarding:', error);
      throw error;
    }
  }

  /**
   * Get user's onboarding progress
   */
  async getOnboardingProgress(userId: string): Promise<ReaderOnboardingProgress | null> {
    try {
      const [progress] = await db
        .select()
        .from(readerOnboardingProgress)
        .where(eq(readerOnboardingProgress.userId, userId));

      return progress || null;
    } catch (error) {
      console.error('Error getting onboarding progress:', error);
      throw error;
    }
  }

  /**
   * Complete a specific onboarding step
   */
  async completeStep(userId: string, stepKey: string, stepData?: any): Promise<ReaderOnboardingProgress> {
    try {
      const progress = await this.getOnboardingProgress(userId);
      if (!progress) {
        throw new Error('Onboarding progress not found');
      }

      const step = this.onboardingFlow.find(s => s.stepKey === stepKey);
      if (!step) {
        throw new Error('Invalid step key');
      }

      // Update completed steps
      const completedSteps = progress.completedSteps as any || {};
      completedSteps[stepKey] = {
        completedAt: new Date(),
        data: stepData || {}
      };

      // Update feature unlocks
      const featureUnlocks = progress.featureUnlocks as any || {};
      step.unlockedFeatures.forEach(feature => {
        featureUnlocks[feature] = {
          unlockedAt: new Date(),
          stepKey
        };
      });

      // Determine next step
      const nextStep = Math.min(step.day + 1, 7);
      const currentWeek = progress.currentWeek || 1;
      const nextWeek = nextStep > 7 ? currentWeek + 1 : currentWeek;
      const isCompleted = step.day === 7;

      // Update progress
      const [updatedProgress] = await db
        .update(readerOnboardingProgress)
        .set({
          currentStep: nextStep,
          currentWeek: nextWeek,
          completedSteps,
          featureUnlocks,
          onboardingCompleted: isCompleted,
          completedAt: isCompleted ? new Date() : undefined,
          updatedAt: new Date(),
          // Update specific fields based on step
          ...(stepKey === 'day2_preferences' && stepData?.preferences ? {
            readingPreferences: stepData.preferences
          } : {}),
          ...(stepKey === 'day3_first_book' && stepData?.bookId ? {
            firstBookAdded: true,
            firstBookId: stepData.bookId
          } : {}),
          ...(stepKey === 'day3_first_book' && stepData?.goal ? {
            readingGoalSet: true,
            dailyReadingGoal: stepData.goal.daily,
            weeklyReadingGoal: stepData.goal.weekly
          } : {}),
          ...(stepKey === 'day4_reading_habits' && stepData?.reminders ? {
            reminderSettings: stepData.reminders,
            preferredReadingTime: stepData.preferredTime
          } : {})
        })
        .where(eq(readerOnboardingProgress.userId, userId))
        .returning();

      // Schedule next reminder if not completed
      if (!isCompleted) {
        await this.scheduleNextReminder(userId, nextStep);
      }

      return updatedProgress;
    } catch (error) {
      console.error('Error completing step:', error);
      throw error;
    }
  }

  /**
   * Get current step information for user
   */
  async getCurrentStep(userId: string): Promise<OnboardingFlowDefinition | null> {
    try {
      const progress = await this.getOnboardingProgress(userId);
      if (!progress || progress.onboardingCompleted) {
        return null;
      }

      return this.onboardingFlow.find(step => step.day === progress.currentStep) || null;
    } catch (error) {
      console.error('Error getting current step:', error);
      throw error;
    }
  }

  /**
   * Get all steps with completion status
   */
  async getStepsWithProgress(userId: string): Promise<Array<OnboardingFlowDefinition & { completed: boolean; completedAt?: Date }>> {
    try {
      const progress = await this.getOnboardingProgress(userId);
      const completedSteps = progress?.completedSteps as any || {};

      return this.onboardingFlow.map(step => ({
        ...step,
        completed: !!completedSteps[step.stepKey],
        completedAt: completedSteps[step.stepKey]?.completedAt
      }));
    } catch (error) {
      console.error('Error getting steps with progress:', error);
      throw error;
    }
  }

  /**
   * Schedule next onboarding reminder
   */
  private async scheduleNextReminder(userId: string, nextStep: number): Promise<void> {
    try {
      const step = this.onboardingFlow.find(s => s.day === nextStep);
      if (!step) return;

      // Schedule reminder for next day at user's preferred time or default
      const progress = await this.getOnboardingProgress(userId);
      const reminderSettings = progress?.reminderSettings as any || {};
      const preferredTime = reminderSettings.time || '20:00';
      const enabled = reminderSettings.enabled !== false;

      if (!enabled) return;

      const scheduledFor = new Date();
      scheduledFor.setDate(scheduledFor.getDate() + 1);
      const [hours, minutes] = preferredTime.split(':');
      scheduledFor.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      await db.insert(onboardingReminders).values({
        userId,
        reminderType: 'daily_reading',
        reminderTitle: `Day ${step.day}: ${step.title}`,
        reminderContent: step.description,
        scheduledFor,
        actionUrl: `/onboarding/step/${step.stepKey}`,
        metadata: { stepKey: step.stepKey, day: step.day }
      });
    } catch (error) {
      console.error('Error scheduling reminder:', error);
      // Don't throw - this is not critical
    }
  }

  /**
   * Initialize predefined onboarding steps in database
   */
  private async initializeOnboardingSteps(): Promise<void> {
    try {
      const existingCount = await db.select().from(onboardingSteps);
      if (existingCount.length > 0) return; // Already initialized

      const stepsToInsert = this.onboardingFlow.map(step => ({
        stepKey: step.stepKey,
        stepNumber: step.day,
        dayNumber: step.day,
        weekNumber: step.week,
        title: step.title,
        description: step.description,
        content: step.content,
        requiredActions: step.requiredActions,
        unlockedFeatures: step.unlockedFeatures,
        estimatedDuration: step.estimatedDuration
      }));

      await db.insert(onboardingSteps).values(stepsToInsert);
    } catch (error) {
      console.error('Error initializing onboarding steps:', error);
      // Don't throw - this is not critical for user experience
    }
  }

  /**
   * Get pending reminders for a user
   */
  async getPendingReminders(userId: string): Promise<OnboardingReminder[]> {
    try {
      const now = new Date();
      return await db
        .select()
        .from(onboardingReminders)
        .where(
          and(
            eq(onboardingReminders.userId, userId),
            eq(onboardingReminders.status, 'pending'),
            lt(onboardingReminders.scheduledFor, now)
          )
        )
        .orderBy(desc(onboardingReminders.scheduledFor));
    } catch (error) {
      console.error('Error getting pending reminders:', error);
      throw error;
    }
  }

  /**
   * Mark reminder as sent
   */
  async markReminderSent(reminderId: number): Promise<void> {
    try {
      await db
        .update(onboardingReminders)
        .set({
          status: 'sent',
          sentAt: new Date()
        })
        .where(eq(onboardingReminders.id, reminderId));
    } catch (error) {
      console.error('Error marking reminder as sent:', error);
      throw error;
    }
  }

  /**
   * Get feature unlock status for user
   */
  async getFeatureUnlocks(userId: string): Promise<Record<string, boolean>> {
    try {
      const progress = await this.getOnboardingProgress(userId);
      if (!progress) return {};

      const featureUnlocks = progress.featureUnlocks as any || {};
      
      // Convert to simple boolean map
      const unlocks: Record<string, boolean> = {};
      for (const feature in featureUnlocks) {
        unlocks[feature] = true;
      }

      return unlocks;
    } catch (error) {
      console.error('Error getting feature unlocks:', error);
      throw error;
    }
  }

  /**
   * Update reading preferences during onboarding
   */
  async updateReadingPreferences(userId: string, preferences: any): Promise<ReaderOnboardingProgress> {
    try {
      const [updated] = await db
        .update(readerOnboardingProgress)
        .set({
          readingPreferences: preferences,
          updatedAt: new Date()
        })
        .where(eq(readerOnboardingProgress.userId, userId))
        .returning();

      return updated;
    } catch (error) {
      console.error('Error updating reading preferences:', error);
      throw error;
    }
  }

  /**
   * Progressive feature revelation - unlock features based on weeks
   */
  async getWeeklyFeatures(week: number): Promise<string[]> {
    const weeklyFeatures: Record<number, string[]> = {
      1: ['basic_library', 'reading_timer', 'goal_tracking', 'book_search'],
      2: ['reading_analytics', 'mood_tracking', 'achievement_system', 'book_clubs'],
      3: ['offline_reading', 'advanced_analytics', 'reading_challenges', 'community_features'],
      4: ['full_gamification', 'premium_recommendations', 'advanced_goals', 'social_sharing']
    };

    return weeklyFeatures[week] || [];
  }
}

export const readerOnboardingService = new ReaderOnboardingService();