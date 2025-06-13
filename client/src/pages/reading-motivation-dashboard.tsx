import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AchievementCelebration, AnimatedProgressBar, MicroCelebration, type CelebrationEvent } from "@/components/achievement-celebrations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { BookOpen, Target, Award, TrendingUp, Calendar, Clock, User, Star, Flame, Trophy, Medal, Crown, Diamond, BookMarked, Eye, Heart, Users, Zap, PenTool, CheckCircle, Plus, BarChart3, TrendingDown } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { format, subDays, startOfWeek, endOfWeek } from "date-fns";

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

// Form schemas
const goalFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  type: z.enum(["daily_pages", "weekly_books", "monthly_reading_time", "annual_books", "streak_days"]),
  targetValue: z.number().min(1, "Target must be at least 1"),
  deadline: z.string().optional(),
  priority: z.enum(["low", "medium", "high"])
});

const sessionFormSchema = z.object({
  bookTitle: z.string().min(1, "Book title is required"),
  pagesRead: z.number().min(0, "Pages must be positive"),
  timeSpent: z.number().min(1, "Time must be at least 1 minute"),
  moodBefore: z.number().min(1).max(5),
  moodAfter: z.number().min(1).max(5),
  notes: z.string().optional()
});

const moodFormSchema = z.object({
  moodLevel: z.number().min(1).max(5),
  energyLevel: z.number().min(1).max(5),
  focusLevel: z.number().min(1).max(5),
  readingContext: z.string().optional()
});

type GoalFormData = z.infer<typeof goalFormSchema>;
type SessionFormData = z.infer<typeof sessionFormSchema>;
type MoodFormData = z.infer<typeof moodFormSchema>;

