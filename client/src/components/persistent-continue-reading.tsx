import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  BookOpen, 
  Clock, 
  Play, 
  ArrowRight, 
  Target, 
  Flame,
  Calendar,
  CheckCircle2,
  TrendingUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface LastReadingSession {
  id: number;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  chapterId?: number;
  chapterTitle?: string;
  lastPosition: number;
  progressPercentage: number;
  sessionStart: string;
  timeSpent: number;
  pagesRead: number;
  isActive: boolean;
}

interface TodayProgress {
  sessionsCount: number;
  totalTimeMinutes: number;
  pagesRead: number;
  booksStarted: number;
  currentStreak: number;
  todayGoalMinutes: number;
  progressTowardGoal: number;
}

interface PersistentContinueReadingProps {
  variant?: 'compact' | 'full' | 'card';
  showTodayProgress?: boolean;
  showStreakStatus?: boolean;
  className?: string;
}

export function PersistentContinueReading({ 
  variant = 'full',
  showTodayProgress = true,
  showStreakStatus = true,
  className = ""
}: PersistentContinueReadingProps) {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch last reading session
  const { data: lastSession, isLoading: sessionLoading } = useQuery({
    queryKey: ['/api/reading/last-session'],
    enabled: isAuthenticated && !!user,
    refetchInterval: 30000, // Update every 30 seconds
    retry: false, // Don't retry on auth errors
  });

  // Fetch today's progress
  const { data: todayProgress, isLoading: progressLoading } = useQuery<{
    sessionsCount: number;
    totalTimeMinutes: number;
    pagesRead: number;
    progressTowardGoal: number;
    todayGoalMinutes: number;
    currentStreak: number;
  }>({
    queryKey: ['/api/reading/today-progress'],
    enabled: isAuthenticated && user && showTodayProgress,
    refetchInterval: 60000,
  });
  // Resume session mutation
  const resumeSessionMutation = useMutation({
    mutationFn: async (sessionData: { bookId: number; chapterId?: number; position: number }) => {
      return apiRequest('POST', '/api/reading/resume-session', sessionData);
    },
    onSuccess: (data) => {
      // Navigate to book reader with session context
      setLocation(`/book-reader/${(data as any).bookId}?chapter=${(data as any).chapterId || 1}&position=${(data as any).position}&resume=true`);
      
      toast({
        title: "Session Resumed! 📖",
        description: `Continuing "${(data as any).bookTitle}" from where you left off`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Resume Failed",
        description: error.message || "Could not resume reading session",
        variant: "destructive",
      });
    }
  });

  // Start new session mutation
  const startNewSessionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/reading/start-new-session');
    },
    onSuccess: () => {
      setLocation('/books');
      toast({
        title: "Ready to Read! 📚",
        description: "Choose a book to start your reading session",
      });
    }
  });

  const handleContinueReading = () => {
    if (lastSession && (lastSession as any).isActive) {
      resumeSessionMutation.mutate({
        bookId: (lastSession as any).bookId,
        chapterId: (lastSession as any).chapterId,
        position: (lastSession as any).lastPosition
      });
    } else {
      startNewSessionMutation.mutate();
    }
  };

  const formatReadingTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const getStreakEmoji = (streak: number) => {
    if (streak >= 30) return "🔥🔥🔥";
    if (streak >= 14) return "🔥🔥";
    if (streak >= 7) return "🔥";
    if (streak >= 3) return "✨";
    return "📚";
  };

  if (!isAuthenticated || !user) {
    // Show a placeholder for unauthenticated users
    return (
      <Card className="border-2 border-blue-200 dark:border-blue-800">
        <CardContent className="p-6 text-center">
          <div className="space-y-4">
            <BookOpen className="h-12 w-12 mx-auto text-blue-600" />
            <div>
              <h3 className="text-lg font-semibold">Start Your Reading Journey</h3>
              <p className="text-muted-foreground">Log in to track your reading progress and continue where you left off</p>
            </div>
            <Button onClick={() => window.location.href = '/api/login'}>
              Log In to Continue
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Compact variant - just a button
  if (variant === 'compact') {
    return (
      <Button 
        onClick={handleContinueReading}
        disabled={sessionLoading || resumeSessionMutation.isPending}
        className={`${className} group relative overflow-hidden`}
      >
        <motion.div
          className="flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {(lastSession as any)?.isActive ? <Play className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
          {(lastSession as any)?.isActive ? 'Continue Reading' : 'Start Reading'}
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
        </motion.div>
      </Button>
    );
  }

  // Card variant - standalone card component
  if (variant === 'card') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={className}
      >
        <Card className="group hover:shadow-lg transition-shadow cursor-pointer" onClick={handleContinueReading}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-600" />
                {(lastSession as any)?.isActive ? 'Continue Reading' : 'Start Reading Session'}
              </CardTitle>
              {showStreakStatus && (todayProgress as any)?.currentStreak && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Flame className="h-3 w-3" />
                  {(todayProgress as any).currentStreak} day streak
                </Badge>
              )}
            </div>
            {(lastSession as any)?.isActive && (
              <CardDescription>
                "{(lastSession as any).bookTitle}" by {(lastSession as any).bookAuthor}
                {(lastSession as any).chapterTitle && ` • ${(lastSession as any).chapterTitle}`}
              </CardDescription>
            )}
          </CardHeader>
          
          <CardContent className="space-y-4">
            {(lastSession as any)?.isActive && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Progress</span>
                  <span>{Math.round((lastSession as any).progressPercentage)}%</span>
                </div>
                <Progress value={(lastSession as any).progressPercentage} className="h-2" />
              </div>
            )}

            {showTodayProgress && todayProgress && (
              <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                <div className="text-center">
                  <div className="text-lg font-semibold text-primary">
                    {formatReadingTime((todayProgress as any).totalTimeMinutes)}
                  </div>
                  <div className="text-xs text-muted-foreground">Today</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-primary flex items-center justify-center gap-1">
                    {getStreakEmoji((todayProgress as any).currentStreak)} 
                    {(todayProgress as any).currentStreak}
                  </div>
                  <div className="text-xs text-muted-foreground">Day Streak</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // Full variant - comprehensive display
  return (
    <div className={`space-y-4 ${className}`}>
      <AnimatePresence>
        {(lastSession as any)?.isActive ? (
          <motion.div
            key="continue-session"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-4"
          >
            <Card className="border-2 border-primary/20 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Continue Your Reading Journey</CardTitle>
                      <CardDescription>
                        Pick up where you left off in "{(lastSession as any).bookTitle}"
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatReadingTime(Math.floor((lastSession as any).timeSpent / 60))} spent
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Reading Progress</span>
                    <span className="font-medium">{Math.round((lastSession as any).progressPercentage)}% Complete</span>
                  </div>
                  <Progress value={(lastSession as any).progressPercentage} className="h-3" />
                </div>

                {(lastSession as any).chapterTitle && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Target className="h-4 w-4" />
                    Last read: {(lastSession as any).chapterTitle}
                  </div>
                )}

                <Button 
                  onClick={handleContinueReading}
                  disabled={resumeSessionMutation.isPending}
                  className="w-full group"
                  size="lg"
                >
                  <Play className="h-4 w-4 mr-2" />
                  {resumeSessionMutation.isPending ? 'Resuming...' : 'Continue Reading'}
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="start-new-session"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <BookOpen className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Start Your Reading Session</CardTitle>
                    <CardDescription>Begin a new reading journey today</CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <Button 
                  onClick={handleContinueReading}
                  disabled={startNewSessionMutation.isPending}
                  className="w-full"
                  size="lg"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  {startNewSessionMutation.isPending ? 'Starting...' : 'Choose a Book to Read'}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's Progress Indicator */}
      {showTodayProgress && todayProgress && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Today's Reading Progress
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {(todayProgress as any).sessionsCount}
                  </div>
                  <div className="text-xs text-muted-foreground">Sessions</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {formatReadingTime((todayProgress as any).totalTimeMinutes)}
                  </div>
                  <div className="text-xs text-muted-foreground">Time Read</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {(todayProgress as any).pagesRead}
                  </div>
                  <div className="text-xs text-muted-foreground">Pages</div>
                </div>
                
                {showStreakStatus && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary flex items-center justify-center gap-1">
                      {getStreakEmoji((todayProgress as any).currentStreak)}
                      {(todayProgress as any).currentStreak}
                    </div>
                    <div className="text-xs text-muted-foreground">Day Streak</div>
                  </div>
                )}
              </div>

              {/* Daily Goal Progress */}
              {todayProgress.todayGoalMinutes > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Daily Goal</span>
                    <span className="font-medium">
                      {formatReadingTime((todayProgress as any).totalTimeMinutes)} / {formatReadingTime((todayProgress as any).todayGoalMinutes)}
                    </span>
                  </div>
                  <Progress 
                    value={Math.min(100, (todayProgress as any).progressTowardGoal)} 
                    className="h-2"
                  />
                  {(todayProgress as any).progressTowardGoal >= 100 && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      Goal achieved! Great job! 🎉
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}