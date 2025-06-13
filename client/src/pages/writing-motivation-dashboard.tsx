import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  RadialBarChart,
  RadialBar
} from 'recharts';
import {
  Target,
  Trophy,
  Flame,
  TrendingUp,
  Clock,
  BookOpen,
  Star,
  Award,
  Calendar,
  Users,
  Zap,
  Heart,
  Brain,
  Coffee,
  Settings,
  Plus,
  Check,
  X,
  Edit,
  BarChart3,
  Activity,
  Smile,
  Frown,
  Meh,
  Quote,
  Lightbulb,
  Play,
  Pause,
  RotateCcw
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

const goalFormSchema = z.object({
  title: z.string().min(1, "Goal title is required"),
  description: z.string().optional(),
  type: z.enum(["daily_words", "weekly_sessions", "monthly_streak", "project_completion", "habit_building"]),
  targetValue: z.number().min(1, "Target value must be positive"),
  targetDate: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  category: z.enum(["general", "project_specific", "skill_building", "habit"]).default("general"),
  reminderEnabled: z.boolean().default(true),
  reminderTime: z.string().optional()
});

type GoalFormData = z.infer<typeof goalFormSchema>;

const moodFormSchema = z.object({
  moodBefore: z.number().min(1).max(5),
  energyLevel: z.number().min(1).max(5),
  focusLevel: z.number().min(1).max(5),
  challengesFaced: z.array(z.string()).default([]),
  successFactors: z.array(z.string()).default([]),
  notes: z.string().optional(),
  wordsWritten: z.number().min(0).default(0),
  timeSpent: z.number().min(0).default(0)
});

type MoodFormData = z.infer<typeof moodFormSchema>;

export default function WritingMotivationDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Check URL parameters to determine initial tab
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || 'overview';
  
  const [activeTab, setActiveTab] = useState(initialTab);
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [moodDialogOpen, setMoodDialogOpen] = useState(initialTab === 'mood');

  // Fetch writing motivation dashboard data
  const { data: motivationData, isLoading } = useQuery({
    queryKey: ['/api/motivation/dashboard'],
    enabled: !!user
  });

  // Fetch user's writing goals
  const { data: writingGoals } = useQuery({
    queryKey: ['/api/motivation/goals'],
    enabled: !!user
  });

  // Fetch current challenges
  const { data: challenges } = useQuery({
    queryKey: ['/api/motivation/challenges'],
    enabled: !!user
  });

  // Fetch daily motivation content
  const { data: dailyMotivation } = useQuery({
    queryKey: ['/api/motivation/daily-content'],
    enabled: !!user
  });

  // Fetch mood entries
  const { data: moodHistory } = useQuery({
    queryKey: ['/api/motivation/mood-history'],
    enabled: !!user
  });

  // Create goal mutation
  const createGoalMutation = useMutation({
    mutationFn: (goalData: GoalFormData) => apiRequest('/api/motivation/goals', 'POST', goalData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/dashboard'] });
      setGoalDialogOpen(false);
    }
  });

  // Create mood entry mutation
  const createMoodEntryMutation = useMutation({
    mutationFn: (moodData: MoodFormData) => apiRequest('/api/motivation/mood-entries', 'POST', moodData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/mood-history'] });
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/dashboard'] });
      setMoodDialogOpen(false);
    }
  });

  // Join challenge mutation
  const joinChallengeMutation = useMutation({
    mutationFn: (challengeId: number) => apiRequest(`/api/motivation/challenges/${challengeId}/join`, 'POST'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/challenges'] });
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/dashboard'] });
    }
  });

  // Forms
  const goalForm = useForm<GoalFormData>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: {
      type: "daily_words",
      priority: "medium",
      category: "general",
      reminderEnabled: true
    }
  });

  const moodForm = useForm<MoodFormData>({
    resolver: zodResolver(moodFormSchema),
    defaultValues: {
      moodBefore: 3,
      energyLevel: 3,
      focusLevel: 3,
      challengesFaced: [],
      successFactors: [],
      wordsWritten: 0,
      timeSpent: 0
    }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const getMoodIcon = (mood: number) => {
    if (mood <= 2) return <Frown className="h-5 w-5 text-red-500" />;
    if (mood <= 3) return <Meh className="h-5 w-5 text-yellow-500" />;
    return <Smile className="h-5 w-5 text-green-500" />;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'daily_words': return <BookOpen className="h-4 w-4" />;
      case 'weekly_sessions': return <Calendar className="h-4 w-4" />;
      case 'monthly_streak': return <Flame className="h-4 w-4" />;
      case 'project_completion': return <Target className="h-4 w-4" />;
      case 'habit_building': return <RotateCcw className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Writing Motivation Dashboard</h1>
          <p className="text-muted-foreground">Track your progress, stay motivated, and achieve your writing goals</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={moodDialogOpen} onOpenChange={setMoodDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Heart className="h-4 w-4 mr-2" />
                Log Mood
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>How are you feeling today?</DialogTitle>
                <DialogDescription>
                  Track your mood and energy levels to understand your writing patterns
                </DialogDescription>
              </DialogHeader>
              <Form {...moodForm}>
                <form onSubmit={moodForm.handleSubmit((data) => createMoodEntryMutation.mutate(data))} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={moodForm.control}
                      name="moodBefore"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mood (1-5)</FormLabel>
                          <FormControl>
                            <Input type="number" min="1" max="5" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={moodForm.control}
                      name="energyLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Energy (1-5)</FormLabel>
                          <FormControl>
                            <Input type="number" min="1" max="5" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={moodForm.control}
                    name="focusLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Focus Level (1-5)</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" max="5" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={moodForm.control}
                      name="wordsWritten"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Words Written</FormLabel>
                          <FormControl>
                            <Input type="number" min="0" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={moodForm.control}
                      name="timeSpent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time Spent (minutes)</FormLabel>
                          <FormControl>
                            <Input type="number" min="0" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={moodForm.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea placeholder="How did your writing session go?" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit" disabled={createMoodEntryMutation.isPending}>
                      {createMoodEntryMutation.isPending ? "Saving..." : "Save Entry"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
          <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create Writing Goal</DialogTitle>
                <DialogDescription>
                  Set a new goal to track your writing progress and stay motivated
                </DialogDescription>
              </DialogHeader>
              <Form {...goalForm}>
                <form onSubmit={goalForm.handleSubmit((data) => createGoalMutation.mutate(data))} className="space-y-4">
                  <FormField
                    control={goalForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Goal Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Write 500 words daily" {...field} />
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
                              <SelectValue placeholder="Select goal type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="daily_words">Daily Words</SelectItem>
                            <SelectItem value="weekly_sessions">Weekly Sessions</SelectItem>
                            <SelectItem value="monthly_streak">Monthly Streak</SelectItem>
                            <SelectItem value="project_completion">Project Completion</SelectItem>
                            <SelectItem value="habit_building">Habit Building</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={goalForm.control}
                      name="targetValue"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Value</FormLabel>
                          <FormControl>
                            <Input type="number" min="1" placeholder="500" {...field} onChange={e => field.onChange(Number(e.target.value))} />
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
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={goalForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Describe your goal..." {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit" disabled={createGoalMutation.isPending}>
                      {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Daily Motivation */}
      {dailyMotivation && (
        <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Quote className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Daily Motivation</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <blockquote className="text-lg italic text-muted-foreground mb-2">
              "{dailyMotivation.content}"
            </blockquote>
            {dailyMotivation.author && (
              <p className="text-sm text-muted-foreground">— {dailyMotivation.author}</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {motivationData?.currentStreak || 0} days
            </div>
            <p className="text-xs text-muted-foreground">
              Longest: {motivationData?.longestStreak || 0} days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Words</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {motivationData?.totalWordsWritten?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {motivationData?.avgWordsPerSession || 0} avg per session
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Writing Time</CardTitle>
            <Clock className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {Math.round((motivationData?.totalWritingTime || 0) / 60)} hrs
            </div>
            <p className="text-xs text-muted-foreground">
              {motivationData?.totalSessions || 0} sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Achievements</CardTitle>
            <Award className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {motivationData?.achievementsCount || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Level {motivationData?.level || 1}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
          <TabsTrigger value="mood">Mood Tracker</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Active Goals
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {writingGoals?.slice(0, 5).map((goal: any) => (
                      <div key={goal.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {getTypeIcon(goal.type)}
                          <div>
                            <p className="font-medium">{goal.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {goal.currentProgress}/{goal.targetValue} {goal.type.replace('_', ' ')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={getPriorityColor(goal.priority)} className="mb-1">
                            {goal.priority}
                          </Badge>
                          <Progress 
                            value={(goal.currentProgress / goal.targetValue) * 100} 
                            className="w-16"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Writing Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Writing Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={motivationData?.writingTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="words" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {writingGoals?.map((goal: any) => (
              <Card key={goal.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      {getTypeIcon(goal.type)}
                      {goal.title}
                    </CardTitle>
                    <Badge variant={getPriorityColor(goal.priority)}>
                      {goal.priority}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Progress</span>
                      <span>{goal.currentProgress}/{goal.targetValue}</span>
                    </div>
                    <Progress value={(goal.currentProgress / goal.targetValue) * 100} />
                  </div>
                  {goal.description && (
                    <p className="text-sm text-muted-foreground">{goal.description}</p>
                  )}
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Started {new Date(goal.startDate).toLocaleDateString()}</span>
                    {goal.targetDate && (
                      <span>Due {new Date(goal.targetDate).toLocaleDateString()}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="challenges" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {challenges?.map((challenge: any) => (
              <Card key={challenge.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{challenge.title}</CardTitle>
                    <Badge variant={challenge.difficulty === 'easy' ? 'secondary' : challenge.difficulty === 'hard' ? 'destructive' : 'default'}>
                      {challenge.difficulty}
                    </Badge>
                  </div>
                  <CardDescription>{challenge.shortDescription}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span>Duration: {challenge.duration} days</span>
                    <span>{challenge.currentParticipants}/{challenge.maxParticipants || '∞'} participants</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Target: {challenge.targetValue} {challenge.targetMetric}</span>
                    <span>Starts: {new Date(challenge.startDate).toLocaleDateString()}</span>
                  </div>
                  {challenge.prizeDescription && (
                    <div className="text-sm">
                      <strong>Prize:</strong> {challenge.prizeDescription}
                    </div>
                  )}
                  <Button 
                    onClick={() => joinChallengeMutation.mutate(challenge.id)}
                    disabled={joinChallengeMutation.isPending}
                    className="w-full"
                  >
                    {joinChallengeMutation.isPending ? "Joining..." : "Join Challenge"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="mood" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Mood Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={moodHistory || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[1, 5]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="moodBefore" stroke="#ef4444" name="Mood Before" />
                    <Line type="monotone" dataKey="moodAfter" stroke="#22c55e" name="Mood After" />
                    <Line type="monotone" dataKey="energyLevel" stroke="#3b82f6" name="Energy" />
                    <Line type="monotone" dataKey="focusLevel" stroke="#8b5cf6" name="Focus" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Mood Entries</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {moodHistory?.slice(0, 10).map((entry: any) => (
                      <div key={entry.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="flex items-center gap-2">
                            {getMoodIcon(entry.moodBefore)}
                            <span className="font-medium">
                              {new Date(entry.date).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {entry.wordsWritten} words, {entry.timeSpent}min
                          </p>
                        </div>
                        <div className="text-right text-sm">
                          <div>Energy: {entry.energyLevel}/5</div>
                          <div>Focus: {entry.focusLevel}/5</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Writing Productivity</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={motivationData?.productivityData || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="words" fill="#3b82f6" name="Words" />
                    <Bar dataKey="time" fill="#22c55e" name="Minutes" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Goal Progress Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="90%" data={motivationData?.goalProgress || []}>
                    <RadialBar dataKey="progress" cornerRadius={10} fill="#3b82f6" />
                    <Tooltip />
                  </RadialBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}