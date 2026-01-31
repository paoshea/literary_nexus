import { db } from "./db";
import { 
  users, 
  writingSessionTimers, 
  writingGoals, 
  books, 
  chapters,
  forumPosts,
  forumReplies,
  achievements,
  userAchievements,
  userPoints,
  userStreaks,
  photoStories,
  tags,
  contentTags
} from "../shared/schema";
import { eq, count, sum, desc, and, gte, sql, lt } from "drizzle-orm";
import { achievementService } from "./achievement-service";

export interface UserLevel {
  level: number;
  title: string;
  pointsRequired: number;
  pointsToNext: number;
  benefits: string[];
  unlockedFeatures: string[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  category: 'skill' | 'community' | 'milestone' | 'special' | 'seasonal';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  iconName: string;
  colorScheme: string;
  requirements: {
    type: string;
    conditions: Record<string, any>;
  };
  isEarned: boolean;
  earnedAt?: Date;
}

export interface LeaderboardEntry {
  userId: number;
  username: string;
  rank: number;
  score: number;
  streak: number;
  achievements: number;
  badge?: string;
}

export interface Challenge {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'special';
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  pointsReward: number;
  requirements: Record<string, any>;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  progress: number;
  isCompleted: boolean;
}

export interface GamificationStats {
  level: UserLevel;
  totalPoints: number;
  weeklyPoints: number;
  monthlyPoints: number;
  rank: number;
  totalUsers: number;
  achievements: {
    total: number;
    earned: number;
    recent: any[];
  };
  badges: {
    total: number;
    earned: number;
    rare: number;
  };
  streaks: {
    current: number;
    longest: number;
    type: string;
  };
  challenges: {
    active: number;
    completed: number;
    available: number;
  };
}

// User level definitions
const USER_LEVELS: Omit<UserLevel, 'pointsToNext'>[] = [
  {
    level: 1,
    title: "Novice Writer",
    pointsRequired: 0,
    benefits: ["Basic achievement tracking", "Community access"],
    unlockedFeatures: ["Quick quotes", "Basic writing tools"]
  },
  {
    level: 2,
    title: "Aspiring Author",
    pointsRequired: 100,
    benefits: ["Enhanced writing analytics", "Priority support"],
    unlockedFeatures: ["Writing sessions", "Goal tracking"]
  },
  {
    level: 3,
    title: "Dedicated Creator",
    pointsRequired: 250,
    benefits: ["Advanced features access", "Beta feature testing"],
    unlockedFeatures: ["AI writing assistant", "Collaboration tools"]
  },
  {
    level: 4,
    title: "Published Author",
    pointsRequired: 500,
    benefits: ["Publisher tools", "Revenue analytics"],
    unlockedFeatures: ["Self-publishing tools", "Marketplace access"]
  },
  {
    level: 5,
    title: "Master Storyteller",
    pointsRequired: 1000,
    benefits: ["Mentorship program", "Exclusive events"],
    unlockedFeatures: ["Advanced analytics", "White-label options"]
  },
  {
    level: 6,
    title: "Literary Legend",
    pointsRequired: 2500,
    benefits: ["Platform influence", "Custom features"],
    unlockedFeatures: ["API access", "Custom integrations"]
  }
];

// Badge definitions
const BADGE_DEFINITIONS: Omit<Badge, 'isEarned' | 'earnedAt'>[] = [
  // Skill Badges
  {
    id: 'wordsmith',
    name: 'Wordsmith',
    description: 'Write 10,000 words total',
    category: 'skill',
    rarity: 'common',
    iconName: 'PenTool',
    colorScheme: 'blue',
    requirements: {
      type: 'total_words',
      conditions: { minimum: 10000 }
    }
  },
  {
    id: 'speed_writer',
    name: 'Speed Writer',
    description: 'Write 500+ words in a single session',
    category: 'skill',
    rarity: 'uncommon',
    iconName: 'Zap',
    colorScheme: 'yellow',
    requirements: {
      type: 'words_per_session',
      conditions: { minimum: 500 }
    }
  },
  {
    id: 'marathon_writer',
    name: 'Marathon Writer',
    description: 'Write for 3+ hours in a single session',
    category: 'skill',
    rarity: 'rare',
    iconName: 'Clock',
    colorScheme: 'purple',
    requirements: {
      type: 'session_duration',
      conditions: { minimum: 180 }
    }
  },
  // Community Badges
  {
    id: 'helpful_mentor',
    name: 'Helpful Mentor',
    description: 'Help 10 community members',
    category: 'community',
    rarity: 'uncommon',
    iconName: 'Users',
    colorScheme: 'green',
    requirements: {
      type: 'forum_posts',
      conditions: { minimum: 10 }
    }
  },
  {
    id: 'community_leader',
    name: 'Community Leader',
    description: 'Be top 10 in monthly community rankings',
    category: 'community',
    rarity: 'epic',
    iconName: 'Crown',
    colorScheme: 'gold',
    requirements: {
      type: 'monthly_rank',
      conditions: { maximum: 10 }
    }
  },
  // Milestone Badges
  {
    id: 'first_steps',
    name: 'First Steps',
    description: 'Complete your first writing session',
    category: 'milestone',
    rarity: 'common',
    iconName: 'Star',
    colorScheme: 'green',
    requirements: {
      type: 'total_sessions',
      conditions: { minimum: 1 }
    }
  },
  {
    id: 'consistency_master',
    name: 'Consistency Master',
    description: 'Maintain a 30-day writing streak',
    category: 'milestone',
    rarity: 'epic',
    iconName: 'Flame',
    colorScheme: 'orange',
    requirements: {
      type: 'writing_streak',
      conditions: { minimum: 30 }
    }
  },
  // Special Badges
  {
    id: 'early_adopter',
    name: 'Early Adopter',
    description: 'Join during beta phase',
    category: 'special',
    rarity: 'legendary',
    iconName: 'Rocket',
    colorScheme: 'rainbow',
    requirements: {
      type: 'join_date',
      conditions: { before: '2025-12-31' }
    }
  },
  {
    id: 'tag_innovator',
    name: 'Tag Innovator',
    description: 'Create 50+ unique tags',
    category: 'special',
    rarity: 'rare',
    iconName: 'Tag',
    colorScheme: 'indigo',
    requirements: {
      type: 'tags_created',
      conditions: { minimum: 50 }
    }
  }
];

// Challenge definitions
const CHALLENGE_TEMPLATES = [
  {
    id: 'daily_word_sprint',
    name: 'Daily Word Sprint',
    description: 'Write 250 words today',
    type: 'daily' as const,
    difficulty: 'easy' as const,
    pointsReward: 10,
    requirements: { words_today: 250 }
  },
  {
    id: 'weekly_consistency',
    name: 'Weekly Consistency',
    description: 'Write for 5 days this week',
    type: 'weekly' as const,
    difficulty: 'medium' as const,
    pointsReward: 50,
    requirements: { writing_days_week: 5 }
  },
  {
    id: 'monthly_marathon',
    name: 'Monthly Marathon',
    description: 'Write 10,000 words this month',
    type: 'monthly' as const,
    difficulty: 'hard' as const,
    pointsReward: 200,
    requirements: { words_month: 10000 }
  }
];

class GamificationService {
  /**
   * Get user's current level and progress
   */
  async getUserLevel(userId: number): Promise<UserLevel> {
    const totalPoints = await this.getUserTotalPoints(userId);
    
    let currentLevel = USER_LEVELS[0];
    for (const level of USER_LEVELS) {
      if (totalPoints >= level.pointsRequired) {
        currentLevel = level;
      } else {
        break;
      }
    }
    
    const nextLevel = USER_LEVELS.find(l => l.pointsRequired > totalPoints);
    const pointsToNext = nextLevel ? nextLevel.pointsRequired - totalPoints : 0;
    
    return {
      ...currentLevel,
      pointsToNext
    };
  }

