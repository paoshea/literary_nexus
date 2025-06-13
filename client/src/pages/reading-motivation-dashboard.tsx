import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Target, Award, TrendingUp, Calendar, Clock, User, Star, Flame, Trophy, Medal, Crown, Diamond, BookMarked, Eye, Heart, Users, Zap } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { format, subDays, startOfWeek, endOfWeek } from "date-fns";
import { AchievementCelebration } from "@/components/achievement-celebrations";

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

export default function ReadingMotivationDashboard() {
  const [selectedTab, setSelectedTab] = useState("overview");
  const [newGoalDialog, setNewGoalDialog] = useState(false);
  const [moodDialog, setMoodDialog] = useState(false);
  const [sessionDialog, setSessionDialog] = useState(false);
  const [celebratingAchievement, setCelebratingAchievement] = useState<ReadingAchievement | null>(null);
  
  const queryClient = useQueryClient();

  // Fetch reading analytics
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["/api/reading/analytics"],
    refetchInterval: 30000,
  });

  const stats: ReadingStats = analytics?.stats || {
    totalBooksRead: 0,
    totalPagesRead: 0,
    totalReadingTime: 0,
    currentStreak: 0,
    longestStreak: 0,
    averageReadingSpeed: 0,
    favoriteGenres: [],
  };

  const goals: ReadingGoal[] = analytics?.goals || [];
  const achievements: ReadingAchievement[] = analytics?.achievements || [];
  const readingTrends: ReadingTrend[] = analytics?.readingTrends || [];
  const totalPoints = analytics?.totalPoints || 0;

  // Create reading goal mutation
  const createGoalMutation = useMutation({
    mutationFn: (goalData: any) => fetch("/api/reading/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(goalData),
    }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reading/analytics"] });
      setNewGoalDialog(false);
    },
  });

  // Record reading session mutation
  const recordSessionMutation = useMutation({
    mutationFn: (sessionData: any) => fetch("/api/reading/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sessionData),
    }).then(res => res.json()),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/reading/analytics"] });
      setSessionDialog(false);
      
      // Check for new achievements
      if (data.newAchievements && data.newAchievements.length > 0) {
        setCelebratingAchievement(data.newAchievements[0]);
      }
    },
  });

  // Record mood mutation
  const recordMoodMutation = useMutation({
    mutationFn: (moodData: any) => fetch("/api/reading/mood", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(moodData),
    }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reading/analytics"] });
      setMoodDialog(false);
    },
  });

  // Handle goal creation
  const handleCreateGoal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    createGoalMutation.mutate({
      goalType: formData.get("goalType"),
      targetValue: parseInt(formData.get("targetValue") as string),
      title: formData.get("title"),
      description: formData.get("description"),
      deadline: formData.get("deadline") ? new Date(formData.get("deadline") as string) : null,
    });
  };

  // Handle session recording
  const handleRecordSession = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    recordSessionMutation.mutate({
      bookId: 1, // Default book ID for demo
      pagesRead: parseInt(formData.get("pagesRead") as string),
      timeSpent: parseInt(formData.get("timeSpent") as string),
    });
  };

  // Handle mood recording
  const handleRecordMood = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    
    recordMoodMutation.mutate({
      moodBefore: parseInt(formData.get("moodBefore") as string),
      moodAfter: parseInt(formData.get("moodAfter") as string),
      energyLevel: parseInt(formData.get("energyLevel") as string),
      focusLevel: parseInt(formData.get("focusLevel") as string),
      comprehensionLevel: parseInt(formData.get("comprehensionLevel") as string),
      readingContext: formData.get("readingContext"),
      notes: formData.get("notes"),
      pagesRead: parseInt(formData.get("pagesRead") as string) || 0,
      timeSpent: parseInt(formData.get("timeSpent") as string) || 0,
    });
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
      {celebratingAchievement && (
        <AchievementCelebration
          achievement={celebratingAchievement}
          onComplete={() => setCelebratingAchievement(null)}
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
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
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
                    <form onSubmit={handleRecordSession}>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="pagesRead">Pages Read</Label>
                          <Input
                            id="pagesRead"
                            name="pagesRead"
                            type="number"
                            placeholder="e.g., 20"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="timeSpent">Time Spent (minutes)</Label>
                          <Input
                            id="timeSpent"
                            name="timeSpent"
                            type="number"
                            placeholder="e.g., 45"
                            required
                          />
                        </div>
                      </div>
                      <DialogFooter className="mt-6">
                        <Button type="submit" disabled={recordSessionMutation.isPending}>
                          {recordSessionMutation.isPending ? "Recording..." : "Record Session"}
                        </Button>
                      </DialogFooter>
                    </form>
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
      </Tabs>
    </div>
  );
}