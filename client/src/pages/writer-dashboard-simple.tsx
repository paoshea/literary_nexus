import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { 
  BookOpen, 
  Target, 
  TrendingUp, 
  Award, 
  BarChart3, 
  Clock,
  Plus,
  Zap,
  Flame,
  Calendar,
  Users,
  Crown
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function WriterDashboardSimple() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  
  const [goalDialog, setGoalDialog] = useState(false);
  const [sessionDialog, setSessionDialog] = useState(false);
  const [moodDialog, setMoodDialog] = useState(false);
  
  // Form states
  const [newGoal, setNewGoal] = useState({
    title: '',
    type: 'daily_words',
    targetValue: 500,
    endDate: ''
  });
  
  const [newSession, setNewSession] = useState({
    projectName: 'Novel Draft',
    sessionType: 'draft',
    targetWordCount: 500,
    actualWordCount: 0,
    durationMinutes: 30,
    notes: ''
  });
  
  const [moodEntry, setMoodEntry] = useState({
    mood: 'motivated',
    energy: 3,
    motivation: 3,
    notes: ''
  });

  // Fetch writing analytics
  const { data: writingStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/writing/analytics'],
    enabled: isAuthenticated,
  });

  // Fetch writing goals
  const { data: writingGoals, isLoading: goalsLoading } = useQuery({
    queryKey: ['/api/writing/goals'],
    enabled: isAuthenticated,
  });

  // Fetch writing achievements
  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ['/api/achievements/user-achievements'],
    enabled: isAuthenticated,
  });

  // Create writing goal mutation
  const createGoalMutation = useMutation({
    mutationFn: (goalData: any) => apiRequest('POST', '/api/writing/goals', goalData),
    onSuccess: async (response) => {
      const data = await response.json();
      queryClient.invalidateQueries({ queryKey: ['/api/writing/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/writing/analytics'] });
      
      setGoalDialog(false);
      setNewGoal({ title: '', type: 'daily_words', targetValue: 500, endDate: '' });
      
      toast({
        title: "Writing Goal Created",
        description: "Your new writing goal has been set successfully!"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create writing goal",
        variant: "destructive"
      });
    }
  });

  // Record writing session mutation
  const recordSessionMutation = useMutation({
    mutationFn: (sessionData: any) => apiRequest('POST', '/api/writing/sessions', sessionData),
    onSuccess: async (response) => {
      const data = await response.json();
      queryClient.invalidateQueries({ queryKey: ['/api/writing/analytics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/achievements/user-achievements'] });
      
      setSessionDialog(false);
      setNewSession({ projectName: 'Novel Draft', sessionType: 'draft', targetWordCount: 500, actualWordCount: 0, durationMinutes: 30, notes: '' });
      
      toast({
        title: "Writing Session Recorded",
        description: `Great job! You wrote ${newSession.actualWordCount} words in ${newSession.durationMinutes} minutes.`
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record writing session",
        variant: "destructive"
      });
    }
  });

  // Mood entry mutation
  const recordMoodMutation = useMutation({
    mutationFn: (moodData: any) => apiRequest('POST', '/api/writing/mood', moodData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/mood-history'] });
      
      setMoodDialog(false);
      setMoodEntry({ mood: 'motivated', energy: 3, motivation: 3, notes: '' });
      
      toast({
        title: "Mood Recorded",
        description: "Your writing mood has been logged successfully!"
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

  const handleCreateGoal = () => {
    if (!newGoal.title.trim()) {
      toast({
        title: "Error",
        description: "Please enter a goal title",
        variant: "destructive"
      });
      return;
    }
    
    createGoalMutation.mutate({
      title: newGoal.title,
      type: newGoal.type,
      targetValue: newGoal.targetValue,
      endDate: newGoal.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  };

  const handleRecordSession = () => {
    if (!newSession.actualWordCount || newSession.actualWordCount <= 0) {
      toast({
        title: "Error",
        description: "Please enter the number of words written",
        variant: "destructive"
      });
      return;
    }
    
    recordSessionMutation.mutate(newSession);
  };

  const handleRecordMood = () => {
    recordMoodMutation.mutate(moodEntry);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Writer Dashboard</CardTitle>
            <CardDescription>Sign in to access your writing analytics and achievements</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => window.location.href = '/auth/login'}>
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Transform backend data safely with type assertions
  const stats = writingStats ? {
    totalSessions: (writingStats as any).totalSessions || 0,
    totalWords: (writingStats as any).totalWords || 0,
    currentStreak: (writingStats as any).currentStreak || 0,
    longestStreak: (writingStats as any).longestStreak || 0,
    averageWordsPerSession: (writingStats as any).averageWordsPerSession || 0,
    level: (writingStats as any).level || 1,
    totalPoints: (writingStats as any).totalPoints || 0
  } : {
    totalSessions: 0,
    totalWords: 0,
    currentStreak: 0,
    longestStreak: 0,
    averageWordsPerSession: 0,
    level: 1,
    totalPoints: 0
  };

  const goals = Array.isArray(writingGoals) ? writingGoals : [];
  const userAchievements = Array.isArray(achievements) ? achievements : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 -mt-14 pt-14 lg:mt-0 lg:pt-0">
      <div className="container mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Writer Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">Track your writing progress and stay motivated</p>
          </div>
          <div className="flex items-center gap-4 mt-4 sm:mt-0">
            <Badge variant="secondary" className="text-lg px-4 py-2">
              <Crown className="h-4 w-4 mr-2" />
              Level {stats.level}
            </Badge>
            <Badge variant="outline" className="text-lg px-4 py-2">
              {stats.totalPoints} XP
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="sessions">Sessions</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Words Written</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalWords.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Across {stats.totalSessions} sessions</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                  <Flame className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.currentStreak}</div>
                  <p className="text-xs text-muted-foreground">Days writing</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Words/Session</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{Math.round(stats.averageWordsPerSession)}</div>
                  <p className="text-xs text-muted-foreground">Per writing session</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{goals.filter((g: any) => g.status === 'active').length}</div>
                  <p className="text-xs text-muted-foreground">Goals in progress</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Dialog open={sessionDialog} onOpenChange={setSessionDialog}>
                <DialogTrigger asChild>
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="flex flex-col items-center justify-center p-6">
                      <Plus className="h-8 w-8 mb-2 text-blue-600" />
                      <h3 className="font-semibold">Record Writing Session</h3>
                      <p className="text-sm text-muted-foreground text-center">Log your writing progress</p>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                <DialogContent aria-describedby="session-dialog-description">
                  <DialogHeader>
                    <DialogTitle>Record Writing Session</DialogTitle>
                    <DialogDescription id="session-dialog-description">Log your writing session details</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="project">Project Name</Label>
                      <Input
                        id="project"
                        value={newSession.projectName}
                        onChange={(e) => setNewSession({...newSession, projectName: e.target.value})}
                        placeholder="Novel Draft, Blog Post, etc."
                      />
                    </div>
                    <div>
                      <Label htmlFor="words">Words Written</Label>
                      <Input
                        id="words"
                        type="number"
                        value={newSession.actualWordCount}
                        onChange={(e) => setNewSession({...newSession, actualWordCount: parseInt(e.target.value) || 0})}
                        placeholder="500"
                      />
                    </div>
                    <div>
                      <Label htmlFor="duration">Duration (minutes)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={newSession.durationMinutes}
                        onChange={(e) => setNewSession({...newSession, durationMinutes: parseInt(e.target.value) || 0})}
                        placeholder="30"
                      />
                    </div>
                    <div>
                      <Label htmlFor="notes">Notes (optional)</Label>
                      <Textarea
                        id="notes"
                        value={newSession.notes}
                        onChange={(e) => setNewSession({...newSession, notes: e.target.value})}
                        placeholder="How did the session go?"
                      />
                    </div>
                    <Button onClick={handleRecordSession} className="w-full" disabled={recordSessionMutation.isPending}>
                      {recordSessionMutation.isPending ? "Recording..." : "Record Session"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={goalDialog} onOpenChange={setGoalDialog}>
                <DialogTrigger asChild>
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="flex flex-col items-center justify-center p-6">
                      <Target className="h-8 w-8 mb-2 text-green-600" />
                      <h3 className="font-semibold">Set New Goal</h3>
                      <p className="text-sm text-muted-foreground text-center">Create a writing goal</p>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                <DialogContent aria-describedby="goal-dialog-description">
                  <DialogHeader>
                    <DialogTitle>Create Writing Goal</DialogTitle>
                    <DialogDescription id="goal-dialog-description">Set a new writing goal to stay motivated</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="goal-title">Goal Title</Label>
                      <Input
                        id="goal-title"
                        value={newGoal.title}
                        onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                        placeholder="Daily Writing Goal"
                      />
                    </div>
                    <div>
                      <Label htmlFor="goal-type">Goal Type</Label>
                      <Select value={newGoal.type} onValueChange={(value) => setNewGoal({...newGoal, type: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select goal type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily_words">Daily Words</SelectItem>
                          <SelectItem value="weekly_sessions">Weekly Sessions</SelectItem>
                          <SelectItem value="project_completion">Project Completion</SelectItem>
                          <SelectItem value="habit_building">Habit Building</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="target">Target Value</Label>
                      <Input
                        id="target"
                        type="number"
                        value={newGoal.targetValue}
                        onChange={(e) => setNewGoal({...newGoal, targetValue: parseInt(e.target.value) || 0})}
                        placeholder="500"
                      />
                    </div>
                    <div>
                      <Label htmlFor="end-date">End Date</Label>
                      <Input
                        id="end-date"
                        type="date"
                        value={newGoal.endDate}
                        onChange={(e) => setNewGoal({...newGoal, endDate: e.target.value})}
                      />
                    </div>
                    <Button onClick={handleCreateGoal} className="w-full" disabled={createGoalMutation.isPending}>
                      {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={moodDialog} onOpenChange={setMoodDialog}>
                <DialogTrigger asChild>
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="flex flex-col items-center justify-center p-6">
                      <Zap className="h-8 w-8 mb-2 text-purple-600" />
                      <h3 className="font-semibold">Track Mood</h3>
                      <p className="text-sm text-muted-foreground text-center">Log your writing mood</p>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                <DialogContent aria-describedby="mood-dialog-description">
                  <DialogHeader>
                    <DialogTitle>Track Writing Mood</DialogTitle>
                    <DialogDescription id="mood-dialog-description">How are you feeling about writing today?</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="mood">Mood</Label>
                      <Select value={moodEntry.mood} onValueChange={(value) => setMoodEntry({...moodEntry, mood: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select mood" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="excited">Excited</SelectItem>
                          <SelectItem value="motivated">Motivated</SelectItem>
                          <SelectItem value="neutral">Neutral</SelectItem>
                          <SelectItem value="tired">Tired</SelectItem>
                          <SelectItem value="frustrated">Frustrated</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Energy Level: {moodEntry.energy}</Label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={moodEntry.energy}
                        onChange={(e) => setMoodEntry({...moodEntry, energy: parseInt(e.target.value)})}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <Label>Motivation Level: {moodEntry.motivation}</Label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={moodEntry.motivation}
                        onChange={(e) => setMoodEntry({...moodEntry, motivation: parseInt(e.target.value)})}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <Label htmlFor="mood-notes">Notes (optional)</Label>
                      <Textarea
                        id="mood-notes"
                        value={moodEntry.notes}
                        onChange={(e) => setMoodEntry({...moodEntry, notes: e.target.value})}
                        placeholder="Any thoughts about your writing today?"
                      />
                    </div>
                    <Button onClick={handleRecordMood} className="w-full" disabled={recordMoodMutation.isPending}>
                      {recordMoodMutation.isPending ? "Recording..." : "Record Mood"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </TabsContent>

          {/* Goals Tab */}
          <TabsContent value="goals" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Writing Goals</h2>
              <Dialog open={goalDialog} onOpenChange={setGoalDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Goal
                  </Button>
                </DialogTrigger>
              </Dialog>
            </div>

            {goalsLoading ? (
              <div className="text-center py-8">Loading goals...</div>
            ) : goals.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Goals Yet</h3>
                  <p className="text-muted-foreground mb-4">Set your first writing goal to start tracking progress</p>
                  <Dialog open={goalDialog} onOpenChange={setGoalDialog}>
                    <DialogTrigger asChild>
                      <Button>Create Your First Goal</Button>
                    </DialogTrigger>
                  </Dialog>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {goals.map((goal: any) => (
                  <Card key={goal.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{goal.title}</CardTitle>
                        <Badge variant={goal.status === 'completed' ? 'default' : 'secondary'}>
                          {goal.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress</span>
                            <span>{goal.currentProgress} / {goal.targetValue}</span>
                          </div>
                          <Progress value={(goal.currentProgress / goal.targetValue) * 100} />
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <p>Type: {goal.type.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}</p>
                          {goal.endDate && <p>Due: {new Date(goal.endDate).toLocaleDateString()}</p>}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements" className="space-y-6">
            <h2 className="text-2xl font-bold">Writing Achievements</h2>
            
            {achievementsLoading ? (
              <div className="text-center py-8">Loading achievements...</div>
            ) : userAchievements.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Award className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No Achievements Yet</h3>
                  <p className="text-muted-foreground">Start writing to unlock your first achievement!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userAchievements.map((userAchievement: any) => {
                  const achievement = userAchievement.achievement || userAchievement;
                  return (
                    <Card key={achievement.id} className={`${userAchievement.isCompleted ? 'bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20' : ''}`}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{achievement.name}</CardTitle>
                          <Badge variant={userAchievement.isCompleted ? 'default' : 'outline'}>
                            {achievement.tier}
                          </Badge>
                        </div>
                        <CardDescription>{achievement.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{userAchievement.progress} / {userAchievement.progressRequired}</span>
                            </div>
                            <Progress value={userAchievement.progressPercentage || 0} />
                          </div>
                          <div className="flex items-center justify-between">
                            <Badge variant="outline">{achievement.pointsValue} XP</Badge>
                            {userAchievement.isCompleted && (
                              <Badge variant="default">
                                <Award className="h-3 w-3 mr-1" />
                                Completed
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Sessions Tab */}
          <TabsContent value="sessions" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Writing Sessions</h2>
              <Dialog open={sessionDialog} onOpenChange={setSessionDialog}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Record Session
                  </Button>
                </DialogTrigger>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Session Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.totalSessions}</div>
                    <div className="text-sm text-muted-foreground">Total Sessions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.totalWords.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">Total Words</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{Math.round(stats.averageWordsPerSession)}</div>
                    <div className="text-sm text-muted-foreground">Avg Words/Session</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.currentStreak}</div>
                    <div className="text-sm text-muted-foreground">Current Streak</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}