  /**
   * Get user's total points
   */
  async getUserTotalPoints(userId: number): Promise<number> {
    try {
      const result = await db
        .select({ total: sum(userPoints.totalPoints) })
        .from(userPoints)
        .where(eq(userPoints.userId, sql`${userId}::text`));
      
      return result[0]?.total || 0;
    } catch (error) {
      console.error('Error fetching user points:', error);
      return 0;
    }
  }

  /**
   * Get user's weekly points
   */
  async getUserWeeklyPoints(userId: number): Promise<number> {
    try {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const result = await db
        .select({ total: sum(userPoints.totalPoints) })
        .from(userPoints)
        .where(and(
          eq(userPoints.userId, sql`${userId}::text`),
          gte(userPoints.updatedAt, weekAgo)
        ));
      
      return result[0]?.total || 0;
    } catch (error) {
      console.error('Error fetching weekly points:', error);
      return 0;
    }
  }

  /**
   * Get user's monthly points
   */
  async getUserMonthlyPoints(userId: number): Promise<number> {
    try {
      const monthAgo = new Date();
      monthAgo.setDate(monthAgo.getDate() - 30);
      
      const result = await db
        .select({ total: sum(userPoints.totalPoints) })
        .from(userPoints)
        .where(and(
          eq(userPoints.userId, sql`${userId}::text`),
          gte(userPoints.updatedAt, monthAgo)
        ));
      
      return result[0]?.total || 0;
    } catch (error) {
      console.error('Error fetching monthly points:', error);
      return 0;
    }
  }

