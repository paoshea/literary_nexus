import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getUserTier } from "@/lib/subscription-utils";
import type { WritingStats, BookWithProgress } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  BookOpen, 
  PenTool, 
  Target, 
  TrendingUp, 
  Clock,
  Award,
  BarChart3,
  Edit3,
  Library,
  Lightbulb,
  ArrowRight,
  Lock,
  Star,
  Plus,
  Flame,
  Zap,
  Calendar,
  Brain
} from "lucide-react";
import { Link } from "wouter";
import { InspirationalQuote } from "@/components/inspirational-quote";
import {
  GOALS_GROWTH, POWER_TOOLS, TAGS_ORG, ANALYTICS_HUB,
  PUBLISHING_REVENUE, COMMUNITY_HUB, PLATFORM_ACCOUNT,
  type PlatformNavItem
} from "@/lib/platform-nav-items";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, AreaChart, Area } from 'recharts';

export default function WriterDashboard() {
  const { user, isAuthenticated } = useAuth();
  const userTier = getUserTier(user);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [sessionDialogOpen, setSessionDialogOpen] = useState(false);
  
  const [newGoal, setNewGoal] = useState({
    title: '',
    type: 'daily_words',
    targetValue: 500,
    endDate: ''
  });
  
  const [newSession, setNewSession] = useState({
    projectName: '',
    sessionType: 'draft',
    targetWordCount: 500,
    actualWordCount: 0,
    durationMinutes: 30,
    notes: ''
  });

  const { data: writingStats, isLoading: statsLoading } = useQuery<WritingStats>({
    queryKey: ['/api/writing/stats'],
    enabled: !!user
  });

  const { data: books = [], isLoading: booksLoading } = useQuery<BookWithProgress[]>({
    queryKey: ['/api/author/books'],
    enabled: !!user
  });

  const { data: writingGoals = [], isLoading: goalsLoading } = useQuery<any[]>({
    queryKey: ['/api/writing/goals'],
    enabled: !!user
  });

  const { data: writingAnalytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ['/api/writing/analytics'],
    enabled: !!user
  });

  const isLoading = statsLoading || booksLoading;

  const createGoalMutation = useMutation({
    mutationFn: (goalData: any) => apiRequest('POST', '/api/writing/goals', goalData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/writing/analytics'] });
      setGoalDialogOpen(false);
      setNewGoal({ title: '', type: 'daily_words', targetValue: 500, endDate: '' });
      toast({
        title: "Goal Created",
        description: "Your writing goal has been set successfully!"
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

  const recordSessionMutation = useMutation({
    mutationFn: (sessionData: any) => apiRequest('POST', '/api/writing/sessions', sessionData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/analytics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/writing/stats'] });
      setSessionDialogOpen(false);
      setNewSession({ projectName: '', sessionType: 'draft', targetWordCount: 500, actualWordCount: 0, durationMinutes: 30, notes: '' });
      toast({
        title: "Session Recorded",
        description: `Great job! You wrote ${newSession.actualWordCount} words in ${newSession.durationMinutes} minutes.`
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record session",
        variant: "destructive"
      });
    }
  });

  const handleCreateGoal = () => {
    if (!newGoal.title.trim()) {
      toast({ title: "Error", description: "Please enter a goal title", variant: "destructive" });
      return;
    }
    createGoalMutation.mutate(newGoal);
  };

  const handleRecordSession = () => {
    if (newSession.actualWordCount <= 0) {
      toast({ title: "Error", description: "Please enter words written", variant: "destructive" });
      return;
    }
    recordSessionMutation.mutate(newSession);
  };

  const getAnalyticsAccess = () => {
    switch (userTier) {
      case 'free': return { hasAccess: false, requiredTier: 'Author ($12.99/mo)' };
      case 'reader': return { hasAccess: false, requiredTier: 'Author ($12.99/mo)' };
      case 'author':
      case 'self_publisher':
      case 'publisher':
      case 'platform_owner':
        return { hasAccess: true, requiredTier: null };
      default: return { hasAccess: false, requiredTier: 'Author ($12.99/mo)' };
    }
  };

  const analyticsAccess = getAnalyticsAccess();

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Please log in to access your writing dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-64 bg-muted animate-pulse rounded" />
            <div className="h-4 w-48 bg-muted animate-pulse rounded" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-16 bg-muted animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const recentBooks = books.slice(0, 3);
  const totalWordCount = writingStats?.totalWords || 0;
  const booksInProgress = books.filter((book: any) => book.status === 'draft').length;
  const completedBooks = books.filter((book: any) => book.status === 'published').length;

  const weeklyData = writingAnalytics?.weeklyProgress || [
    { day: 'Mon', words: 0 },
    { day: 'Tue', words: 0 },
    { day: 'Wed', words: 0 },
    { day: 'Thu', words: 0 },
    { day: 'Fri', words: 0 },
    { day: 'Sat', words: 0 },
    { day: 'Sun', words: 0 },
  ];

  const monthlyData = writingAnalytics?.monthlyProgress || [
    { week: 'Week 1', words: 0 },
    { week: 'Week 2', words: 0 },
    { week: 'Week 3', words: 0 },
    { week: 'Week 4', words: 0 },
  ];

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
            Your Library & Writing Experience
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your writing journey and creative progress
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="px-3 py-1">
            {userTier === 'free' ? 'Free Writer' : 
             userTier === 'reader' ? 'Reader' :
             userTier === 'author' ? 'Author' :
             userTier === 'self_publisher' ? 'Self-Publisher' :
             userTier === 'publisher' ? 'Publisher' : 
             'Platform Owner'}
          </Badge>
        </div>
      </div>

      <InspirationalQuote />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Total Books</p>
                <p className="text-2xl font-bold">{books.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Edit3 className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{booksInProgress}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Award className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{completedBooks}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <PenTool className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Total Words</p>
                <p className="text-2xl font-bold">{totalWordCount.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Target className="w-4 h-4" />
              Set Writing Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Writing Goal</DialogTitle>
              <DialogDescription>Set a new writing goal to track your progress</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="goal-title">Goal Title</Label>
                <Input
                  id="goal-title"
                  placeholder="e.g., Write 1000 words daily"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="goal-type">Goal Type</Label>
                <Select value={newGoal.type} onValueChange={(value) => setNewGoal({ ...newGoal, type: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select goal type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily_words">Daily Words</SelectItem>
                    <SelectItem value="weekly_words">Weekly Words</SelectItem>
                    <SelectItem value="monthly_words">Monthly Words</SelectItem>
                    <SelectItem value="book_completion">Complete Book</SelectItem>
                    <SelectItem value="writing_streak">Writing Streak</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="target-value">Target Value</Label>
                <Input
                  id="target-value"
                  type="number"
                  value={newGoal.targetValue}
                  onChange={(e) => setNewGoal({ ...newGoal, targetValue: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">End Date (Optional)</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={newGoal.endDate}
                  onChange={(e) => setNewGoal({ ...newGoal, endDate: e.target.value })}
                />
              </div>
              <Button onClick={handleCreateGoal} className="w-full" disabled={createGoalMutation.isPending}>
                {createGoalMutation.isPending ? 'Creating...' : 'Create Goal'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={sessionDialogOpen} onOpenChange={setSessionDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Clock className="w-4 h-4" />
              Record Session
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Writing Session</DialogTitle>
              <DialogDescription>Log your writing session to track progress</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="project-name">Project Name</Label>
                <Input
                  id="project-name"
                  placeholder="e.g., My Novel"
                  value={newSession.projectName}
                  onChange={(e) => setNewSession({ ...newSession, projectName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="session-type">Session Type</Label>
                <Select value={newSession.sessionType} onValueChange={(value) => setNewSession({ ...newSession, sessionType: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select session type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Drafting</SelectItem>
                    <SelectItem value="edit">Editing</SelectItem>
                    <SelectItem value="revision">Revision</SelectItem>
                    <SelectItem value="outline">Outlining</SelectItem>
                    <SelectItem value="research">Research</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="words-written">Words Written</Label>
                  <Input
                    id="words-written"
                    type="number"
                    value={newSession.actualWordCount}
                    onChange={(e) => setNewSession({ ...newSession, actualWordCount: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={newSession.durationMinutes}
                    onChange={(e) => setNewSession({ ...newSession, durationMinutes: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="session-notes">Notes (Optional)</Label>
                <Textarea
                  id="session-notes"
                  placeholder="How did the session go?"
                  value={newSession.notes}
                  onChange={(e) => setNewSession({ ...newSession, notes: e.target.value })}
                />
              </div>
              <Button onClick={handleRecordSession} className="w-full" disabled={recordSessionMutation.isPending}>
                {recordSessionMutation.isPending ? 'Recording...' : 'Record Session'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Link href="/writer-motivation">
          <Button variant="secondary" className="gap-2">
            <Zap className="w-4 h-4" />
            Motivation Dashboard
          </Button>
        </Link>

        <Link href="/writing-goals">
          <Button variant="secondary" className="gap-2">
            <Target className="w-4 h-4" />
            All Goals
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Library className="w-5 h-5" />
                  Recent Books
                </CardTitle>
                <CardDescription>Your latest writing projects</CardDescription>
              </CardHeader>
              <CardContent>
                {recentBooks.length > 0 ? (
                  <div className="space-y-4">
                    {recentBooks.map((book: any) => (
                      <div key={book.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium">{book.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {book.status === 'draft' ? 'In Progress' : 'Completed'}
                          </p>
                        </div>
                        <Link href={`/book-editor/${book.id}`}>
                          <Button size="sm" variant="ghost">
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No books yet. Start your first book!</p>
                    <Link href="/author-books">
                      <Button className="mt-4">
                        <PenTool className="w-4 h-4 mr-2" />
                        Create Your First Book
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Writing Insights
                </CardTitle>
                <CardDescription>Your writing journey at a glance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="flex items-center gap-2">
                        <Flame className="w-4 h-4 text-orange-500" />
                        Writing Streak
                      </span>
                      <span className="font-medium">{writingStats?.currentStreak || 0} days</span>
                    </div>
                    <Progress value={Math.min((writingStats?.currentStreak || 0) * 10, 100)} className="h-2" />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        Monthly Goal
                      </span>
                      <span className="font-medium">{Math.round(((writingStats?.wordsThisMonth || 0) / 50000) * 100)}%</span>
                    </div>
                    <Progress value={Math.min(((writingStats?.wordsThisMonth || 0) / 50000) * 100, 100)} className="h-2" />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="flex items-center gap-2">
                        <Brain className="w-4 h-4 text-purple-500" />
                        Focus Score
                      </span>
                      <span className="font-medium">{(writingStats as any)?.focusScore || 85}%</span>
                    </div>
                    <Progress value={(writingStats as any)?.focusScore || 85} className="h-2" />
                  </div>

                  <div className="pt-4 border-t">
                    <p className="text-sm text-muted-foreground">
                      Keep writing consistently to maintain your streak and reach your goals!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Writing Analytics
                </CardTitle>
                <CardDescription>Track your writing progress and insights</CardDescription>
              </CardHeader>
              <CardContent>
                {analyticsAccess.hasAccess ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">Reading Analytics</h4>
                        <p className="text-sm text-muted-foreground">Track reading patterns and habits</p>
                      </div>
                      <Link href="/reading-analytics">
                        <Button size="sm">
                          View
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">Writing Analytics</h4>
                        <p className="text-sm text-muted-foreground">Monitor your writing goals and achievements</p>
                      </div>
                      <Link href="/writing-analytics">
                        <Button size="sm">
                          View
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium">Writing Productivity</h4>
                        <p className="text-sm text-muted-foreground">Track productivity metrics</p>
                      </div>
                      <Link href="/writing-productivity">
                        <Button size="sm">
                          View
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">Analytics available with {analyticsAccess.requiredTier}</p>
                    <Button variant="outline" asChild>
                      <Link href="/profile">
                        <Star className="w-4 h-4 mr-2" />
                        Upgrade Now
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  Writing Tools
                </CardTitle>
                <CardDescription>Enhance your writing experience</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Link href="/bullet-journal" className="block">
                    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-950/30 dark:to-purple-950/30 border-blue-200 dark:border-blue-800">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                          <Target className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-medium text-blue-900 dark:text-blue-100">Bullet Journal</h4>
                          <p className="text-sm text-blue-700 dark:text-blue-300">Track ideas, goals, and get AI-powered prompts</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-blue-600" />
                    </div>
                  </Link>

                  <Link href="/author-books" className="block">
                    <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div>
                        <h4 className="font-medium">Create & Edit Books</h4>
                        <p className="text-sm text-muted-foreground">Write and manage your books</p>
                      </div>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </Link>

                  <Link href="/writing-challenges" className="block">
                    <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div>
                        <h4 className="font-medium">Writing Challenges</h4>
                        <p className="text-sm text-muted-foreground">Join challenges and build habits</p>
                      </div>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="charts" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Weekly Writing Progress
                </CardTitle>
                <CardDescription>Words written each day this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="words" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Monthly Trend
                </CardTitle>
                <CardDescription>Your writing trend over the month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="week" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="words" 
                        stroke="hsl(var(--primary))" 
                        fill="hsl(var(--primary))" 
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Writing Session History</CardTitle>
              <CardDescription>Your recent writing sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="words" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--primary))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Active Goals
                </CardTitle>
                <CardDescription>Your current writing goals</CardDescription>
              </div>
              <Button onClick={() => setGoalDialogOpen(true)} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                New Goal
              </Button>
            </CardHeader>
            <CardContent>
              {writingGoals.length > 0 ? (
                <div className="space-y-4">
                  {writingGoals.map((goal: any, index: number) => (
                    <div key={goal.id || index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{goal.title || `Goal ${index + 1}`}</h4>
                        <Badge variant={goal.isCompleted ? "default" : "secondary"}>
                          {goal.isCompleted ? 'Completed' : 'Active'}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground mb-2">
                        <span>{goal.type?.replace('_', ' ') || 'Daily Words'}</span>
                        <span>{goal.currentProgress || 0} / {goal.targetValue || 500}</span>
                      </div>
                      <Progress 
                        value={Math.min(((goal.currentProgress || 0) / (goal.targetValue || 500)) * 100, 100)} 
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">No goals set yet. Create your first writing goal!</p>
                  <Button onClick={() => setGoalDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Goal
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/writing-goals">
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                <CardContent className="p-6 flex items-center gap-4">
                  <Target className="w-10 h-10 text-blue-600" />
                  <div>
                    <h4 className="font-medium">Writing Goals</h4>
                    <p className="text-sm text-muted-foreground">Manage all your goals</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/writer-motivation">
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                <CardContent className="p-6 flex items-center gap-4">
                  <Zap className="w-10 h-10 text-yellow-600" />
                  <div>
                    <h4 className="font-medium">Motivation Dashboard</h4>
                    <p className="text-sm text-muted-foreground">Achievements & streaks</p>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/writing-challenges">
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                <CardContent className="p-6 flex items-center gap-4">
                  <Flame className="w-10 h-10 text-orange-600" />
                  <div>
                    <h4 className="font-medium">Writing Challenges</h4>
                    <p className="text-sm text-muted-foreground">Join community challenges</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </TabsContent>
      </Tabs>

      {/* ─── FULL PLATFORM ACCESS HUB ──────────────────────────────── */}
      {([
        { title: 'Goals & Growth', subtitle: 'Gamification, challenges, sprints & motivation tools', Icon: Target, items: GOALS_GROWTH },
        { title: 'Power Tools', subtitle: 'AI, voice, CV builder, automation & media processing', Icon: Zap, items: POWER_TOOLS },
        { title: 'Tags & Organisation', subtitle: 'Tag tools, reporting, data export & repository', Icon: Library, items: TAGS_ORG },
        { title: 'Analytics Hub', subtitle: 'All analytics, insights, forecasting & reporting', Icon: BarChart3, items: ANALYTICS_HUB },
        { title: 'Publishing & Revenue', subtitle: 'Marketplace, submissions, workflow & billing', Icon: TrendingUp, items: PUBLISHING_REVENUE },
        { title: 'Community Hub', subtitle: 'Forums, book clubs, co-reading, Q&A & social features', Icon: Brain, items: COMMUNITY_HUB },
        { title: 'Account & Settings', subtitle: 'Profile, theme, language, notifications & referrals', Icon: Award, items: PLATFORM_ACCOUNT },
      ] as Array<{ title: string; subtitle: string; Icon: React.ElementType; items: PlatformNavItem[] }>).map(({ title, subtitle, Icon, items }) => (
        <div key={title} className="mt-10 mb-10">
          <h2 className="text-2xl font-semibold mb-1 flex items-center gap-2">
            <Icon className="w-6 h-6 text-blue-600" />
            {title}
          </h2>
          <p className="text-muted-foreground text-sm mb-5">{subtitle}</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map(({ href, label, desc, Icon: ItemIcon, cls, icls, tc, sc }: PlatformNavItem) => (
              <Card key={href} className={`bg-gradient-to-br ${cls} hover:shadow-md transition-shadow cursor-pointer`}>
                <Link href={href}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-9 h-9 ${icls} rounded-lg flex items-center justify-center shadow`}>
                        <ItemIcon className="w-4 h-4 text-white" />
                      </div>
                      <div className="min-w-0">
                        <h3 className={`font-semibold text-sm ${tc} leading-tight`}>{label}</h3>
                        <p className={`text-xs ${sc} truncate`}>{desc}</p>
                      </div>
                    </div>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      ))}

    </div>
  );
}
