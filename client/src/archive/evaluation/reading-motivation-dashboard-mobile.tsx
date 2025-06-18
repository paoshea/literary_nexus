import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  BookOpen, 
  Target, 
  TrendingUp, 
  Calendar, 
  Award, 
  BarChart3, 
  Heart, 
  Star, 
  Trophy, 
  Medal, 
  Crown, 
  Zap,
  Clock,
  BookMarked,
  Sparkles
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import confetti from 'canvas-confetti';
import { AchievementCelebration } from '@/components/achievement-celebrations';

// Reading-specific form schemas
const goalFormSchema = z.object({
  title: z.string().min(1, "Goal title is required"),
  type: z.enum(["daily_pages", "weekly_books", "monthly_reading_time", "annual_books", "streak_days"]),
  targetValue: z.number().min(1, "Target value must be at least 1"),
  priority: z.enum(["low", "medium", "high"]),
  description: z.string().optional(),
  deadline: z.string().optional(),
});

const sessionFormSchema = z.object({
  bookTitle: z.string().min(1, "Book title is required"),
  pagesRead: z.number().min(1, "Pages read must be at least 1"),
  timeSpent: z.number().min(1, "Time spent must be at least 1 minute"),
  moodBefore: z.number().min(1).max(5),
  moodAfter: z.number().min(1).max(5),
  notes: z.string().optional(),
});

const moodFormSchema = z.object({
  moodLevel: z.number().min(1).max(5),
  energyLevel: z.number().min(1).max(5),
  focusLevel: z.number().min(1).max(5),
  readingContext: z.string().optional(),
});

type GoalFormData = z.infer<typeof goalFormSchema>;
type SessionFormData = z.infer<typeof sessionFormSchema>;
type MoodFormData = z.infer<typeof moodFormSchema>;

interface ReadingStats {
  totalBooksRead: number;
  totalPagesRead: number;
  totalReadingTime: number;
  currentStreak: number;
  longestStreak: number;
  averageReadingSpeed: number;
  favoriteGenres: string[];
  lastReadingSession?: Date;
}

interface ReadingGoal {
  id: number;
  goalType: string;
  targetValue: number;
  currentProgress: number;
  deadline?: Date;
  status: string;
  title: string;
  description?: string;
}

interface ReadingAchievement {
  id: number;
  achievementType: string;
  title: string;
  description?: string;
  tier: string;
  pointsValue: number;
  earnedAt: Date;
  celebrationShown: boolean;
}

interface ReadingTrend {
  date: string;
  pagesRead: number;
  timeSpent: number;
  sessions: number;
}

interface CelebrationEvent {
  type: 'achievement_unlock' | 'level_up' | 'streak_milestone' | 'goal_complete';
  title: string;
  description: string;
  points?: number;
  tier?: string;
  achievement?: any;
  level?: number;
  streak?: number;
  message?: string;
}