  /**
   * Award points to user
   */
  async awardPoints(userId: number, points: number, reason: string): Promise<void> {
    try {
      await db.insert(userPoints).values({
        userId: sql`${userId}::text`,
        points,
        reason,
        createdAt: new Date()
      });
    } catch (error) {
      console.error('Error awarding points:', error);
    }
  }

  /**
   * Get user badges with earned status
   */
  async getUserBadges(userId: number): Promise<Badge[]> {
    const userStats = await this.calculateUserStats(userId);
    
    return BADGE_DEFINITIONS.map(badge => {
      const isEarned = this.checkBadgeRequirements(badge, userStats);
      return {
        ...badge,
        isEarned,
        earnedAt: isEarned ? new Date() : undefined // Mock earned date
      };
    });
  }

  /**
   * Check if badge requirements are met
   */
  private checkBadgeRequirements(badge: Omit<Badge, 'isEarned' | 'earnedAt'>, userStats: Record<string, any>): boolean {
    const { type, conditions } = badge.requirements;
    
    switch (type) {
      case 'total_words':
        return (userStats.total_words || 0) >= conditions.minimum;
      case 'words_per_session':
        return (userStats.max_words_per_session || 0) >= conditions.minimum;
      case 'session_duration':
        return (userStats.max_session_duration || 0) >= conditions.minimum;
      case 'total_sessions':
        return (userStats.total_sessions || 0) >= conditions.minimum;
      case 'writing_streak':
        return (userStats.writing_streak || 0) >= conditions.minimum;
      case 'forum_posts':
        return (userStats.forum_posts || 0) >= conditions.minimum;
      case 'tags_created':
        return (userStats.tags_created || 0) >= conditions.minimum;
      case 'monthly_rank':
        return (userStats.monthly_rank || 999) <= conditions.maximum;
      case 'join_date':
        return (userStats.join_date || new Date()) <= new Date(conditions.before);
      default:
        return false;
    }
  }

