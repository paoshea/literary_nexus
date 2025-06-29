import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Target, 
  TrendingUp, 
  Clock, 
  BookOpen, 
  Award, 
  Calendar,
  PenTool,
  BarChart3,
  Flame,
  Plus,
  CheckCircle,
  Star
} from 'lucide-react';

const trackProgressSchema = z.object({
  wordsWritten: z.number().min(0, 'Words written must be positive'),
  chaptersCompleted: z.number().min(0, 'Chapters completed must be positive'),
  sessionDuration: z.number().min(1, 'Session duration must be at least 1 minute'),
  bookId: z.string().optional(),
  chapterTitle: z.string().optional(),
});

const setGoalSchema = z.object({
  goalType: z.enum(['daily_words', 'weekly_words', 'monthly_words', 'total_words', 'chapters']),
  targetValue: z.number().min(1, 'Target value must be positive'),
  deadline: z.string().optional(),
});

type TrackProgressForm = z.infer<typeof trackProgressSchema>;
type SetGoalForm = z.infer<typeof setGoalSchema>;

export default function AuthorWritingProgress() {
  const [showTrackProgress, setShowTrackProgress] = useState(false);
  const [showSetGoal, setShowSetGoal] = useState(false);
  const queryClient = useQueryClient();

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/writing/analytics'],
    queryFn: () => fetch('/api/writing/analytics').then(res => res.json())
  });

  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ['/api/writing/goals'],
    queryFn: () => fetch('/api/writing/goals').then(res => res.json())
  });

  const trackProgressForm = useForm<TrackProgressForm>({
    resolver: zodResolver(trackProgressSchema),
    defaultValues: {
      wordsWritten: 0,
      chaptersCompleted: 0,
      sessionDuration: 30,
    }
  });

  const setGoalForm = useForm<SetGoalForm>({
    resolver: zodResolver(setGoalSchema),
    defaultValues: {
      goalType: 'daily_words',
      targetValue: 500,
    }
  });

  const trackProgressMutation = useMutation({
    mutationFn: (data: TrackProgressForm) =>
      fetch('/api/writing/track-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/analytics'] });
      setShowTrackProgress(false);
      trackProgressForm.reset();
    },
  });

  const setGoalMutation = useMutation({
    mutationFn: (data: SetGoalForm) =>
      fetch('/api/writing/set-goal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/goals'] });
      setShowSetGoal(false);
      setGoalForm.reset();
    },
  });

  const triggerWeeklySummary = useMutation({
    mutationFn: () =>
      fetch('/api/writing/send-weekly-summary/9023199', {
        method: 'POST',
      }).then(res => res.json()),
  });

  const onTrackProgress = (data: TrackProgressForm) => {
    trackProgressMutation.mutate(data);
  };

  const onSetGoal = (data: SetGoalForm) => {
    setGoalMutation.mutate({
      ...data,
      deadline: data.deadline ? new Date(data.deadline).toISOString() : undefined,
    });
  };

  if (analyticsLoading || goalsLoading) {
    return (
      <div className="container mx-auto py-4 sm:py-8 px-4 sm:px-6">
        <div className="animate-pulse space-y-4 sm:space-y-6">
          <div className="h-6 sm:h-8 bg-gray-200 dark:bg-gray-700 rounded w-2/3 sm:w-1/3"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 sm:h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-4 sm:py-8 px-4 sm:px-6 space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold">Writing Progress</h1>
          <p className="text-sm sm:text-base text-muted-foreground">Track your writing journey and achieve your goals</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Dialog open={showTrackProgress} onOpenChange={setShowTrackProgress}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <PenTool className="h-4 w-4 mr-2" />
                Track Progress
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md mx-4 max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Track Writing Progress</DialogTitle>
              </DialogHeader>
              <Form {...trackProgressForm}>
                <form onSubmit={trackProgressForm.handleSubmit(onTrackProgress)} className="space-y-4">
                  <FormField
                    control={trackProgressForm.control}
                    name="wordsWritten"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Words Written</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={e => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={trackProgressForm.control}
                    name="chaptersCompleted"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chapters Completed</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={e => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={trackProgressForm.control}
                    name="sessionDuration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Session Duration (minutes)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={e => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={trackProgressForm.control}
                    name="chapterTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chapter Title (Optional)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Chapter 1: Introduction" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={trackProgressMutation.isPending}
                  >
                    {trackProgressMutation.isPending ? 'Tracking...' : 'Track Progress'}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={showSetGoal} onOpenChange={setShowSetGoal}>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <Target className="h-4 w-4 mr-2" />
                Set Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md mx-4 max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Set Writing Goal</DialogTitle>
              </DialogHeader>
              <Form {...setGoalForm}>
                <form onSubmit={setGoalForm.handleSubmit(onSetGoal)} className="space-y-4">
                  <FormField
                    control={setGoalForm.control}
                    name="goalType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Goal Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select goal type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="daily_words">Daily Words</SelectItem>
                            <SelectItem value="weekly_words">Weekly Words</SelectItem>
                            <SelectItem value="monthly_words">Monthly Words</SelectItem>
                            <SelectItem value="total_words">Total Words</SelectItem>
                            <SelectItem value="chapters">Chapters</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={setGoalForm.control}
                    name="targetValue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target Value</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={e => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={setGoalForm.control}
                    name="deadline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deadline (Optional)</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={setGoalMutation.isPending}
                  >
                    {setGoalMutation.isPending ? 'Setting...' : 'Set Goal'}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Progress Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="glass-widget content-reveal group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Total Words</CardTitle>
            <div className="w-8 h-8 glass-card bg-gradient-to-br from-purple-100/80 to-purple-200/60 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-all duration-300">
              <PenTool className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="font-display text-2xl font-bold text-primary-amber">{analytics?.totalWords?.toLocaleString() || 0}</div>
            <p className="font-body text-xs text-text-secondary mt-1">
              {analytics?.averageWordsPerDay || 0} per day average
            </p>
          </CardContent>
        </Card>

        <Card className="glass-widget content-reveal group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Current Streak</CardTitle>
            <div className="w-8 h-8 glass-card bg-gradient-to-br from-orange-100/80 to-orange-200/60 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-all duration-300">
              <Flame className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="font-display text-2xl font-bold text-primary-amber">{analytics?.currentStreak || 0}</div>
            <p className="font-body text-xs text-text-secondary mt-1">
              Longest: {analytics?.longestStreak || 0} days
            </p>
          </CardContent>
        </Card>

        <Card className="glass-widget content-reveal group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Total Sessions</CardTitle>
            <div className="w-8 h-8 glass-card bg-gradient-to-br from-blue-100/80 to-blue-200/60 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-all duration-300">
              <Clock className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="font-display text-2xl font-bold text-primary-amber">{analytics?.totalSessions || 0}</div>
            <p className="font-body text-xs text-text-secondary mt-1">
              {Math.round(analytics?.averageSessionLength || 0)} min average
            </p>
          </CardContent>
        </Card>

        <Card className="glass-widget content-reveal group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Chapters Complete</CardTitle>
            <div className="w-8 h-8 glass-card bg-gradient-to-br from-emerald-100/80 to-emerald-200/60 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-all duration-300">
              <BookOpen className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="font-display text-2xl font-bold text-primary-amber">{analytics?.totalChapters || 0}</div>
            <p className="font-body text-xs text-text-secondary mt-1">
              {analytics?.writingDaysThisWeek || 0} writing days this week
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="goals" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-3 h-9 sm:h-10">
          <TabsTrigger value="goals" className="text-xs sm:text-sm">Active Goals</TabsTrigger>
          <TabsTrigger value="milestones" className="text-xs sm:text-sm">Milestones</TabsTrigger>
          <TabsTrigger value="testing" className="text-xs sm:text-sm">Testing</TabsTrigger>
        </TabsList>

        <TabsContent value="goals" className="space-y-4 sm:space-y-6">
          <div className="grid gap-4 sm:gap-6">
            {goals?.length > 0 ? (
              goals.map((goal: any) => (
                <Card key={goal.id}>
                  <CardHeader className="pb-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <CardTitle className="text-base sm:text-lg capitalize">
                        {goal.goalType.replace('_', ' ')} Goal
                      </CardTitle>
                      <Badge variant={goal.isActive ? 'default' : 'secondary'} className="w-fit">
                        {goal.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3 sm:space-y-4">
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-sm">
                        <span>Progress: {goal.currentProgress} / {goal.targetValue}</span>
                        <span className="font-medium">{Math.round((goal.currentProgress / goal.targetValue) * 100)}%</span>
                      </div>
                      <Progress 
                        value={(goal.currentProgress / goal.targetValue) * 100} 
                        className="h-2"
                      />
                      {goal.deadline && (
                        <p className="text-sm text-muted-foreground">
                          Deadline: {new Date(goal.deadline).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-6 sm:py-8 px-4">
                  <Target className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mb-3 sm:mb-4" />
                  <h3 className="text-base sm:text-lg font-semibold mb-2 text-center">No Goals Set</h3>
                  <p className="text-sm sm:text-base text-muted-foreground text-center mb-4 max-w-sm">
                    Set your first writing goal to start tracking your progress
                  </p>
                  <Button onClick={() => setShowSetGoal(true)} className="w-full sm:w-auto">
                    <Plus className="h-4 w-4 mr-2" />
                    Set Your First Goal
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="milestones" className="space-y-4 sm:space-y-6">
          <div className="grid gap-3 sm:gap-4">
            {[
              { threshold: 1000, title: 'First Thousand!', description: 'Written your first 1,000 words', achieved: (analytics?.totalWords || 0) >= 1000 },
              { threshold: 5000, title: 'Short Story Master', description: '5,000 words - complete short story length', achieved: (analytics?.totalWords || 0) >= 5000 },
              { threshold: 10000, title: 'Novella Territory', description: '10,000 words - entering novella length', achieved: (analytics?.totalWords || 0) >= 10000 },
              { threshold: 25000, title: 'Quarter Century', description: '25,000 words - a quarter of a novel', achieved: (analytics?.totalWords || 0) >= 25000 },
              { threshold: 50000, title: 'NaNoWriMo Champion', description: '50,000 words - National Novel Writing Month goal', achieved: (analytics?.totalWords || 0) >= 50000 },
              { threshold: 100000, title: 'Century Milestone', description: '100,000 words - full-length novel', achieved: (analytics?.totalWords || 0) >= 100000 },
            ].map((milestone) => (
              <Card key={milestone.threshold} className={milestone.achieved ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950' : ''}>
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <div className="flex items-start sm:items-center space-x-3 flex-1">
                      {milestone.achieved ? (
                        <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 mt-0.5 sm:mt-0 flex-shrink-0" />
                      ) : (
                        <Award className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground mt-0.5 sm:mt-0 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base sm:text-lg leading-tight">{milestone.title}</CardTitle>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 break-words">{milestone.description}</p>
                      </div>
                    </div>
                    <div className="flex justify-end sm:justify-start">
                      <Badge variant={milestone.achieved ? 'default' : 'outline'} className="text-xs">
                        {milestone.threshold.toLocaleString()} words
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="testing" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg">Notification Testing</CardTitle>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Test the Author Tier Writing Progress Notifications system
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => triggerWeeklySummary.mutate()}
                disabled={triggerWeeklySummary.isPending}
                className="w-full h-11"
              >
                {triggerWeeklySummary.isPending ? 'Sending...' : 'Send Weekly Progress Summary'}
              </Button>
              
              {triggerWeeklySummary.isSuccess && (
                <div className="p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg dark:bg-green-950 dark:border-green-800">
                  <p className="text-sm text-green-800 dark:text-green-200">Weekly summary sent successfully!</p>
                </div>
              )}
              
              {triggerWeeklySummary.isError && (
                <div className="p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg dark:bg-red-950 dark:border-red-800">
                  <p className="text-sm text-red-800 dark:text-red-200">Failed to send weekly summary. Please try again.</p>
                </div>
              )}
              
              <div className="p-3 sm:p-4 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-950 dark:border-blue-800">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-200">Author Tier Benefits</h4>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.location.href = '/author-notification-settings'}
                    className="text-xs"
                  >
                    Customize
                  </Button>
                </div>
                <ul className="text-xs sm:text-sm text-blue-800 dark:text-blue-300 space-y-1">
                  <li>• Personalized notification frequency settings</li>
                  <li>• Period-specific and cumulative analytics</li>
                  <li>• Daily, weekly, monthly, and yearly reports</li>
                  <li>• Customizable timing and content preferences</li>
                  <li>• Advanced analytics detail levels</li>
                  <li>• AI-powered insights and recommendations</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}