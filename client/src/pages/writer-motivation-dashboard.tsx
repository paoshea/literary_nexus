import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Target,
  Trophy,
  Zap,
  TrendingUp,
  Calendar,
  Clock,
  BookOpen,
  Star,
  Award,
  Users,
  Activity,
  Sparkles,
  Crown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AchievementBadge, AchievementCard, AchievementGrid } from "@/components/ui/achievement-badge";
import { EmojiReactionDisplay, ReactionSummary } from "@/components/ui/emoji-reaction-display";
import { apiRequest } from "@/lib/queryClient";

interface MotivationStats {
  totalWritingSessions: number;
  totalWordsWritten: number;
  currentStreak: number;
  longestStreak: number;
  averageSessionLength: number;
  weeklyGoalProgress: number;
  monthlyGoalProgress: number;
  completedGoals: number;
  level: number;
  experiencePoints: number;
  pointsToNextLevel: number;
}

interface WritingGoal {
  id: string;
  type: "daily" | "weekly" | "monthly";
  target: number;
  current: number;
  unit: "words" | "minutes" | "sessions";
  startDate: string;
  endDate: string;
  isCompleted: boolean;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  category: "milestone" | "consistency" | "productivity" | "community";
  type: "writing" | "reading" | "social";
  tier: "bronze" | "silver" | "gold" | "platinum" | "diamond";
  iconName: string;
  colorScheme: string;
  pointsValue: number;
  isCompleted: boolean;
  progress: number;
  progressRequired: number;
  completedAt?: Date;
}

interface Reaction {
  emoji: string;
  count: number;
  users: Array<{
    id: string;
    name: string;
  }>;
  userReacted: boolean;
}

interface MotivationPost {
  id: string;
  content: string;
  type: "milestone" | "goal_achieved" | "streak" | "personal_best";
  createdAt: string;
  reactions: Reaction[];
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export default function WriterMotivationDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [celebratingAchievement, setCelebratingAchievement] = useState<string | null>(null);

