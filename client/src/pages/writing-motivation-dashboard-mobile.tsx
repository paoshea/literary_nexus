import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Target,
  Trophy,
  TrendingUp,
  Calendar,
  Clock,
  BookOpen,
  Award,
  Plus,
  Quote,
  Heart,
  Zap,
  Star,
  Activity,
  BarChart3,
  Settings,
  Play,
  Pause,
  RotateCcw,
  PenTool
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart
} from "recharts";

const goalFormSchema = z.object({
  title: z.string().min(1, "Goal title is required"),
  description: z.string().optional(),
  type: z.enum(["daily_words", "weekly_sessions", "monthly_streak", "project_completion", "habit_building"]),
  targetValue: z.number().min(1, "Target value must be greater than 0"),
  deadline: z.string().min(1, "Deadline is required"),
  priority: z.enum(["low", "medium", "high"]).default("medium")
});

type GoalFormData = z.infer<typeof goalFormSchema>;

export default function WritingMotivationDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);

  const goalForm = useForm<GoalFormData>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "daily_words",
      targetValue: 500,
      deadline: "",
      priority: "medium"
    }
  });

  // Fetch dashboard data
  const { data: dashboardData, isLoading: isDashboardLoading } = useQuery({
    queryKey: ['/api/motivation/dashboard'],
    enabled: !!user
  });

  const { data: goals = [], isLoading: isGoalsLoading } = useQuery({
    queryKey: ['/api/motivation/goals'],
    enabled: !!user
  });

  const { data: challenges = [] } = useQuery({
    queryKey: ['/api/motivation/challenges'],
    enabled: !!user
  });

  const { data: dailyMotivation } = useQuery({
    queryKey: ['/api/motivation/daily-content'],
    enabled: !!user
  });

  const { data: moodHistory = [] } = useQuery({
    queryKey: ['/api/motivation/mood-history'],
    enabled: !!user
  });

  // Fetch real achievement data
  const { data: achievements = [], isLoading: achievementsLoading } = useQuery({
    queryKey: ['/api/achievements'],
    enabled: !!user
  });

  const { data: achievementStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/achievements/stats'],
    enabled: !!user
  });

  // Create goal mutation
  const createGoalMutation = useMutation({
    mutationFn: (goalData: GoalFormData) => 
      apiRequest('/api/motivation/goals', {
        method: 'POST',
        body: JSON.stringify(goalData)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/dashboard'] });
      toast({
        title: "Goal Created",
        description: "Your writing goal has been created successfully!"
      });
      setIsGoalDialogOpen(false);
      goalForm.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create goal. Please try again.",
        variant: "destructive"
      });
    }
  });

  const onSubmitGoal = (data: GoalFormData) => {
    createGoalMutation.mutate(data);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Please Sign In</h2>
            <p className="text-muted-foreground">
              You need to be signed in to access your writing motivation dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = dashboardData || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8 max-w-7xl">
        {/* Header - Mobile Optimized */}
        <div className="mb-6 sm:mb-8 text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Writing Motivation
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
            Track progress, set goals, and stay motivated
          </p>
        </div>

        {/* Daily Motivation - Mobile First */}
        {dailyMotivation && (
          <Card className="mb-6 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <Quote className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                <CardTitle className="text-base sm:text-lg">Daily Motivation</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="text-center sm:text-left">
              <blockquote className="text-sm sm:text-lg italic text-muted-foreground mb-2">
                "{dailyMotivation.content}"
              </blockquote>
              {dailyMotivation.author && (
                <p className="text-xs sm:text-sm text-muted-foreground">— {dailyMotivation.author}</p>
              )}
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 mb-6">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">Overview</TabsTrigger>
            <TabsTrigger value="goals" className="text-xs sm:text-sm">Goals</TabsTrigger>
            <TabsTrigger value="challenges" className="text-xs sm:text-sm">Challenges</TabsTrigger>
            <TabsTrigger value="badges" className="text-xs sm:text-sm">Badges</TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs sm:text-sm">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab - Mobile Responsive Grid */}
          <TabsContent value="overview" className="space-y-4 sm:space-y-6">
            {/* Stats Grid - 2x2 on mobile, 4x2 on larger screens */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="flex flex-col items-center text-center">
                    <Activity className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500 mb-2" />
                    <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-500">
                      {stats.currentStreak || 0}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Current Streak</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Best: {stats.longestStreak || 0} days
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="flex flex-col items-center text-center">
                    <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 mb-2" />
                    <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-500">
                      {stats.totalWordsWritten?.toLocaleString() || 0}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Total Words</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Avg: {stats.avgWordsPerSession || 0}/session
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="flex flex-col items-center text-center">
                    <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-green-500 mb-2" />
                    <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-500">
                      {Math.round((stats.totalWritingTime || 0) / 60)}h
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Writing Time</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {stats.totalSessions || 0} sessions
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3 sm:p-4 lg:p-6">
                  <div className="flex flex-col items-center text-center">
                    <Award className="h-6 w-6 sm:h-8 sm:w-8 text-purple-500 mb-2" />
                    <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-purple-500">
                      {stats.level || 1}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Level</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {stats.achievementsCount || 0} achievements
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity - Mobile Optimized */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
                    Writing Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(stats.writingTrends || []).slice(0, 5).map((day: any, index: number) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-xs sm:text-sm text-muted-foreground">
                          {new Date(day.date).toLocaleDateString(undefined, { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </span>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {day.words}w
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {day.time}m
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <Target className="h-4 w-4 sm:h-5 sm:w-5" />
                    Goal Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(stats.goalProgress || []).slice(0, 3).map((goal: any, index: number) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs sm:text-sm font-medium truncate pr-2">
                            {goal.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {Math.round(goal.progress)}%
                          </span>
                        </div>
                        <Progress value={Math.min(100, Math.max(0, goal.progress || 0))} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Goals Tab - Mobile Optimized */}
          <TabsContent value="goals" className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">Writing Goals</h2>
                <p className="text-sm text-muted-foreground">Set and track your writing objectives</p>
              </div>
              
              <Dialog open={isGoalDialogOpen} onOpenChange={setIsGoalDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full sm:w-auto">
                    <Plus className="h-4 w-4 mr-2" />
                    New Goal
                  </Button>
                </DialogTrigger>
                <DialogContent className="mx-4 sm:mx-0 max-w-md">
                  <DialogHeader>
                    <DialogTitle>Create Writing Goal</DialogTitle>
                  </DialogHeader>
                  <Form {...goalForm}>
                    <form onSubmit={goalForm.handleSubmit(onSubmitGoal)} className="space-y-4">
                      <FormField
                        control={goalForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Goal Title</FormLabel>
                            <FormControl>
                              <Input placeholder="My writing goal..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <FormField
                          control={goalForm.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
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

                        <FormField
                          control={goalForm.control}
                          name="targetValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Target</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="1000" 
                                  {...field}
                                  onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={goalForm.control}
                        name="deadline"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Deadline</FormLabel>
                            <FormControl>
                              <Input type="date" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={goalForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Describe your goal..." 
                                {...field} 
                                className="resize-none"
                                rows={3}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <DialogFooter>
                        <Button type="submit" disabled={createGoalMutation.isPending} className="w-full">
                          {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Goals List - Mobile Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {goals.length > 0 ? goals.map((goal: any) => (
                <Card key={goal.id}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base sm:text-lg truncate pr-2">{goal.title}</CardTitle>
                      <Badge variant={goal.priority === 'high' ? 'destructive' : goal.priority === 'medium' ? 'default' : 'secondary'}>
                        {goal.priority}
                      </Badge>
                    </div>
                    {goal.description && (
                      <CardDescription className="text-sm">{goal.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Progress</span>
                          <span>{goal.currentProgress || 0} / {goal.targetValue}</span>
                        </div>
                        <Progress 
                          value={((goal.currentProgress || 0) / goal.targetValue) * 100} 
                          className="h-2"
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Type: {goal.type.replace('_', ' ')}</span>
                        <span>Due: {new Date(goal.deadline).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) : (
                <Card className="col-span-full">
                  <CardContent className="p-6 text-center">
                    <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Goals Yet</h3>
                    <p className="text-muted-foreground mb-4">Create your first writing goal to get started!</p>
                    <Button onClick={() => setIsGoalDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Goal
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Challenges Tab */}
          <TabsContent value="challenges" className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold mb-2">Writing Challenges</h2>
              <p className="text-sm text-muted-foreground">Join community challenges and compete with other writers</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {challenges.length > 0 ? challenges.map((challenge: any) => (
                <Card key={challenge.id}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base sm:text-lg">{challenge.title}</CardTitle>
                    <CardDescription className="text-sm">{challenge.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Participants</span>
                        <span>{challenge.currentParticipants} / {challenge.maxParticipants}</span>
                      </div>
                      <Progress 
                        value={(challenge.currentParticipants / challenge.maxParticipants) * 100} 
                        className="h-2"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{challenge.category}</span>
                        <span>{challenge.type}</span>
                      </div>
                      <Button size="sm" className="w-full">
                        <Trophy className="h-4 w-4 mr-2" />
                        Join Challenge
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )) : (
                <Card className="col-span-full">
                  <CardContent className="p-6 text-center">
                    <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Active Challenges</h3>
                    <p className="text-muted-foreground">Check back later for new writing challenges!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Badges Tab */}
          <TabsContent value="badges" className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold mb-2">Achievement Badges</h2>
              <p className="text-sm text-muted-foreground">Track your writing milestones and unlock new achievements</p>
            </div>

            {/* Badge Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6">
              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex flex-col items-center text-center">
                    <Award className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500 mb-2" />
                    <div className="text-xl sm:text-2xl font-bold text-yellow-500">
                      {achievementStats?.totalEarned || 0}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Badges Earned</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex flex-col items-center text-center">
                    <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500 mb-2" />
                    <div className="text-xl sm:text-2xl font-bold text-orange-500">
                      {achievementStats?.totalPoints || 0}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">Achievement Points</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex flex-col items-center text-center">
                    <Star className="h-6 w-6 sm:h-8 sm:w-8 text-purple-500 mb-2" />
                    <div className="text-xl sm:text-2xl font-bold text-purple-500">
                      {achievementStats?.inProgress || 0}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">In Progress</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex flex-col items-center text-center">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 mb-2" />
                    <div className="text-xl sm:text-2xl font-bold text-blue-500">
                      {achievementStats?.thisWeek || 0}
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground">This Week</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Badge Categories */}
            <div className="space-y-6">
              {/* Milestone Badges */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-500" />
                  Milestone Badges
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
                  {/* First Draft Badge - Earned */}
                  <Card className="relative overflow-hidden border-2 border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="secondary" className="text-xs bg-green-600 text-white">Earned</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-green-500 rounded-full flex items-center justify-center">
                        <PenTool className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-green-700 dark:text-green-300">First Draft</h4>
                      <p className="text-xs text-green-600 dark:text-green-400">Complete your first chapter</p>
                      <div className="mt-2">
                        <Badge className="text-xs bg-green-600">Bronze</Badge>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Word Warrior - In Progress */}
                  <Card className="relative overflow-hidden border-2 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="outline" className="text-xs">75%</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-orange-500 rounded-full flex items-center justify-center">
                        <Zap className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-orange-700 dark:text-orange-300">Word Warrior</h4>
                      <p className="text-xs text-orange-600 dark:text-orange-400">Write 1,000 words in a day</p>
                      <div className="mt-2 space-y-1">
                        <Badge className="text-xs bg-orange-600">Silver</Badge>
                        <Progress value={75} className="h-1" />
                        <p className="text-xs text-muted-foreground">750/1,000 words</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Chapter Master - Locked */}
                  <Card className="relative overflow-hidden border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900 opacity-60">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="outline" className="text-xs">Locked</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-gray-400 rounded-full flex items-center justify-center">
                        <BookOpen className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Chapter Master</h4>
                      <p className="text-xs text-gray-500">Complete 5 chapters</p>
                      <div className="mt-2 space-y-1">
                        <Badge className="text-xs bg-gray-500">Gold</Badge>
                        <Progress value={20} className="h-1" />
                        <p className="text-xs text-muted-foreground">1/5 chapters</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Book Finisher - Locked */}
                  <Card className="relative overflow-hidden border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900 opacity-60">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="outline" className="text-xs">Locked</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-gray-400 rounded-full flex items-center justify-center">
                        <Trophy className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Book Finisher</h4>
                      <p className="text-xs text-gray-500">Complete your first book</p>
                      <div className="mt-2">
                        <Badge className="text-xs bg-gray-500">Platinum</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Consistency Badges */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-purple-500" />
                  Consistency Badges
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
                  {/* Daily Writer - Earned */}
                  <Card className="relative overflow-hidden border-2 border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="secondary" className="text-xs bg-green-600 text-white">Earned</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-green-500 rounded-full flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-green-700 dark:text-green-300">Daily Writer</h4>
                      <p className="text-xs text-green-600 dark:text-green-400">Write for 3 consecutive days</p>
                      <div className="mt-2">
                        <Badge className="text-xs bg-green-600">Bronze</Badge>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Week Warrior - In Progress */}
                  <Card className="relative overflow-hidden border-2 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="outline" className="text-xs">57%</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-orange-500 rounded-full flex items-center justify-center">
                        <Clock className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-orange-700 dark:text-orange-300">Week Warrior</h4>
                      <p className="text-xs text-orange-600 dark:text-orange-400">Write for 7 consecutive days</p>
                      <div className="mt-2 space-y-1">
                        <Badge className="text-xs bg-orange-600">Silver</Badge>
                        <Progress value={57} className="h-1" />
                        <p className="text-xs text-muted-foreground">4/7 days</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Monthly Master - Locked */}
                  <Card className="relative overflow-hidden border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900 opacity-60">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="outline" className="text-xs">Locked</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-gray-400 rounded-full flex items-center justify-center">
                        <Star className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Monthly Master</h4>
                      <p className="text-xs text-gray-500">Write for 30 consecutive days</p>
                      <div className="mt-2">
                        <Badge className="text-xs bg-gray-500">Gold</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Community Badges */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Heart className="h-5 w-5 text-pink-500" />
                  Community Badges
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
                  {/* Community Contributor - Locked */}
                  <Card className="relative overflow-hidden border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900 opacity-60">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="outline" className="text-xs">Locked</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-gray-400 rounded-full flex items-center justify-center">
                        <Heart className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Helper</h4>
                      <p className="text-xs text-gray-500">Help 5 community members</p>
                      <div className="mt-2">
                        <Badge className="text-xs bg-gray-500">Bronze</Badge>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Challenge Champion - Locked */}
                  <Card className="relative overflow-hidden border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900 opacity-60">
                    <CardContent className="p-3 text-center">
                      <div className="absolute top-1 right-1">
                        <Badge variant="outline" className="text-xs">Locked</Badge>
                      </div>
                      <div className="w-12 h-12 mx-auto mb-2 bg-gray-400 rounded-full flex items-center justify-center">
                        <Trophy className="h-6 w-6 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Champion</h4>
                      <p className="text-xs text-gray-500">Complete 3 challenges</p>
                      <div className="mt-2">
                        <Badge className="text-xs bg-gray-500">Silver</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>

            {/* Recent Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Recent Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                      <PenTool className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-green-700 dark:text-green-300">First Draft</h4>
                      <p className="text-sm text-green-600 dark:text-green-400">Completed your first chapter!</p>
                    </div>
                    <Badge className="bg-green-600">+25 pts</Badge>
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-blue-700 dark:text-blue-300">Daily Writer</h4>
                      <p className="text-sm text-blue-600 dark:text-blue-400">Maintained a 3-day writing streak!</p>
                    </div>
                    <Badge className="bg-blue-600">+15 pts</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4 sm:space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold mb-2">Writing Analytics</h2>
              <p className="text-sm text-muted-foreground">Detailed insights into your writing patterns and progress</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Writing Productivity Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />
                    Weekly Productivity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={(stats?.writingTrends || []).filter(item => item && typeof item.words === 'number' && !isNaN(item.words) && item.words !== null)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { weekday: 'short' })}
                        />
                        <YAxis 
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '6px',
                            fontSize: '12px'
                          }}
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        />
                        <Bar 
                          dataKey="words" 
                          fill="hsl(var(--primary))" 
                          radius={[4, 4, 0, 0]}
                          name="Words Written"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Writing Time Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
                    Writing Time Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={(stats?.writingTrends || []).filter(item => item && typeof item.minutes === 'number' && !isNaN(item.minutes) && item.minutes !== null)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { weekday: 'short' })}
                        />
                        <YAxis 
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '6px',
                            fontSize: '12px'
                          }}
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="minutes" 
                          stroke="hsl(var(--primary))" 
                          fill="hsl(var(--primary))" 
                          fillOpacity={0.3}
                          name="Writing Time (min)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Goal Progress Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <Target className="h-4 w-4 sm:h-5 sm:w-5" />
                    Goal Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={(stats?.goalProgress || []).filter(item => item && typeof item.progress === 'number' && !isNaN(item.progress))} layout="horizontal">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          type="number" 
                          domain={[0, 100]}
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis 
                          type="category" 
                          dataKey="name" 
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          width={80}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '6px',
                            fontSize: '12px'
                          }}
                          formatter={(value) => [`${value}%`, 'Progress']}
                        />
                        <Bar 
                          dataKey="progress" 
                          fill="hsl(var(--secondary))" 
                          radius={[0, 4, 4, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Mood Tracking Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg flex items-center gap-2">
                    <Heart className="h-4 w-4 sm:h-5 sm:w-5" />
                    Mood & Energy Tracking
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={(moodHistory || []).filter(item => 
                        item && 
                        item.energy !== null && 
                        item.energy !== undefined && 
                        typeof item.energy === 'number' && 
                        !isNaN(item.energy) && 
                        item.mood !== null && 
                        item.mood !== undefined && 
                        typeof item.mood === 'number' && 
                        !isNaN(item.mood)
                      ).slice(0, 7).reverse()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { weekday: 'short' })}
                        />
                        <YAxis 
                          domain={[1, 5]}
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '6px',
                            fontSize: '12px'
                          }}
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="energy" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          name="Energy Level"
                          dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="mood" 
                          stroke="hsl(var(--secondary))" 
                          strokeWidth={2}
                          name="Mood Level"
                          dot={{ fill: 'hsl(var(--secondary))', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}