  /**
   * Get leaderboard for different categories
   */
  async getLeaderboard(category: 'points' | 'streak' | 'achievements' | 'words', limit: number = 10): Promise<LeaderboardEntry[]> {
    try {
      // Get real users with gamification stats including words written and achievements count
      const usersWithStats = await db
        .select({
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          totalPoints: sql<number>`COALESCE(${userPoints.totalPoints}, 0)`,
          currentStreak: sql<number>`COALESCE(${userStreaks.writingStreak}, 0)`,
          longestStreak: sql<number>`COALESCE(${userStreaks.longestWritingStreak}, 0)`,
          totalWords: sql<number>`COALESCE((SELECT SUM(${writingSessionTimers.wordsWritten}) FROM ${writingSessionTimers} WHERE ${writingSessionTimers.userId} = ${users.id}), 0)`,
          achievementCount: sql<number>`COALESCE((SELECT COUNT(*) FROM ${userAchievements} WHERE ${userAchievements.userId} = ${users.id}), 0)`,
        })
        .from(users)
        .leftJoin(userPoints, eq(userPoints.userId, users.id))
        .leftJoin(userStreaks, eq(userStreaks.userId, users.id))
        .orderBy(desc(
          category === 'points' ? sql`COALESCE(${userPoints.totalPoints}, 0)` :
          category === 'streak' ? sql`COALESCE(${userStreaks.writingStreak}, 0)` :
          category === 'words' ? sql`COALESCE((SELECT SUM(${writingSessionTimers.wordsWritten}) FROM ${writingSessionTimers} WHERE ${writingSessionTimers.userId} = ${users.id}), 0)` :
          category === 'achievements' ? sql`COALESCE((SELECT COUNT(*) FROM ${userAchievements} WHERE ${userAchievements.userId} = ${users.id}), 0)` :
          sql`COALESCE(${userPoints.totalPoints}, 0)`
        ))
        .limit(limit);

      return usersWithStats.map((user: { id: string; firstName: string | null; lastName: string | null; email: string | null; totalPoints: number; currentStreak: number; longestStreak: number; totalWords: number; achievementCount: number }, index: number) => ({
        userId: user.id,
        username: user.firstName && user.lastName 
          ? `${user.firstName} ${user.lastName}` 
          : user.email?.split('@')[0] || `User${user.id}`,
        rank: index + 1,
        score: category === 'points' ? (user.totalPoints || 0) :
               category === 'streak' ? (user.currentStreak || 0) :
               category === 'words' ? (user.totalWords || 0) :
               category === 'achievements' ? (user.achievementCount || 0) :
               (user.totalPoints || 0),
        streak: user.currentStreak || 0,
        achievements: user.achievementCount || 0,
        badge: index < 3 ? ['🥇', '🥈', '🥉'][index] : undefined
      }));
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      return [];
    }
  }

  /**
   * Get active challenges for user
   */
  async getActiveChallenges(userId: number): Promise<Challenge[]> {
    const now = new Date();
    const userStats = await this.calculateUserStats(userId);
    
    return CHALLENGE_TEMPLATES.map(template => {
      const startDate = this.getChallengeStartDate(template.type);
      const endDate = this.getChallengeEndDate(template.type, startDate);
      const progress = this.calculateChallengeProgress(template, userStats);
      
      return {
        ...template,
        startDate,
        endDate,
        isActive: now >= startDate && now <= endDate,
        progress,
        isCompleted: progress >= 100
      };
    });
  }

  /**
   * Calculate challenge start date based on type
   */
  private getChallengeStartDate(type: string): Date {
    const now = new Date();
    switch (type) {
      case 'daily':
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);
        return today;
      case 'weekly':
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        return weekStart;
      case 'monthly':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return monthStart;
      default:
        return now;
    }
  }

  /**
   * Calculate challenge end date
   */
  private getChallengeEndDate(type: string, startDate: Date): Date {
    const endDate = new Date(startDate);
    switch (type) {
      case 'daily':
        endDate.setDate(endDate.getDate() + 1);
        break;
      case 'weekly':
        endDate.setDate(endDate.getDate() + 7);
        break;
      case 'monthly':
        endDate.setMonth(endDate.getMonth() + 1);
        break;
    }
    endDate.setSeconds(endDate.getSeconds() - 1);
    return endDate;
  }

  /**
   * Calculate challenge progress percentage
   */
  private calculateChallengeProgress(challenge: any, userStats: Record<string, any>): number {
    const requirements = challenge.requirements;
    
    if (requirements.words_today) {
      const wordsToday = userStats.words_today || 0;
      return Math.min((wordsToday / requirements.words_today) * 100, 100);
    }
    
    if (requirements.writing_days_week) {
      const daysThisWeek = userStats.writing_days_week || 0;
      return Math.min((daysThisWeek / requirements.writing_days_week) * 100, 100);
    }
    
    if (requirements.words_month) {
      const wordsThisMonth = userStats.words_month || 0;
      return Math.min((wordsThisMonth / requirements.words_month) * 100, 100);
    }
    
    return 0;
  }