export default function ReadingMotivationDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedTab, setSelectedTab] = useState("overview");
  const [newGoalDialog, setNewGoalDialog] = useState(false);
  const [moodDialog, setMoodDialog] = useState(false);
  const [sessionDialog, setSessionDialog] = useState(false);
  const [celebrationEvent, setCelebrationEvent] = useState<CelebrationEvent | null>(null);
  const [previousAchievements, setPreviousAchievements] = useState<any[]>([]);
  const [lastLevel, setLastLevel] = useState<number | null>(null);

  const goalForm = useForm<GoalFormData>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "daily_pages",
      targetValue: 20,
      deadline: "",
      priority: "medium"
    }
  });

  const sessionForm = useForm<SessionFormData>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      bookTitle: "",
      pagesRead: 0,
      timeSpent: 30,
      moodBefore: 3,
      moodAfter: 3,
      notes: ""
    }
  });

  const moodForm = useForm<MoodFormData>({
    resolver: zodResolver(moodFormSchema),
    defaultValues: {
      moodLevel: 3,
      energyLevel: 3,
      focusLevel: 3,
      readingContext: ""
    }
  });

  // Fetch dashboard data
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/reading/analytics'],
    enabled: !!user
  });

  const { data: goals = [], isLoading: isGoalsLoading } = useQuery({
    queryKey: ['/api/reading/goals'],
    enabled: !!user
  });

  const { data: achievements = [], isLoading: achievementsLoading } = useQuery({
    queryKey: ['/api/reading/achievements'],
    enabled: !!user
  });

  const { data: achievementStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/reading/achievement-stats'],
    enabled: !!user
  });

  const { data: readingTrends = [] } = useQuery({
    queryKey: ['/api/reading/trends'],
    enabled: !!user
  });

  // Achievement celebration detection
  useEffect(() => {
    if (!achievements || !achievementStats) return;
    
    const completedAchievements = achievements.filter((a: any) => a.isCompleted);
    const newAchievements = completedAchievements.filter((achievement: any) => 
      !previousAchievements.some((prev: any) => prev.achievement.id === achievement.achievement.id)
    );
    
    if (newAchievements.length > 0 && previousAchievements.length > 0) {
      const newAchievement = newAchievements[0];
      setCelebrationEvent({
        type: 'achievement_unlock',
        achievement: newAchievement.achievement
      });
    }
    
    setPreviousAchievements(completedAchievements);
  }, [achievements, previousAchievements]);

  // Level up detection
  useEffect(() => {
    if (!achievementStats || !analytics) return;
    
    const currentLevel = (analytics as any)?.level || 0;
    
    if (lastLevel !== null && currentLevel > lastLevel) {
      setCelebrationEvent({
        type: 'level_up',
        level: currentLevel,
        points: (currentLevel - lastLevel) * 100
      });
    }
    
    setLastLevel(currentLevel);
  }, [achievementStats, analytics, lastLevel]);

  // Celebration completion handler
  const handleCelebrationComplete = useCallback(() => {
    setCelebrationEvent(null);
  }, []);

  // Progress milestone handler
  const handleProgressMilestone = useCallback((milestone: number) => {
    if (milestone === 100) {
      setCelebrationEvent({
        type: 'goal_complete',
        goalTitle: 'Reading Goal Complete!'
      });
    } else if (milestone % 25 === 0) {
      setCelebrationEvent({
        type: 'streak_milestone',
        milestone,
        description: `${milestone}% progress reached!`
      });
    }
  }, []);

  const stats: ReadingStats = analytics?.stats || {
    totalBooksRead: 0,
    totalPagesRead: 0,
    totalReadingTime: 0,
    currentStreak: 0,
    longestStreak: 0,
    averageReadingSpeed: 0,
    favoriteGenres: [],
  };

  const totalPoints = analytics?.totalPoints || 0;

  // Mutations using apiRequest from queryClient
  const createGoalMutation = useMutation({
    mutationFn: async (goalData: GoalFormData) => {
      const response = await fetch('/api/reading/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goalData)
      });
      if (!response.ok) throw new Error('Failed to create goal');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      setNewGoalDialog(false);
      goalForm.reset();
      toast({
        title: "Goal Created",
        description: "Your reading goal has been created successfully."
      });
      
      // Check for achievement
      if (data.newAchievements && data.newAchievements.length > 0) {
        setCelebrationEvent({
          type: 'achievement_unlock',
          achievement: data.newAchievements[0]
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create goal",
        variant: "destructive"
      });
    }
  });

  const recordSessionMutation = useMutation({
    mutationFn: async (sessionData: SessionFormData) => {
      const response = await fetch('/api/reading/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionData)
      });
      if (!response.ok) throw new Error('Failed to record session');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/achievements'] });
      setSessionDialog(false);
      sessionForm.reset();
      toast({
        title: "Session Recorded",
        description: "Your reading session has been logged successfully."
      });
      
      // Check for new achievements
      if (data.newAchievements && data.newAchievements.length > 0) {
        setCelebrationEvent({
          type: 'achievement_unlock',
          achievement: data.newAchievements[0]
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record session",
        variant: "destructive"
      });
    }
  });

  const recordMoodMutation = useMutation({
    mutationFn: async (moodData: MoodFormData) => {
      const response = await fetch('/api/reading/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(moodData)
      });
      if (!response.ok) throw new Error('Failed to record mood');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      setMoodDialog(false);
      moodForm.reset();
      toast({
        title: "Mood Recorded",
        description: "Your reading mood has been logged successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record mood",
        variant: "destructive"
      });
    }
  });

  // Handle goal creation using form validation
  const handleCreateGoal = (data: GoalFormData) => {
    createGoalMutation.mutate(data);
  };

  // Handle session recording using form validation
  const handleRecordSession = (data: SessionFormData) => {
    recordSessionMutation.mutate(data);
  };

  // Handle mood recording using form validation
  const handleRecordMood = (data: MoodFormData) => {
    recordMoodMutation.mutate(data);
  };

  // Achievement tier colors
  const getTierColor = (tier: string) => {
    const colors = {
      bronze: "text-amber-600 bg-amber-50 border-amber-200",
      silver: "text-gray-600 bg-gray-50 border-gray-200",
      gold: "text-yellow-600 bg-yellow-50 border-yellow-200",
      platinum: "text-purple-600 bg-purple-50 border-purple-200",
      diamond: "text-blue-600 bg-blue-50 border-blue-200",
    };
    return colors[tier as keyof typeof colors] || colors.bronze;
  };

  // Achievement icons
  const getAchievementIcon = (type: string) => {
    if (type.includes("first_book")) return BookOpen;
    if (type.includes("bookworm")) return BookMarked;
    if (type.includes("streak")) return Flame;
    if (type.includes("speed")) return Zap;
    return Award;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading reading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-6">
      {/* Achievement Celebration */}
      {celebrationEvent && (
        <AchievementCelebration
          event={celebrationEvent}
          onComplete={handleCelebrationComplete}
        />
      )}

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Reading Motivation Dashboard</h1>
        <p className="text-muted-foreground">
          Track your reading progress, set goals, and celebrate achievements
        </p>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books Read</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBooksRead}</div>
            <p className="text-xs text-muted-foreground">
              Total completed books
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reading Streak</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.currentStreak}</div>
            <p className="text-xs text-muted-foreground">
              Days in a row
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pages Read</CardTitle>
            <BookMarked className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPagesRead.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Total pages
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Achievement Points</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPoints}</div>
            <p className="text-xs text-muted-foreground">
              {achievements.length} achievements
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Record your reading activity</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Dialog open={sessionDialog} onOpenChange={setSessionDialog}>
                  <DialogTrigger asChild>
                    <Button className="w-full">
                      <BookOpen className="mr-2 h-4 w-4" />
                      Log Reading Session
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Log Reading Session</DialogTitle>
                      <DialogDescription>
                        Record your recent reading activity
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...sessionForm}>
                      <form onSubmit={sessionForm.handleSubmit(handleRecordSession)}>
                        <div className="space-y-4">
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
                                  <FormLabel>Time (minutes)</FormLabel>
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
                        </div>
                        <DialogFooter className="mt-6">
                          <Button type="submit" disabled={recordSessionMutation.isPending}>
                            {recordSessionMutation.isPending ? "Recording..." : "Record Session"}
                          </Button>
                        </DialogFooter>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>

                <Dialog open={moodDialog} onOpenChange={setMoodDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Heart className="mr-2 h-4 w-4" />
                      Track Reading Mood
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Reading Mood Tracker</DialogTitle>
                      <DialogDescription>
                        How are you feeling about your reading today?
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleRecordMood}>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="moodBefore">Mood Before Reading (1-5)</Label>
                          <Select name="moodBefore" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Select mood" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">😔 Very Low</SelectItem>
                              <SelectItem value="2">😕 Low</SelectItem>
                              <SelectItem value="3">😐 Neutral</SelectItem>
                              <SelectItem value="4">😊 Good</SelectItem>
                              <SelectItem value="5">😄 Excellent</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="moodAfter">Mood After Reading (1-5)</Label>
                          <Select name="moodAfter" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Select mood" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">😔 Very Low</SelectItem>
                              <SelectItem value="2">😕 Low</SelectItem>
                              <SelectItem value="3">😐 Neutral</SelectItem>
                              <SelectItem value="4">😊 Good</SelectItem>
                              <SelectItem value="5">😄 Excellent</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="readingContext">Reading Context</Label>
                          <Select name="readingContext" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Where did you read?" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="home">Home</SelectItem>
                              <SelectItem value="commute">Commute</SelectItem>
                              <SelectItem value="break">Break Time</SelectItem>
                              <SelectItem value="leisure">Leisure Time</SelectItem>
                              <SelectItem value="library">Library</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="notes">Notes (optional)</Label>
                          <Textarea
                            id="notes"
                            name="notes"
                            placeholder="Any thoughts about your reading session..."
                          />
                        </div>
                      </div>
                      <DialogFooter className="mt-6">
                        <Button type="submit" disabled={recordMoodMutation.isPending}>
                          {recordMoodMutation.isPending ? "Saving..." : "Save Mood"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>

                <Dialog open={newGoalDialog} onOpenChange={setNewGoalDialog}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Target className="mr-2 h-4 w-4" />
                      Set New Goal
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create Reading Goal</DialogTitle>
                      <DialogDescription>
                        Set a new reading goal to stay motivated
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateGoal}>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="title">Goal Title</Label>
                          <Input
                            id="title"
                            name="title"
                            placeholder="e.g., Read 12 books this year"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="goalType">Goal Type</Label>
                          <Select name="goalType" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Select goal type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="books_per_month">Books per Month</SelectItem>
                              <SelectItem value="pages_per_day">Pages per Day</SelectItem>
                              <SelectItem value="reading_time">Reading Time (minutes)</SelectItem>
                              <SelectItem value="specific_book">Specific Book</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="targetValue">Target Value</Label>
                          <Input
                            id="targetValue"
                            name="targetValue"
                            type="number"
                            placeholder="e.g., 12"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="deadline">Deadline (optional)</Label>
                          <Input
                            id="deadline"
                            name="deadline"
                            type="date"
                          />
                        </div>
                        <div>
                          <Label htmlFor="description">Description (optional)</Label>
                          <Textarea
                            id="description"
                            name="description"
                            placeholder="Additional details about your goal..."
                          />
                        </div>
                      </div>
                      <DialogFooter className="mt-6">
                        <Button type="submit" disabled={createGoalMutation.isPending}>
                          {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          {/* Reading Trends Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Reading Activity (Last 7 Days)</CardTitle>
              <CardDescription>Your daily reading progress</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={readingTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="pagesRead" stroke="#8884d8" name="Pages Read" />
                  <Line type="monotone" dataKey="timeSpent" stroke="#82ca9d" name="Time (mins)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Reading Goals</h3>
              <p className="text-sm text-muted-foreground">Track your reading objectives</p>
            </div>
            <Dialog open={newGoalDialog} onOpenChange={setNewGoalDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Target className="mr-2 h-4 w-4" />
                  New Goal
                </Button>
              </DialogTrigger>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {goals.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Goals Yet</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Set your first reading goal to start tracking your progress
                  </p>
                  <Button onClick={() => setNewGoalDialog(true)}>
                    Create Your First Goal
                  </Button>
                </CardContent>
              </Card>
            ) : (
              goals.map((goal) => (
                <Card key={goal.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{goal.title}</CardTitle>
                        {goal.description && (
                          <CardDescription>{goal.description}</CardDescription>
                        )}
                      </div>
                      <Badge
                        variant={goal.status === "completed" ? "default" : "secondary"}
                        className="capitalize"
                      >
                        {goal.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{goal.currentProgress} / {goal.targetValue}</span>
                      </div>
                      <Progress
                        value={(goal.currentProgress / goal.targetValue) * 100}
                        className="w-full"
                      />
                      {goal.deadline && (
                        <p className="text-sm text-muted-foreground">
                          Deadline: {format(new Date(goal.deadline), "MMM dd, yyyy")}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold">Reading Achievements</h3>
            <p className="text-sm text-muted-foreground">
              Celebrate your reading milestones
            </p>
          </div>

          <div className="grid gap-4">
            {achievements.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <Award className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Achievements Yet</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Start reading to unlock your first achievement
                  </p>
                  <Button onClick={() => setSessionDialog(true)}>
                    Log Your First Session
                  </Button>
                </CardContent>
              </Card>
            ) : (
              achievements.map((achievement) => {
                const IconComponent = getAchievementIcon(achievement.achievementType);
                return (
                  <Card key={achievement.id} className={`border-2 ${getTierColor(achievement.tier)}`}>
                    <CardHeader>
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full ${getTierColor(achievement.tier)}`}>
                          <IconComponent className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <CardTitle className="text-lg">{achievement.title}</CardTitle>
                            <Badge className={getTierColor(achievement.tier)} variant="outline">
                              {achievement.tier.toUpperCase()}
                            </Badge>
                          </div>
                          {achievement.description && (
                            <CardDescription>{achievement.description}</CardDescription>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">{achievement.pointsValue} pts</div>
                          <div className="text-xs text-muted-foreground">
                            {format(new Date(achievement.earnedAt), "MMM dd")}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold">Reading Analytics</h3>
            <p className="text-sm text-muted-foreground">
              Detailed insights into your reading habits
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Detailed Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Reading Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{stats.totalBooksRead}</div>
                    <div className="text-sm text-muted-foreground">Books Completed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{stats.currentStreak}</div>
                    <div className="text-sm text-muted-foreground">Current Streak</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{stats.longestStreak}</div>
                    <div className="text-sm text-muted-foreground">Longest Streak</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{Math.round(stats.totalReadingTime / 60)}h</div>
                    <div className="text-sm text-muted-foreground">Total Hours</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reading Speed */}
            <Card>
              <CardHeader>
                <CardTitle>Reading Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Average Reading Speed</span>
                    <span className="text-sm font-medium">{stats.averageReadingSpeed} WPM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Pages per Session</span>
                    <span className="text-sm font-medium">
                      {stats.totalBooksRead > 0 ? Math.round(stats.totalPagesRead / stats.totalBooksRead) : 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Average Session Time</span>
                    <span className="text-sm font-medium">
                      {stats.totalBooksRead > 0 ? Math.round(stats.totalReadingTime / stats.totalBooksRead) : 0}m
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Progress Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Reading Progress</CardTitle>
              <CardDescription>Your reading activity over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={readingTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="pagesRead" fill="#8884d8" name="Pages Read" />
                  <Bar dataKey="sessions" fill="#82ca9d" name="Reading Sessions" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="badges" className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">Achievement Badges</h2>
            <p className="text-muted-foreground">Track your reading milestones and unlock new achievements</p>
          </div>

          {/* Badge Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col items-center text-center">
                  <Award className="h-8 w-8 text-yellow-500 mb-2" />
                  <div className="text-2xl font-bold text-yellow-500">
                    {achievementStats?.totalEarned || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Badges Earned</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col items-center text-center">
                  <Trophy className="h-8 w-8 text-blue-500 mb-2" />
                  <div className="text-2xl font-bold text-blue-500">
                    {achievementStats?.totalPoints || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Total Points</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col items-center text-center">
                  <Clock className="h-8 w-8 text-green-500 mb-2" />
                  <div className="text-2xl font-bold text-green-500">
                    {achievementStats?.inProgress || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">In Progress</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col items-center text-center">
                  <Star className="h-8 w-8 text-purple-500 mb-2" />
                  <div className="text-2xl font-bold text-purple-500">
                    {achievementStats?.thisWeek || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">This Week</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reading Achievement Categories */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Reading Milestones */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  Reading Milestones
                </CardTitle>
                <CardDescription>Track your reading volume achievements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {achievements.filter((a: any) => a.achievement?.category === 'milestone').map((userAchievement: any, index: number) => {
                    const achievement = userAchievement.achievement;
                    const isCompleted = userAchievement.isCompleted;
                    
                    return (
                      <div key={index} className={`flex items-center gap-3 p-3 rounded-lg border ${isCompleted ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                        <div className={`p-2 rounded-full ${isCompleted ? 'bg-green-100' : 'bg-gray-100'}`}>
                          <BookOpen className={`h-4 w-4 ${isCompleted ? 'text-green-600' : 'text-gray-600'}`} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm">{achievement?.name || 'Achievement'}</h4>
                          <p className="text-xs text-muted-foreground">{achievement?.description || 'Keep reading to unlock this achievement'}</p>
                          <div className="mt-2">
                            <div className="flex justify-between text-xs mb-1">
                              <span>Progress</span>
                              <span>{userAchievement.progress || 0} / {userAchievement.progressRequired || 1}</span>
                            </div>
                            <Progress value={userAchievement.progressPercentage || 0} className="h-1" />
                          </div>
                        </div>
                        {isCompleted && (
                          <div className="text-green-600">
                            <CheckCircle className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Reading Consistency */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-orange-500" />
                  Reading Consistency
                </CardTitle>
                <CardDescription>Build and maintain reading habits</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {achievements.filter((a: any) => a.achievement?.category === 'consistency').map((userAchievement: any, index: number) => {
                    const achievement = userAchievement.achievement;
                    const isCompleted = userAchievement.isCompleted;
                    
                    return (
                      <div key={index} className={`flex items-center gap-3 p-3 rounded-lg border ${isCompleted ? 'bg-orange-50 border-orange-200' : 'bg-gray-50 border-gray-200'}`}>
                        <div className={`p-2 rounded-full ${isCompleted ? 'bg-orange-100' : 'bg-gray-100'}`}>
                          <Flame className={`h-4 w-4 ${isCompleted ? 'text-orange-600' : 'text-gray-600'}`} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm">{achievement?.name || 'Consistency Achievement'}</h4>
                          <p className="text-xs text-muted-foreground">{achievement?.description || 'Maintain a reading streak to unlock this'}</p>
                          <div className="mt-2">
                            <div className="flex justify-between text-xs mb-1">
                              <span>Progress</span>
                              <span>{userAchievement.progress || 0} / {userAchievement.progressRequired || 1}</span>
                            </div>
                            <Progress value={userAchievement.progressPercentage || 0} className="h-1" />
                          </div>
                        </div>
                        {isCompleted && (
                          <div className="text-orange-600">
                            <CheckCircle className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-purple-500" />
                Recent Achievements
              </CardTitle>
              <CardDescription>Your latest reading accomplishments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {achievementStats?.recentAchievements?.slice(0, 5).map((recentAchievement: any, index: number) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <div className="p-2 bg-purple-100 rounded-full">
                      <Trophy className="h-4 w-4 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{recentAchievement.achievement?.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        Earned {new Date(recentAchievement.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-purple-600 font-semibold text-sm">
                      +{recentAchievement.pointsEarned} pts
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-8 text-muted-foreground">
                    <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>Start reading to earn your first achievement!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}