export default function ReadingMotivationDashboardMobile() {
  const [goalDialog, setGoalDialog] = useState(false);
  const [sessionDialog, setSessionDialog] = useState(false);
  const [moodDialog, setMoodDialog] = useState(false);
  const [celebrationEvent, setCelebrationEvent] = useState<CelebrationEvent | null>(null);
  const queryClient = useQueryClient();

  // Form setup
  const goalForm = useForm<GoalFormData>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: {
      title: '',
      type: 'daily_pages',
      targetValue: 20,
      priority: 'medium',
      description: '',
      deadline: '',
    },
  });

  const sessionForm = useForm<SessionFormData>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      bookTitle: '',
      pagesRead: 20,
      timeSpent: 45,
      moodBefore: 3,
      moodAfter: 4,
      notes: '',
    },
  });

  const moodForm = useForm<MoodFormData>({
    resolver: zodResolver(moodFormSchema),
    defaultValues: {
      moodLevel: 3,
      energyLevel: 3,
      focusLevel: 3,
      readingContext: '',
    },
  });

  // Fetch reading analytics
  const { data: analytics, isLoading: analyticsLoading, error: analyticsError } = useQuery({
    queryKey: ['/api/reading/analytics'],
    retry: 3,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch reading goals
  const { data: goals, isLoading: goalsLoading, error: goalsError } = useQuery({
    queryKey: ['/api/reading/goals'],
    retry: 3,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch reading achievements
  const { data: achievements, isLoading: achievementsLoading, error: achievementsError } = useQuery({
    queryKey: ['/api/reading/achievements'],
    retry: 3,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch achievement stats
  const { data: achievementStats, isLoading: achievementStatsLoading, error: achievementStatsError } = useQuery({
    queryKey: ['/api/reading/achievement-stats'],
    retry: 3,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch reading trends
  const { data: trends, isLoading: trendsLoading, error: trendsError } = useQuery({
    queryKey: ['/api/reading/trends'],
    retry: 3,
    staleTime: 5 * 60 * 1000,
  });

  // Create goal mutation
  const createGoalMutation = useMutation({
    mutationFn: async (goalData: GoalFormData) => {
      return apiRequest('/api/reading/goals', 'POST', goalData);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      goalForm.reset();
      setGoalDialog(false);
      
      if (data?.newAchievements && Array.isArray(data.newAchievements) && data.newAchievements.length > 0) {
        const achievement = data.newAchievements[0];
        setCelebrationEvent({
          type: 'achievement',
          title: achievement.title,
          description: achievement.description,
          points: achievement.pointsValue,
          tier: achievement.tier,
        });
      }
      
      toast({
        title: "Goal Created!",
        description: "Your reading goal has been successfully created.",
      });
    }
  });

  // Record session mutation
  const recordSessionMutation = useMutation({
    mutationFn: async (sessionData: SessionFormData) => {
      return apiRequest('/api/reading/session', 'POST', sessionData);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/trends'] });
      sessionForm.reset();
      setSessionDialog(false);
      
      if (data?.newAchievements && Array.isArray(data.newAchievements) && data.newAchievements.length > 0) {
        const achievement = data.newAchievements[0];
        setCelebrationEvent({
          type: 'achievement',
          title: achievement.title,
          description: achievement.description,
          points: achievement.pointsValue,
          tier: achievement.tier,
        });
      }
      
      toast({
        title: "Session Recorded!",
        description: "Your reading session has been logged successfully.",
      });
    }
  });

  // Record mood mutation
  const recordMoodMutation = useMutation({
    mutationFn: async (moodData: MoodFormData) => {
      return apiRequest('/api/reading/mood', 'POST', moodData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      moodForm.reset();
      setMoodDialog(false);
      
      toast({
        title: "Mood Recorded!",
        description: "Your reading mood has been tracked.",
      });
    }
  });

  // Handle form submissions
  const handleCreateGoal = (data: GoalFormData) => {
    createGoalMutation.mutate(data);
  };

  const handleRecordSession = (data: SessionFormData) => {
    recordSessionMutation.mutate(data);
  };

  const handleRecordMood = (data: MoodFormData) => {
    recordMoodMutation.mutate(data);
  };

  // Get achievement tier colors
  const getTierColor = (tier: string) => {
    const colors = {
      bronze: 'text-amber-600 bg-amber-50',
      silver: 'text-gray-600 bg-gray-50',
      gold: 'text-yellow-600 bg-yellow-50',
      platinum: 'text-purple-600 bg-purple-50',
      diamond: 'text-blue-600 bg-blue-50',
    };
    return colors[tier as keyof typeof colors] || 'text-gray-600 bg-gray-50';
  };

  // Achievement badge icons
  const getBadgeIcon = (achievementType: string) => {
    const icons = {
      first_book: BookOpen,
      page_milestone: BookMarked,
      streak: Zap,
      speed_reader: Clock,
      genre_explorer: Star,
      daily_reader: Trophy,
      weekly_champion: Medal,
      monthly_master: Crown,
    };
    return icons[achievementType as keyof typeof icons] || Award;
  };

  // Handle API response data with proper type safety
  const analyticsData = analytics as any;
  const stats: ReadingStats = analyticsData?.stats || {
    totalBooksRead: 0,
    totalPagesRead: 0,
    totalReadingTime: 0,
    currentStreak: 0,
    longestStreak: 0,
    averageReadingSpeed: 0,
    favoriteGenres: [],
  };

  const readingTrends: ReadingTrend[] = Array.isArray(trends) ? trends : [];
  const readingGoals: ReadingGoal[] = Array.isArray(goals) ? goals : [];
  const readingAchievements: ReadingAchievement[] = Array.isArray(achievements) ? achievements : [];
  
  // Enhanced achievement stats with proper error handling
  const achievementStatsRaw = achievementStats as any;
  const achievementStatsData = {
    totalEarned: achievementStatsRaw?.totalEarned || 0,
    totalPoints: achievementStatsRaw?.totalPoints || 0,
    inProgress: achievementStatsRaw?.inProgress || 0,
    thisWeek: achievementStatsRaw?.thisWeek || 0,
    recentAchievements: Array.isArray(achievementStatsRaw?.recentAchievements) ? achievementStatsRaw.recentAchievements : [],
  };

  if (analyticsLoading || goalsLoading || achievementsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-md mx-auto">
          <div className="text-center py-8">
            <BookOpen className="mx-auto h-8 w-8 animate-spin text-blue-600" />
            <p className="mt-2 text-gray-600">Loading your reading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-md mx-auto space-y-4">
        {/* Header */}
        <div className="text-center py-6">
          <div className="flex items-center justify-center mb-2">
            <BookOpen className="h-8 w-8 text-blue-600 mr-2" />
            <h1 className="text-2xl font-bold text-gray-900">Reading Motivation</h1>
          </div>
          <p className="text-gray-600">Track your reading journey and celebrate every page</p>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.currentStreak}</div>
              <div className="text-sm text-gray-600">Day Streak</div>
              <div className="mt-1">
                <Badge variant="secondary" className="text-xs">🔥 {stats.longestStreak} best</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.totalBooksRead}</div>
              <div className="text-sm text-gray-600">Books Read</div>
              <div className="mt-1">
                <Badge variant="secondary" className="text-xs">📚 {stats.totalPagesRead} pages</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{Math.floor(stats.totalReadingTime / 60)}</div>
              <div className="text-sm text-gray-600">Hours Read</div>
              <div className="mt-1">
                <Badge variant="secondary" className="text-xs">⏱️ {stats.totalReadingTime % 60}m extra</Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{achievementStatsData.totalEarned}</div>
              <div className="text-sm text-gray-600">Achievements</div>
              <div className="mt-1">
                <Badge variant="secondary" className="text-xs">⭐ {achievementStatsData.totalPoints} pts</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Dialog open={sessionDialog} onOpenChange={setSessionDialog}>
            <DialogTrigger asChild>
              <Button className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white shadow-lg">
                <BookOpen className="mr-2 h-5 w-5" />
                Log Reading Session
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm mx-auto">
              <DialogHeader>
                <DialogTitle>Log Reading Session</DialogTitle>
                <DialogDescription>Record your reading progress</DialogDescription>
              </DialogHeader>
              <Form {...sessionForm}>
                <form onSubmit={sessionForm.handleSubmit(handleRecordSession)} className="space-y-4">
                  <FormField
                    control={sessionForm.control}
                    name="bookTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Book Title</FormLabel>
                        <FormControl>
                          <Input placeholder="What are you reading?" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={sessionForm.control}
                      name="pagesRead"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pages Read</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={sessionForm.control}
                      name="timeSpent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Minutes</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={sessionForm.control}
                      name="moodBefore"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mood Before (1-5)</FormLabel>
                          <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Rate" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">😔 Very Low</SelectItem>
                              <SelectItem value="2">😕 Low</SelectItem>
                              <SelectItem value="3">😐 Neutral</SelectItem>
                              <SelectItem value="4">😊 Good</SelectItem>
                              <SelectItem value="5">😁 Excellent</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={sessionForm.control}
                      name="moodAfter"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mood After (1-5)</FormLabel>
                          <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Rate" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">😔 Very Low</SelectItem>
                              <SelectItem value="2">😕 Low</SelectItem>
                              <SelectItem value="3">😐 Neutral</SelectItem>
                              <SelectItem value="4">😊 Good</SelectItem>
                              <SelectItem value="5">😁 Excellent</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={sessionForm.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Any thoughts about your reading?" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={recordSessionMutation.isPending}
                    >
                      {recordSessionMutation.isPending ? "Recording..." : "Record Session"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <div className="grid grid-cols-2 gap-3">
            <Dialog open={goalDialog} onOpenChange={setGoalDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" className="h-12 bg-white/70 backdrop-blur-sm border-0 shadow-lg">
                  <Target className="mr-2 h-4 w-4" />
                  Set Goal
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm mx-auto">
                <DialogHeader>
                  <DialogTitle>Create Reading Goal</DialogTitle>
                  <DialogDescription>Set a new reading target</DialogDescription>
                </DialogHeader>
                <Form {...goalForm}>
                  <form onSubmit={goalForm.handleSubmit(handleCreateGoal)} className="space-y-4">
                    <FormField
                      control={goalForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Goal Title</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Read daily for a month" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={goalForm.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Goal Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="daily_pages">Daily Pages</SelectItem>
                              <SelectItem value="weekly_books">Weekly Books</SelectItem>
                              <SelectItem value="monthly_reading_time">Monthly Reading Time</SelectItem>
                              <SelectItem value="annual_books">Annual Books</SelectItem>
                              <SelectItem value="streak_days">Reading Streak</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={goalForm.control}
                      name="targetValue"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Value</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              {...field} 
                              onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={goalForm.control}
                      name="priority"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Priority</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={createGoalMutation.isPending}
                      >
                        {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>

            <Dialog open={moodDialog} onOpenChange={setMoodDialog}>
              <DialogTrigger asChild>
                <Button variant="outline" className="h-12 bg-white/70 backdrop-blur-sm border-0 shadow-lg">
                  <Heart className="mr-2 h-4 w-4" />
                  Track Mood
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm mx-auto">
                <DialogHeader>
                  <DialogTitle>Reading Mood</DialogTitle>
                  <DialogDescription>How are you feeling about reading today?</DialogDescription>
                </DialogHeader>
                <Form {...moodForm}>
                  <form onSubmit={moodForm.handleSubmit(handleRecordMood)} className="space-y-4">
                    <FormField
                      control={moodForm.control}
                      name="moodLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Overall Mood (1-5)</FormLabel>
                          <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select your mood" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">😔 Very Low</SelectItem>
                              <SelectItem value="2">😕 Low</SelectItem>
                              <SelectItem value="3">😐 Neutral</SelectItem>
                              <SelectItem value="4">😊 Good</SelectItem>
                              <SelectItem value="5">😁 Excellent</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={moodForm.control}
                      name="energyLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Energy Level (1-5)</FormLabel>
                          <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select energy level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">🔋 Very Low</SelectItem>
                              <SelectItem value="2">🔋 Low</SelectItem>
                              <SelectItem value="3">🔋 Moderate</SelectItem>
                              <SelectItem value="4">🔋 High</SelectItem>
                              <SelectItem value="5">🔋 Very High</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={moodForm.control}
                      name="focusLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Focus Level (1-5)</FormLabel>
                          <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select focus level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="1">🎯 Very Distracted</SelectItem>
                              <SelectItem value="2">🎯 Distracted</SelectItem>
                              <SelectItem value="3">🎯 Moderate</SelectItem>
                              <SelectItem value="4">🎯 Focused</SelectItem>
                              <SelectItem value="5">🎯 Very Focused</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter>
                      <Button 
                        type="submit" 
                        className="w-full" 
                        disabled={recordMoodMutation.isPending}
                      >
                        {recordMoodMutation.isPending ? "Recording..." : "Record Mood"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Tabs for detailed sections */}
        <Tabs defaultValue="goals" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <TabsTrigger value="goals" className="text-xs">Goals</TabsTrigger>
            <TabsTrigger value="achievements" className="text-xs">Badges</TabsTrigger>
            <TabsTrigger value="trends" className="text-xs">Progress</TabsTrigger>
          </TabsList>

          <TabsContent value="goals" className="space-y-3">
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Target className="mr-2 h-5 w-5 text-blue-600" />
                  Active Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.isArray(goals) && goals.length > 0 ? (
                  goals.slice(0, 3).map((goal: any) => (
                    <div key={goal.id} className="p-3 bg-white rounded-lg shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-sm">{goal.title}</h4>
                        <Badge 
                          variant={goal.priority === 'high' ? 'destructive' : 
                                  goal.priority === 'medium' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {goal.priority}
                        </Badge>
                      </div>
                      <Progress 
                        value={(goal.currentProgress / goal.targetValue) * 100} 
                        className="h-2 mb-2" 
                      />
                      <div className="text-xs text-gray-600">
                        {goal.currentProgress} / {goal.targetValue} 
                        {goal.goalType === 'daily_pages' && ' pages'}
                        {goal.goalType === 'weekly_books' && ' books'}
                        {goal.goalType === 'streak_days' && ' days'}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    <Target className="mx-auto h-8 w-8 mb-2 opacity-50" />
                    <p className="text-sm">No active goals yet</p>
                    <p className="text-xs">Create your first reading goal!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-3">
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Award className="mr-2 h-5 w-5 text-yellow-600" />
                  Achievement Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {Array.isArray(achievements) && achievements.length > 0 ? (
                    achievements.slice(0, 9).map((achievement: any) => {
                      const IconComponent = getBadgeIcon(achievement.achievementType);
                      return (
                        <div key={achievement.id} className="text-center p-3 bg-white rounded-lg shadow-sm">
                          <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-2 ${getTierColor(achievement.tier)}`}>
                            <IconComponent className="h-6 w-6" />
                          </div>
                          <h4 className="text-xs font-medium mb-1 leading-tight">{achievement.title}</h4>
                          <Badge variant="secondary" className="text-xs">
                            {achievement.tier}
                          </Badge>
                        </div>
                      );
                    })
                  ) : (
                    Array.from({ length: 9 }, (_, index) => (
                      <div key={index} className="text-center p-3 bg-gray-50 rounded-lg shadow-sm opacity-50">
                        <div className="mx-auto w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mb-2">
                          <Award className="h-6 w-6 text-gray-400" />
                        </div>
                        <div className="text-xs text-gray-400">Locked</div>
                      </div>
                    ))
                  )}
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-yellow-600">{achievementStatsData.totalEarned}</div>
                      <div className="text-xs text-gray-600">Badges Earned</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-blue-600">{achievementStatsData.totalPoints}</div>
                      <div className="text-xs text-gray-600">Total Points</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trends" className="space-y-3">
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="mr-2 h-5 w-5 text-green-600" />
                  Reading Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                {readingTrends && readingTrends.length > 0 ? (
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={readingTrends.slice(-7)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          fontSize={10}
                          tickFormatter={(value) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        />
                        <YAxis fontSize={10} />
                        <Tooltip 
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                          contentStyle={{ fontSize: '12px' }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="pagesRead" 
                          stroke="#3B82F6" 
                          strokeWidth={2}
                          name="Pages Read"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <BarChart3 className="mx-auto h-8 w-8 mb-2 opacity-50" />
                    <p className="text-sm">No reading data yet</p>
                    <p className="text-xs">Start logging sessions to see your progress!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Achievement Celebration */}
        <AchievementCelebration 
          event={celebrationEvent}
          onComplete={() => setCelebrationEvent(null)}
        />
      </div>
    </div>
  );
}