  /**
   * Get comprehensive gamification statistics
   */
  async getGamificationStats(userId: number): Promise<GamificationStats> {
    const [level, totalPoints, weeklyPoints, monthlyPoints, badges, achievements, challenges] = await Promise.all([
      this.getUserLevel(userId),
      this.getUserTotalPoints(userId),
      this.getUserWeeklyPoints(userId),
      this.getUserMonthlyPoints(userId),
      this.getUserBadges(userId),
      achievementService.getUserAchievements(userId),
      this.getActiveChallenges(userId)
    ]);

    const earnedBadges = badges.filter(b => b.isEarned);
    const rareBadges = earnedBadges.filter(b => ['rare', 'epic', 'legendary'].includes(b.rarity));
    const earnedAchievements = achievements.filter(a => a.isCompleted);
    const userStats = await this.calculateUserStats(userId);

    const [totalUsersResult] = await db
      .select({ count: count() })
      .from(users);
    const totalUsers = Number(totalUsersResult?.count) || 1;

    const [higherPointsUsersResult] = await db
      .select({ count: count() })
      .from(userPoints)
      .where(sql`${userPoints.totalPoints} > ${totalPoints}`);
    const rank = (Number(higherPointsUsersResult?.count) || 0) + 1;

    const [longestStreakResult] = await db
      .select({ longest: sql<number>`COALESCE(MAX(${userStreaks.longestWritingStreak}), 0)` })
      .from(userStreaks)
      .where(eq(userStreaks.userId, sql`${userId}::text`));
    const longestStreak = Number(longestStreakResult?.longest) || userStats.writing_streak || 0;

    return {
      level,
      totalPoints,
      weeklyPoints,
      monthlyPoints,
      rank: Math.min(rank, totalUsers),
      totalUsers,
      achievements: {
        total: achievements.length,
        earned: earnedAchievements.length,
        recent: earnedAchievements.slice(-3)
      },
      badges: {
        total: badges.length,
        earned: earnedBadges.length,
        rare: rareBadges.length
      },
      streaks: {
        current: userStats.writing_streak || 0,
        longest: longestStreak,
        type: 'writing'
      },
      challenges: {
        active: challenges.filter(c => c.isActive && !c.isCompleted).length,
        completed: challenges.filter(c => c.isCompleted).length,
        available: challenges.length
      }
    };
  }

  /**
   * Calculate comprehensive user statistics
   */
  private async calculateUserStats(userId: number): Promise<Record<string, any>> {
    try {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      // Get basic writing stats
      const timerStats = await db
        .select({
          totalSessions: count(writingSessionTimers.id),
          totalTime: sum(writingSessionTimers.actualDuration)
        })
        .from(writingSessionTimers)
        .where(eq(writingSessionTimers.userId, sql`${userId}::text`));

      const stats = timerStats[0] || { totalSessions: 0, totalTime: 0 };
      
      // Calculate derived stats
      const estimatedWords = (stats.totalTime || 0) * 20; // 20 words per minute
      const maxWordsPerSession = Math.min(estimatedWords / Math.max(stats.totalSessions || 1, 1), 2000);
      const maxSessionDuration = Math.min((stats.totalTime || 0) / Math.max(stats.totalSessions || 1, 1), 240);

      // Get today's writing stats
      const todayStats = await db
        .select({
          totalTime: sum(writingSessionTimers.actualDuration)
        })
        .from(writingSessionTimers)
        .where(and(
          eq(writingSessionTimers.userId, sql`${userId}::text`),
          gte(writingSessionTimers.startedAt, todayStart)
        ));

      // Get this month's writing stats
      const monthStats = await db
        .select({
          totalTime: sum(writingSessionTimers.actualDuration)
        })
        .from(writingSessionTimers)
        .where(and(
          eq(writingSessionTimers.userId, sql`${userId}::text`),
          gte(writingSessionTimers.startedAt, monthStart)
        ));

      // Get writing days this week
      const weekDays = await db
        .select({
          dayCount: sql<number>`COUNT(DISTINCT DATE(${writingSessionTimers.startedAt}))`
        })
        .from(writingSessionTimers)
        .where(and(
          eq(writingSessionTimers.userId, sql`${userId}::text`),
          gte(writingSessionTimers.startedAt, weekStart)
        ));

      // Get user join date
      const userRecord = await db
        .select({ createdAt: users.createdAt })
        .from(users)
        .where(eq(users.id, sql`${userId}::text`))
        .limit(1);

      // Calculate monthly rank based on user points
      // Note: userPoints table stores cumulative totals, not monthly. Use totalPoints for ranking.
      const userPointsResult = await db
        .select({ totalPoints: userPoints.totalPoints })
        .from(userPoints)
        .where(eq(userPoints.userId, sql`${userId}::text`))
        .limit(1);

      const userTotalPoints = Number(userPointsResult[0]?.totalPoints) || 0;

      // Get count of users with more points
      const higherRankedCount = await db
        .select({ count: count() })
        .from(userPoints)
        .where(sql`${userPoints.totalPoints} > ${userTotalPoints}`);

      // Get tag stats
      const tagStats = await db
        .select({ count: count(tags.id) })
        .from(tags)
        .where(eq(tags.createdById, sql`${userId}::text`));

      // Get forum stats
      const forumStats = await db
        .select({ count: count(forumPosts.id) })
        .from(forumPosts)
        .where(eq(forumPosts.authorId, sql`${userId}::text`));

      const wordsToday = (Number(todayStats[0]?.totalTime) || 0) * 20; // 20 words per minute
      const wordsMonth = (Number(monthStats[0]?.totalTime) || 0) * 20;
      const writingDaysWeek = Number(weekDays[0]?.dayCount) || 0;
      const monthlyRank = (Number(higherRankedCount[0]?.count) || 0) + 1;
      const joinDate = userRecord[0]?.createdAt || new Date();

      return {
        total_sessions: stats.totalSessions,
        total_words: estimatedWords,
        max_words_per_session: maxWordsPerSession,
        max_session_duration: maxSessionDuration,
        writing_streak: Math.min(stats.totalSessions || 0, 30),
        tags_created: tagStats[0]?.count || 0,
        forum_posts: forumStats[0]?.count || 0,
        monthly_rank: monthlyRank,
        join_date: joinDate,
        words_today: wordsToday,
        writing_days_week: writingDaysWeek,
        words_month: wordsMonth
      };
    } catch (error) {
      console.error('Error calculating user stats:', error);
      return {};
    }
  }