  // Fetch writing analytics
  const { data: motivationStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/writing/analytics"],
    enabled: !!user,
  });

  // Fetch writing goals
  const { data: writingGoals, isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/writing/goals"],
    enabled: !!user,
  });

  // Fetch achievements
  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ["/api/achievements/user-achievements"],
    enabled: !!user,
  });

  // Fetch motivation feed
  const { data: motivationFeed, isLoading: feedLoading } = useQuery({
    queryKey: ["/api/community/posts"],
    enabled: !!user,
  });

  // Reaction mutations
  const addReactionMutation = useMutation({
    mutationFn: async ({ postId, emoji }: { postId: string; emoji: string }) => {
      return await apiRequest("POST", `/api/community/posts/${postId}/reactions`, { emoji });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
    },
  });

  const removeReactionMutation = useMutation({
    mutationFn: async ({ postId, emoji }: { postId: string; emoji: string }) => {
      return await apiRequest("DELETE", `/api/community/posts/${postId}/reactions`, { emoji });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
    },
  });

  // Goal creation mutation
  const createGoalMutation = useMutation({
    mutationFn: async (goalData: Partial<WritingGoal>) => {
      return await apiRequest("POST", "/api/writing/goals", goalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/writing/goals"] });
      toast({
        title: "Goal Created",
        description: "Your writing goal has been set successfully!",
      });
    },
  });

  // Writing session mutation
  const recordSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      return await apiRequest("POST", "/api/writing/sessions", sessionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/writing/analytics"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements/user-achievements"] });
      toast({
        title: "Session Recorded",
        description: "Your writing session has been logged successfully!",
      });
    },
  });

  // Mood entry mutation
  const recordMoodMutation = useMutation({
    mutationFn: async (moodData: any) => {
      return await apiRequest("POST", "/api/writing/mood", moodData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/writing/mood-history"] });
      toast({
        title: "Mood Recorded",
        description: "Your writing mood has been logged successfully!",
      });
    },
  });

  const handleAchievementCelebration = (achievementId: string) => {
    setCelebratingAchievement(achievementId);
    setTimeout(() => setCelebratingAchievement(null), 3000);

    toast({
      title: "Achievement Unlocked!",
      description: "Congratulations on your writing milestone!",
    });
  };

  const handleReactionAdd = (postId: string, emoji: string) => {
    addReactionMutation.mutate({ postId, emoji });
  };

  const handleReactionRemove = (postId: string, emoji: string) => {
    removeReactionMutation.mutate({ postId, emoji });
  };

  // Transform backend data to frontend format with proper type safety
  const transformedStats: MotivationStats = motivationStats
    ? {
        totalWritingSessions: (motivationStats as any).totalSessions || 0,
        totalWordsWritten: (motivationStats as any).totalWords || 0,
        currentStreak: (motivationStats as any).currentStreak || 0,
        longestStreak: (motivationStats as any).longestStreak || 0,
        averageSessionLength: (motivationStats as any).averageSessionLength || 0,
        weeklyGoalProgress: (motivationStats as any).weeklyGoalProgress || 0,
        monthlyGoalProgress: (motivationStats as any).monthlyGoalProgress || 0,
        completedGoals: (motivationStats as any).completedGoals || 0,
        level: (motivationStats as any).level || 1,
        experiencePoints: (motivationStats as any).totalPoints || 0,
        pointsToNextLevel: (motivationStats as any).pointsToNextLevel || 100,
      }
    : {
        totalWritingSessions: 0,
        totalWordsWritten: 0,
        currentStreak: 0,
        longestStreak: 0,
        averageSessionLength: 0,
        weeklyGoalProgress: 0,
        monthlyGoalProgress: 0,
        completedGoals: 0,
        level: 1,
        experiencePoints: 0,
        pointsToNextLevel: 100,
      };

  const transformedGoals: WritingGoal[] = writingGoals
    ? (writingGoals as any[]).map((goal: any) => ({
        id: goal.id.toString(),
        type: goal.type.includes("daily")
          ? ("daily" as const)
          : goal.type.includes("weekly")
          ? ("weekly" as const)
          : ("monthly" as const),
        target: goal.targetValue,
        current: goal.currentProgress,
        unit: goal.type.includes("words")
          ? ("words" as const)
          : goal.type.includes("sessions")
          ? ("sessions" as const)
          : ("minutes" as const),
        startDate: goal.startDate || new Date().toISOString().split("T")[0],
        endDate: goal.endDate || new Date().toISOString().split("T")[0],
        isCompleted: goal.status === "completed",
      }))
    : [];

  const transformedAchievements: Achievement[] = achievements
    ? (achievements as any[]).map((achievement: any) => ({
        id: achievement.achievement?.id || achievement.id,
        name: achievement.achievement?.name || achievement.name,
        description: achievement.achievement?.description || achievement.description,
        category: achievement.achievement?.category || achievement.category,
        type: achievement.achievement?.type || achievement.type,
        tier: achievement.achievement?.tier || achievement.tier,
        iconName: achievement.achievement?.iconName || achievement.iconName,
        colorScheme: achievement.achievement?.colorScheme || achievement.colorScheme,
        pointsValue: achievement.achievement?.pointsValue || achievement.pointsValue,
        isCompleted: achievement.isCompleted || false,
        progress: achievement.progress || 0,
        progressRequired: achievement.progressRequired || 100,
        completedAt: achievement.completedAt,
      }))
    : [];

  const transformedFeed: MotivationPost[] = motivationFeed ? ((motivationFeed as any[]) as MotivationPost[]) : [];

  if (!user) {
    return <div>Please log in to access your motivation dashboard.</div>;
  }

  const levelProgressDenom =
    transformedStats.experiencePoints + transformedStats.pointsToNextLevel || 1;
  const levelProgress =
    (transformedStats.experiencePoints / levelProgressDenom) * 100;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Writer Motivation Dashboard</h1>
          <p className="text-muted-foreground">
            Track your progress, celebrate achievements, and stay motivated
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="text-lg px-4 py-2">
            <Crown className="h-4 w-4 mr-2" />
            Level {transformedStats.level}
          </Badge>
          <Badge variant="outline" className="text-lg px-4 py-2">
            {transformedStats.experiencePoints} XP
          </Badge>
        </div>
      </div>

      {/* Progress to Next Level */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              Progress to Level {transformedStats.level + 1}
            </span>
            <span className="text-sm text-muted-foreground">
              {transformedStats.experiencePoints}/
              {transformedStats.experiencePoints + transformedStats.pointsToNextLevel} XP
            </span>
          </div>
          <Progress value={levelProgress} className="h-3" />
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="community">Community</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Writing Sessions</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {transformedStats.totalWritingSessions}
                </div>
                <p className="text-xs text-muted-foreground">
                  Avg {transformedStats.averageSessionLength} min/session
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Words Written</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {transformedStats.totalWordsWritten.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Across all sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{transformedStats.currentStreak}</div>
                <p className="text-xs text-muted-foreground">
                  Best: {transformedStats.longestStreak} days
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Goals</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{transformedStats.completedGoals}</div>
                <p className="text-xs text-muted-foreground">This month</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Recent Achievements
              </CardTitle>
              <CardDescription>Your latest writing milestones</CardDescription>
            </CardHeader>
            <CardContent>
              <AchievementGrid
                achievements={transformedAchievements
                  .filter((a: Achievement) => a.isCompleted)
                  .slice(0, 8)}
                onAchievementClick={setSelectedAchievement}
                maxDisplay={8}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-6">
          <div className="grid gap-4">
            {transformedGoals.map((goal: WritingGoal) => (
              <Card key={goal.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="capitalize">{goal.type} Goal</CardTitle>
                    <Badge variant={goal.isCompleted ? "default" : "secondary"}>
                      {goal.isCompleted ? "Completed" : "In Progress"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span>
                        {goal.current.toLocaleString()} / {goal.target.toLocaleString()} {goal.unit}
                      </span>
                      <span>{Math.round((goal.current / goal.target) * 100)}%</span>
                    </div>
                    <Progress value={(goal.current / goal.target) * 100} />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Started: {new Date(goal.startDate).toLocaleDateString()}</span>
                      <span>Ends: {new Date(goal.endDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-6">
          <div className="grid gap-4">
            {transformedAchievements.map((achievement: Achievement) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                onCelebrate={() => handleAchievementCelebration(achievement.id)}
              />
            ))}
          </div>
        </TabsContent>

        {/* Community Tab */}
        <TabsContent value="community" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Motivation Feed
              </CardTitle>
              <CardDescription>Celebrate achievements with the writing community</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {transformedFeed.map((post: MotivationPost) => (
                <Card key={post.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                            {post.author.name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-medium">{post.author.name}</span>
                            <p className="text-xs text-muted-foreground">
                              {new Date(post.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {post.type.replace("_", " ")}
                        </Badge>
                      </div>

                      <p className="text-sm">{post.content}</p>

                      <div className="space-y-2">
                        <EmojiReactionDisplay
                          reactions={post.reactions}
                          onReactionAdd={(emoji) => handleReactionAdd(post.id, emoji)}
                          onReactionRemove={(emoji) => handleReactionRemove(post.id, emoji)}
                        />
                        <ReactionSummary reactions={post.reactions} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Achievement Detail Modal */}
      <AnimatePresence>
        {selectedAchievement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedAchievement(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-lg p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <AchievementCard
                achievement={selectedAchievement}
                onCelebrate={() => handleAchievementCelebration(selectedAchievement.id)}
              />
              <Button className="w-full mt-4" onClick={() => setSelectedAchievement(null)}>
                Close
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
