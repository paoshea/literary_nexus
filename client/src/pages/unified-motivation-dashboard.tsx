import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import confetti from 'canvas-confetti';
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import {
  Target,
  Trophy,
  TrendingUp,
  Calendar,
  Clock,
  BookOpen,
  PenTool,
  Star,
  Award,
  Flame,
  Heart,
  Zap,
  Plus,
  Edit3,
  BarChart3,
  Users,
  Settings,
  CheckCircle2,
  ArrowUp,
  Activity,
  Coffee,
  Sun,
  Moon,
  Battery,
  Smile,
  Frown,
  Meh
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

// Enhanced Zod schemas - consolidated from mobile variant
const goalFormSchema = z.object({
  title: z.string().min(1, "Goal title is required").max(100, "Title too long"),
  type: z.enum(["daily_pages", "weekly_books", "monthly_reading_time", "annual_books", "streak_days"]),
  targetValue: z.number().min(1, "Target value must be at least 1").max(10000, "Target too high"),
  priority: z.enum(["low", "medium", "high"]),
  description: z.string().max(500, "Description too long").optional(),
  deadline: z.string().optional(),
  category: z.enum(["reading", "writing"]).default("writing")
});

const sessionFormSchema = z.object({
  type: z.enum(["writing", "reading", "editing", "research"]),
  wordsWritten: z.number().min(0).optional(),
  duration: z.number().min(1, "Duration must be at least 1 minute").max(480, "Session too long"),
  projectName: z.string().max(100, "Project name too long").optional(),
  notes: z.string().max(1000, "Notes too long").optional()
});

const moodFormSchema = z.object({
  mood: z.enum(["very_happy", "happy", "neutral", "sad", "very_sad"]),
  energy: z.enum(["high", "medium", "low"]),
  motivation: z.enum(["high", "medium", "low"]),
  notes: z.string().max(500, "Notes too long").optional()
});

type GoalFormData = z.infer<typeof goalFormSchema>;
type SessionFormData = z.infer<typeof sessionFormSchema>;
type MoodFormData = z.infer<typeof moodFormSchema>;

// Achievement celebration component - mobile optimized
const AchievementCelebration = ({ achievement, onClose }: { achievement: any, onClose: () => void }) => {
  useEffect(() => {
    // Trigger confetti on mobile
    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
    
    // Auto-close after 3 seconds
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
            <Trophy className="w-8 h-8 text-yellow-600" />
          </div>
          <CardTitle className="text-xl text-yellow-600">Achievement Unlocked!</CardTitle>
          <CardDescription>{achievement.name}</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground mb-4">{achievement.description}</p>
          <Button onClick={onClose} className="w-full">
            Continue
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default function UnifiedMotivationDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // State management - consolidated
  const [activeTab, setActiveTab] = useState('overview');
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [sessionDialogOpen, setSessionDialogOpen] = useState(false);
  const [moodDialogOpen, setMoodDialogOpen] = useState(false);
  const [celebratingAchievement, setCelebratingAchievement] = useState<any>(null);

  // Forms with enhanced validation
  const goalForm = useForm<GoalFormData>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: {
      title: '',
      type: 'daily_pages',
      targetValue: 1,
      priority: 'medium',
      description: '',
      deadline: '',
      category: 'writing'
    }
  });

  const sessionForm = useForm<SessionFormData>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      type: 'writing',
      wordsWritten: 0,
      duration: 30,
      projectName: '',
      notes: ''
    }
  });

  const moodForm = useForm<MoodFormData>({
    resolver: zodResolver(moodFormSchema),
    defaultValues: {
      mood: 'neutral',
      energy: 'medium',
      motivation: 'medium',
      notes: ''
    }
  });

  // Data fetching - unified queries
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['/api/motivation/dashboard'],
    enabled: !!user
  });

  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ['/api/motivation/goals'],
    enabled: !!user
  });

  const { data: achievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ['/api/achievements/user-achievements'],
    enabled: !!user
  });

  const { data: moodHistory } = useQuery({
    queryKey: ['/api/writing/mood-history'],
    enabled: !!user
  });

  // Mutations with celebration triggers
  const createGoalMutation = useMutation({
    mutationFn: async (data: GoalFormData) => {
      return await apiRequest('POST', '/api/motivation/goals', data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/goals'] });
      setGoalDialogOpen(false);
      goalForm.reset();
      
      // Trigger celebration on mobile
      if (window.innerWidth <= 768) {
        confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
      }
      
      toast({
        title: "Goal Created",
        description: "Your new goal has been set successfully!"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Create Goal",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const logSessionMutation = useMutation({
    mutationFn: async (data: SessionFormData) => {
      return await apiRequest('POST', '/api/writing/sessions', data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/dashboard'] });
      setSessionDialogOpen(false);
      sessionForm.reset();
      
      // Check for achievements and trigger celebration
      if (data && typeof data === 'object' && 'achievement' in data) {
        setCelebratingAchievement((data as any).achievement);
      }
      
      toast({
        title: "Session Logged",
        description: "Your writing session has been recorded!"
      });
    }
  });

  const logMoodMutation = useMutation({
    mutationFn: async (data: MoodFormData) => {
      return await apiRequest('POST', '/api/writing/mood', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/mood-history'] });
      setMoodDialogOpen(false);
      moodForm.reset();
      
      toast({
        title: "Mood Recorded",
        description: "Thanks for sharing how you're feeling!"
      });
    }
  });

  // Responsive helper
  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Please Sign In</h2>
            <p className="text-muted-foreground">
              You need to be signed in to access your motivation dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats: any = dashboardData || {
    currentStreak: 0,
    totalWordsWritten: 0,
    level: 1,
    writingTrends: [],
    goalProgress: [],
    recentSessions: [],
    productivityData: []
  };

  return (
    <>
      {celebratingAchievement && (
        <AchievementCelebration 
          achievement={celebratingAchievement} 
          onClose={() => setCelebratingAchievement(null)} 
        />
      )}
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-2 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6 max-w-7xl">
          {/* Header - Mobile Optimized */}
          <div className="mb-4 sm:mb-6 text-center sm:text-left">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">
              Motivation Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300">
              Track progress, set goals, and stay motivated
            </p>
          </div>

          {/* Quick Stats - Mobile First Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 mb-4 sm:mb-6">
            <Card className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Current Streak</p>
                  <p className="text-lg sm:text-2xl font-bold text-orange-600">
                    {stats.currentStreak || 0}
                  </p>
                </div>
                <Flame className="h-5 w-5 sm:h-6 sm:w-6 text-orange-500" />
              </div>
            </Card>

            <Card className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Words</p>
                  <p className="text-lg sm:text-2xl font-bold text-blue-600">
                    {stats.totalWordsWritten?.toLocaleString() || 0}
                  </p>
                </div>
                <PenTool className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500" />
              </div>
            </Card>

            <Card className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Goals</p>
                  <p className="text-lg sm:text-2xl font-bold text-green-600">
                    {Array.isArray(goals) ? goals.filter((g: any) => g.completed).length : 0}/{Array.isArray(goals) ? goals.length : 0}
                  </p>
                </div>
                <Target className="h-5 w-5 sm:h-6 sm:w-6 text-green-500" />
              </div>
            </Card>

            <Card className="p-3 sm:p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">Level</p>
                  <p className="text-lg sm:text-2xl font-bold text-purple-600">
                    {stats.level || 1}
                  </p>
                </div>
                <Trophy className="h-5 w-5 sm:h-6 sm:w-6 text-purple-500" />
              </div>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 h-auto">
              <TabsTrigger value="overview" className="text-xs sm:text-sm px-2 py-2">
                <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Overview</span>
                <span className="sm:hidden">Stats</span>
              </TabsTrigger>
              <TabsTrigger value="goals" className="text-xs sm:text-sm px-2 py-2">
                <Target className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Goals</span>
                <span className="sm:hidden">Goals</span>
              </TabsTrigger>
              <TabsTrigger value="sessions" className="text-xs sm:text-sm px-2 py-2">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Sessions</span>
                <span className="sm:hidden">Log</span>
              </TabsTrigger>
              <TabsTrigger value="mood" className="text-xs sm:text-sm px-2 py-2">
                <Heart className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Mood</span>
                <span className="sm:hidden">Mood</span>
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Writing Trends Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Writing Progress</CardTitle>
                    <CardDescription>Your daily writing activity</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={isMobile ? 200 : 300}>
                      <LineChart data={stats.writingTrends || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" tick={{ fontSize: isMobile ? 10 : 12 }} />
                        <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="words" stroke="#3b82f6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Goal Progress */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Goal Progress</CardTitle>
                    <CardDescription>Current goal completion</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4">
                    {stats.goalProgress?.map((goal: any, index: number) => (
                      <div key={index} className="space-y-1 sm:space-y-2">
                        <div className="flex justify-between text-xs sm:text-sm">
                          <span>{goal.name}</span>
                          <span>{goal.progress}%</span>
                        </div>
                        <Progress value={goal.progress} className="h-1.5 sm:h-2" />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Recent Achievements */}
              {achievements && Array.isArray(achievements) && achievements.length > 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Recent Achievements</CardTitle>
                    <CardDescription>Your latest accomplishments</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                      {(achievements as any[])?.slice(0, 6).map((achievement: any) => (
                        <div key={achievement.id} className="flex items-center space-x-2 p-2 sm:p-3 bg-muted/50 rounded-lg">
                          <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs sm:text-sm font-medium truncate">{achievement.name}</p>
                            <p className="text-xs text-muted-foreground">{achievement.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : null}
              )}
            </TabsContent>

            {/* Goals Tab */}
            <TabsContent value="goals" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg sm:text-xl font-semibold">Writing Goals</h2>
                <Button 
                  onClick={() => setGoalDialogOpen(true)}
                  size={isMobile ? "sm" : "default"}
                  className="text-xs sm:text-sm"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Add Goal
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {goalsLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="animate-pulse">
                      <CardContent className="p-4 sm:p-6">
                        <div className="h-3 sm:h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 sm:h-4 bg-gray-200 rounded w-3/4"></div>
                      </CardContent>
                    </Card>
                  ))
                ) : goals && Array.isArray(goals) && goals.length > 0 ? (
                  goals.map((goal: any) => (
                    <Card key={goal.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4 sm:p-6">
                        <div className="flex justify-between items-start mb-2 sm:mb-3">
                          <h3 className="text-sm sm:text-base font-medium">{goal.title}</h3>
                          <Badge variant={goal.priority === 'high' ? 'destructive' : goal.priority === 'medium' ? 'default' : 'secondary'}>
                            {goal.priority}
                          </Badge>
                        </div>
                        <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">
                          {goal.description}
                        </p>
                        <div className="space-y-1 sm:space-y-2">
                          <div className="flex justify-between text-xs">
                            <span>Progress</span>
                            <span>{goal.progress || 0}%</span>
                          </div>
                          <Progress value={goal.progress || 0} className="h-1.5 sm:h-2" />
                        </div>
                        {goal.deadline && (
                          <p className="text-xs text-muted-foreground mt-2">
                            Due: {new Date(goal.deadline).toLocaleDateString()}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card className="col-span-full">
                    <CardContent className="p-6 sm:p-8 text-center">
                      <Target className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 text-muted-foreground" />
                      <h3 className="text-base sm:text-lg font-medium mb-1 sm:mb-2">No Goals Yet</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                        Set your first writing goal to start tracking progress
                      </p>
                      <Button 
                        onClick={() => setGoalDialogOpen(true)}
                        size={isMobile ? "sm" : "default"}
                      >
                        Create Your First Goal
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Sessions Tab */}
            <TabsContent value="sessions" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg sm:text-xl font-semibold">Writing Sessions</h2>
                <Button 
                  onClick={() => setSessionDialogOpen(true)}
                  size={isMobile ? "sm" : "default"}
                  className="text-xs sm:text-sm"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Log Session
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Session History */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Recent Sessions</CardTitle>
                    <CardDescription>Your latest writing activity</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-48 sm:h-64">
                      <div className="space-y-2 sm:space-y-3">
                        {Array.isArray(stats.recentSessions) ? stats.recentSessions.map((session: any, index: number) => (
                          <div key={index} className="flex justify-between items-center p-2 sm:p-3 bg-muted/50 rounded-lg">
                            <div>
                              <p className="text-xs sm:text-sm font-medium">{session.projectType}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(session.date).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs sm:text-sm font-medium">{session.words} words</p>
                              <p className="text-xs text-muted-foreground">{session.duration} min</p>
                            </div>
                          </div>
                        )) : (
                          <p className="text-xs sm:text-sm text-muted-foreground text-center py-4">
                            No sessions logged yet
                          </p>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* Productivity Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base sm:text-lg">Productivity Trends</CardTitle>
                    <CardDescription>Words written over time</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={isMobile ? 200 : 250}>
                      <BarChart data={stats.productivityData || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" tick={{ fontSize: isMobile ? 10 : 12 }} />
                        <YAxis tick={{ fontSize: isMobile ? 10 : 12 }} />
                        <Tooltip />
                        <Bar dataKey="words" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Mood Tab */}
            <TabsContent value="mood" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg sm:text-xl font-semibold">Mood Tracking</h2>
                <Button 
                  onClick={() => setMoodDialogOpen(true)}
                  size={isMobile ? "sm" : "default"}
                  className="text-xs sm:text-sm"
                >
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                  Log Mood
                </Button>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Mood History</CardTitle>
                  <CardDescription>Track your emotional patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
                    {Array.isArray(moodHistory) ? moodHistory.slice(0, 4).map((entry: any, index: number) => (
                      <div key={index} className="text-center p-2 sm:p-3 bg-muted/50 rounded-lg">
                        <div className="flex justify-center mb-1 sm:mb-2">
                          {entry.mood === 'very_happy' && <Smile className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />}
                          {entry.mood === 'happy' && <Smile className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />}
                          {entry.mood === 'neutral' && <Meh className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500" />}
                          {entry.mood === 'sad' && <Frown className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" />}
                          {entry.mood === 'very_sad' && <Frown className="w-5 h-5 sm:w-6 sm:h-6 text-red-500" />}
                        </div>
                        <p className="text-xs font-medium capitalize">{entry.mood?.replace('_', ' ')}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(entry.date).toLocaleDateString()}
                        </p>
                      </div>
                    )) : (
                      <div className="col-span-full text-center py-6 sm:py-8">
                        <Heart className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 text-muted-foreground" />
                        <p className="text-xs sm:text-sm text-muted-foreground">
                          Start tracking your mood to see patterns
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Goal Creation Dialog */}
      <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Create New Goal</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-[70vh] pr-4">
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
                          <SelectItem value="daily_pages">Daily Pages</SelectItem>
                          <SelectItem value="weekly_books">Weekly Books</SelectItem>
                          <SelectItem value="monthly_reading_time">Monthly Reading Time</SelectItem>
                          <SelectItem value="annual_books">Annual Books</SelectItem>
                          <SelectItem value="streak_days">Streak Days</SelectItem>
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
                          placeholder="500" 
                          {...field} 
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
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
                            <SelectValue placeholder="Select priority" />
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
                  <Button type="button" variant="outline" onClick={() => setGoalDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createGoalMutation.isPending}>
                    {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Session Logging Dialog */}
      <Dialog open={sessionDialogOpen} onOpenChange={setSessionDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Log Writing Session</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-[70vh] pr-4">
            <Form {...sessionForm}>
              <form onSubmit={sessionForm.handleSubmit((data) => logSessionMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={sessionForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Session Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select session type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="writing">Writing</SelectItem>
                          <SelectItem value="reading">Reading</SelectItem>
                          <SelectItem value="editing">Editing</SelectItem>
                          <SelectItem value="research">Research</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={sessionForm.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (minutes)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="30" 
                          {...field} 
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={sessionForm.control}
                  name="wordsWritten"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Words Written (optional)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="500" 
                          {...field} 
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setSessionDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={logSessionMutation.isPending}>
                    {logSessionMutation.isPending ? "Logging..." : "Log Session"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Mood Logging Dialog */}
      <Dialog open={moodDialogOpen} onOpenChange={setMoodDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Log Your Mood</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-[70vh] pr-4">
            <Form {...moodForm}>
              <form onSubmit={moodForm.handleSubmit((data) => logMoodMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={moodForm.control}
                  name="mood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>How are you feeling?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your mood" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="very_happy">Very Happy 😄</SelectItem>
                          <SelectItem value="happy">Happy 😊</SelectItem>
                          <SelectItem value="neutral">Neutral 😐</SelectItem>
                          <SelectItem value="sad">Sad 😟</SelectItem>
                          <SelectItem value="very_sad">Very Sad 😢</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={moodForm.control}
                  name="energy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Energy Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select energy level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="high">High ⚡</SelectItem>
                          <SelectItem value="medium">Medium 🔋</SelectItem>
                          <SelectItem value="low">Low 🪫</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setMoodDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={logMoodMutation.isPending}>
                    {logMoodMutation.isPending ? "Logging..." : "Log Mood"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}