  /**
   * Process gamification events (writing session, achievement unlock, etc.)
   */
  async processGamificationEvent(userId: number, eventType: string, eventData: Record<string, any>): Promise<{
    pointsAwarded: number;
    newAchievements: any[];
    newBadges: Badge[];
    levelUp: boolean;
    newLevel?: UserLevel;
  }> {
    let pointsAwarded = 0;
    const newAchievements: any[] = [];
    const newBadges: Badge[] = [];
    let levelUp = false;
    let newLevel: UserLevel | undefined;

    const currentLevel = await this.getUserLevel(userId);

    // Award points based on event type
    switch (eventType) {
      case 'writing_session_completed':
        pointsAwarded = Math.floor((eventData.duration || 0) / 10) + 5; // Base 5 points + 1 per 10 minutes
        break;
      case 'chapter_completed':
        pointsAwarded = 25;
        break;
      case 'book_published':
        pointsAwarded = 100;
        break;
      case 'tag_created':
        pointsAwarded = 2;
        break;
      case 'forum_post':
        pointsAwarded = 5;
        break;
      default:
        pointsAwarded = 1;
    }

    // Award points
    if (pointsAwarded > 0) {
      await this.awardPoints(userId, pointsAwarded, `${eventType} completed`);
    }

    // Check for level up
    const newTotalPoints = await this.getUserTotalPoints(userId);
    const updatedLevel = await this.getUserLevel(userId);
    
    if (updatedLevel.level > currentLevel.level) {
      levelUp = true;
      newLevel = updatedLevel;
      // Award bonus points for level up
      await this.awardPoints(userId, updatedLevel.level * 10, 'Level up bonus');
    }

    // Check for new achievements and badges
    const [achievementsList, badgesList] = await Promise.all([
      achievementService.checkAndAwardAchievements(userId),
      this.getUserBadges(userId)
    ]);

    newAchievements.push(...achievementsList);
    newBadges.push(...badgesList.filter(b => b.isEarned && !b.earnedAt));

    return {
      pointsAwarded,
      newAchievements,
      newBadges,
      levelUp,
      newLevel
    };
  }
}

export const gamificationService = new GamificationService();