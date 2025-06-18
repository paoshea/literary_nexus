import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { toast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { 
  BookOpen, 
  Target, 
  TrendingUp, 
  Award, 
  BarChart3, 
  Heart, 
  Star, 
  Trophy, 
  Clock,
  Plus
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ReadingStats {
  totalBooksRead: number;
  totalPagesRead: number;
  totalReadingTime: number;
  currentStreak: number;
  longestStreak: number;
  averageReadingSpeed: number;
  favoriteGenres: string[];
}

export default function ReadingMotivationDashboardMobileNew() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  
  // Check URL parameters to determine initial tab
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || 'overview';
  
  const [goalDialog, setGoalDialog] = useState(false);
  const [sessionDialog, setSessionDialog] = useState(false);
  const [moodDialog, setMoodDialog] = useState(initialTab === 'mood');

  // Form states
  const [goalForm, setGoalForm] = useState({
    title: '',
    type: 'daily_pages',
    targetValue: 0,
    priority: 'medium',
    description: '',
    deadline: ''
  });

  const [sessionForm, setSessionForm] = useState({
    bookTitle: '',
    pagesRead: 0,
    timeSpent: 0,
    notes: ''
  });

  const [moodForm, setMoodForm] = useState({
    moodLevel: 5,
    energyLevel: 5,
    focusLevel: 5,
    readingContext: ''
  });

  // Fetch data with proper error handling
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/reading/analytics'],
    enabled: !!user && isAuthenticated,
    retry: false,
  });

  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ['/api/reading/goals'],
    enabled: !!user && isAuthenticated,
    retry: false,
  });

  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ['/api/reading/achievements'],
    enabled: !!user && isAuthenticated,
    retry: false,
  });

  const { data: achievementStats, isLoading: achievementStatsLoading } = useQuery({
    queryKey: ['/api/reading/achievement-stats'],
    enabled: !!user && isAuthenticated,
    retry: false,
  });

  const { data: trends, isLoading: trendsLoading } = useQuery({
    queryKey: ['/api/reading/trends'],
    enabled: !!user && isAuthenticated,
    retry: false,
  });

  // Create goal mutation
  const createGoalMutation = useMutation({
    mutationFn: async (goalData: any) => {
      return apiRequest('/api/reading/goals', 'POST', goalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      setGoalForm({
        title: '',
        type: 'daily_pages',
        targetValue: 0,
        priority: 'medium',
        description: '',
        deadline: ''
      });
      setGoalDialog(false);
      toast({
        title: "Goal Created!",
        description: "Your reading goal has been successfully created.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create goal. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Record session mutation
  const recordSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      return apiRequest('/api/reading/session', 'POST', sessionData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/trends'] });
      setSessionForm({
        bookTitle: '',
        pagesRead: 0,
        timeSpent: 0,
        notes: ''
      });
      setSessionDialog(false);
      toast({
        title: "Session Recorded!",
        description: "Your reading session has been logged successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record session. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Record mood mutation
  const recordMoodMutation = useMutation({
    mutationFn: async (moodData: any) => {
      // Clean the data to avoid circular references
      const cleanData = {
        moodLevel: moodData.moodLevel,
        energyLevel: moodData.energyLevel,
        focusLevel: moodData.focusLevel,
        readingContext: moodData.readingContext || ''
      };
      return apiRequest('/api/reading/mood', 'POST', cleanData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      setMoodForm({
        moodLevel: 5,
        energyLevel: 5,
        focusLevel: 5,
        readingContext: ''
      });
      setMoodDialog(false);
      toast({
        title: "Mood Recorded!",
        description: "Your reading mood has been logged successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record mood. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Safe data extraction - handle direct API response structure
  const stats: ReadingStats = {
    totalBooksRead: analytics?.totalBooksRead || 0,
    totalPagesRead: analytics?.totalPagesRead || 0,
    totalReadingTime: analytics?.totalReadingTime || 0,
    currentStreak: analytics?.currentStreak || 0,
    longestStreak: analytics?.longestStreak || 0,
    averageReadingSpeed: analytics?.averageReadingSpeed || 0,
    favoriteGenres: analytics?.favoriteGenres || [],
  };

  const readingTrends = Array.isArray(trends) ? trends : [];
  const readingGoals = Array.isArray(goals) ? goals : [];
  const readingAchievements = Array.isArray(achievements) ? achievements : [];
  
  const achievementStatsData = {
    totalEarned: achievementStats?.totalEarned || 0,
    totalPoints: achievementStats?.totalPoints || 0,
    inProgress: achievementStats?.inProgress || 0,
    thisWeek: achievementStats?.thisWeek || 0,
    recentAchievements: Array.isArray(achievementStats?.recentAchievements) ? achievementStats.recentAchievements : [],
  };

  // Form handlers
  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (goalForm.title && goalForm.targetValue > 0) {
      createGoalMutation.mutate(goalForm);
    }
  };

  const handleRecordSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (sessionForm.bookTitle && sessionForm.pagesRead > 0) {
      recordSessionMutation.mutate(sessionForm);
    }
  };

  const handleRecordMood = (e: React.FormEvent) => {
    e.preventDefault();
    recordMoodMutation.mutate(moodForm);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-blue-600 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
            <p className="text-gray-600">Please log in to access your reading dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (analyticsLoading || goalsLoading || achievementsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="animate-spin mx-auto h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
            <p className="text-gray-600">Loading your reading dashboard...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full mx-auto p-4 max-w-sm sm:max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Reading Dashboard</h1>
          <p className="text-gray-600">Track your reading journey</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.totalBooksRead}</div>
              <div className="text-sm text-gray-600">Books Read</div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.totalPagesRead}</div>
              <div className="text-sm text-gray-600">Pages Read</div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">{Math.round(stats.totalReadingTime / 60)} hrs</div>
              <div className="text-sm text-gray-600">Reading Time</div>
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
        <div className="grid grid-cols-2 gap-2 mb-6">
          <Dialog open={goalDialog} onOpenChange={setGoalDialog}>
            <DialogTrigger asChild>
              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 text-sm">
                <Target className="mr-1 h-4 w-4" />
                Set Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Reading Goal</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateGoal} className="space-y-4">
                <div>
                  <Label htmlFor="goal-title">Goal Title</Label>
                  <Input
                    id="goal-title"
                    value={goalForm.title}
                    onChange={(e) => setGoalForm({...goalForm, title: e.target.value})}
                    placeholder="e.g., Read 5 books this month"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="goal-type">Goal Type</Label>
                  <Select value={goalForm.type} onValueChange={(value) => setGoalForm({...goalForm, type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily_pages">Daily Pages</SelectItem>
                      <SelectItem value="weekly_books">Weekly Books</SelectItem>
                      <SelectItem value="monthly_reading_time">Monthly Reading Time</SelectItem>
                      <SelectItem value="annual_books">Annual Books</SelectItem>
                      <SelectItem value="streak_days">Reading Streak</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="target-value">Target Value</Label>
                  <Input
                    id="target-value"
                    type="number"
                    value={goalForm.targetValue}
                    onChange={(e) => setGoalForm({...goalForm, targetValue: parseInt(e.target.value) || 0})}
                    min="1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="goal-priority">Priority</Label>
                  <Select value={goalForm.priority} onValueChange={(value) => setGoalForm({...goalForm, priority: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full" disabled={createGoalMutation.isPending}>
                  {createGoalMutation.isPending ? 'Creating...' : 'Create Goal'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={sessionDialog} onOpenChange={setSessionDialog}>
            <DialogTrigger asChild>
              <Button className="w-full bg-green-600 hover:bg-green-700 text-white py-3">
                <BookOpen className="mr-2 h-4 w-4" />
                Log Reading Session
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Log Reading Session</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleRecordSession} className="space-y-4">
                <div>
                  <Label htmlFor="book-title">Book Title</Label>
                  <Input
                    id="book-title"
                    value={sessionForm.bookTitle}
                    onChange={(e) => setSessionForm({...sessionForm, bookTitle: e.target.value})}
                    placeholder="Enter book title"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="pages-read">Pages Read</Label>
                  <Input
                    id="pages-read"
                    type="number"
                    value={sessionForm.pagesRead}
                    onChange={(e) => setSessionForm({...sessionForm, pagesRead: parseInt(e.target.value) || 0})}
                    min="1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="time-spent">Time Spent (minutes)</Label>
                  <Input
                    id="time-spent"
                    type="number"
                    value={sessionForm.timeSpent}
                    onChange={(e) => setSessionForm({...sessionForm, timeSpent: parseInt(e.target.value) || 0})}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="session-notes">Notes (optional)</Label>
                  <Textarea
                    id="session-notes"
                    value={sessionForm.notes}
                    onChange={(e) => setSessionForm({...sessionForm, notes: e.target.value})}
                    placeholder="How did this reading session go?"
                    rows={3}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={recordSessionMutation.isPending}>
                  {recordSessionMutation.isPending ? 'Recording...' : 'Record Session'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={moodDialog} onOpenChange={setMoodDialog}>
            <DialogTrigger asChild>
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white h-12 text-sm">
                <Heart className="mr-1 h-4 w-4" />
                Log Mood
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Track Reading Mood</DialogTitle>
                <DialogDescription>
                  Record your current mood, energy, and focus levels while reading
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleRecordMood} className="space-y-4">
                <div className="space-y-2">
                  <Label>Mood Level: {moodForm.moodLevel}/10</Label>
                  <Slider
                    value={[moodForm.moodLevel]}
                    onValueChange={(value) => setMoodForm({...moodForm, moodLevel: value[0]})}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Energy Level: {moodForm.energyLevel}/10</Label>
                  <Slider
                    value={[moodForm.energyLevel]}
                    onValueChange={(value) => setMoodForm({...moodForm, energyLevel: value[0]})}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Focus Level: {moodForm.focusLevel}/10</Label>
                  <Slider
                    value={[moodForm.focusLevel]}
                    onValueChange={(value) => setMoodForm({...moodForm, focusLevel: value[0]})}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
                <div>
                  <Label htmlFor="reading-context">Reading Context (optional)</Label>
                  <Textarea
                    id="reading-context"
                    value={moodForm.readingContext}
                    onChange={(e) => setMoodForm({...moodForm, readingContext: e.target.value})}
                    placeholder="Where are you reading? How are you feeling?"
                    rows={3}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={recordMoodMutation.isPending}>
                  {recordMoodMutation.isPending ? 'Recording...' : 'Record Mood'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="goals" className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-10 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="goals" className="text-xs sm:text-sm py-2">Goals</TabsTrigger>
            <TabsTrigger value="achievements" className="text-xs sm:text-sm py-2">Badges</TabsTrigger>
            <TabsTrigger value="trends" className="text-xs sm:text-sm py-2">Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="goals" className="space-y-3">
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Target className="mr-2 h-5 w-5 text-blue-600" />
                  Reading Goals
                </CardTitle>
              </CardHeader>
              <CardContent>
                {readingGoals.length > 0 ? (
                  <div className="space-y-3">
                    {readingGoals.slice(0, 3).map((goal: any, index: number) => (
                      <div key={index} className="p-3 bg-white rounded-lg shadow-sm">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-medium">{goal.title || `Goal ${index + 1}`}</h4>
                          <Badge variant={goal.status === 'completed' ? 'default' : 'secondary'}>
                            {goal.status || 'active'}
                          </Badge>
                        </div>
                        <Progress value={goal.progress || 0} className="h-2" />
                        <div className="text-xs text-gray-600 mt-1">
                          {goal.currentProgress || 0} / {goal.targetValue || 0} {goal.type?.replace('_', ' ') || 'units'}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <Target className="mx-auto h-8 w-8 mb-2 opacity-50" />
                    <p className="text-sm">No reading goals yet</p>
                    <p className="text-xs">Create your first goal to get started!</p>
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
                  {Array.isArray(readingAchievements) && readingAchievements.length > 0 ? (
                    readingAchievements.slice(0, 9).map((achievement: any, index: number) => (
                      <div key={index} className="text-center p-3 bg-white rounded-lg shadow-sm">
                        <div className="mx-auto w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center mb-2">
                          <Trophy className="h-6 w-6 text-yellow-600" />
                        </div>
                        <h4 className="text-xs font-medium mb-1 leading-tight">{achievement.title || `Badge ${index + 1}`}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {achievement.tier || 'bronze'}
                        </Badge>
                      </div>
                    ))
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
      </div>
    </div>
  );
}