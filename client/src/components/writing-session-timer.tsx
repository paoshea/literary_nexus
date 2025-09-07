import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Play, Pause, Square, Clock, Target, Trophy, Users, Zap, Timer } from "lucide-react";

interface WritingSession {
  id: number;
  sessionType: string;
  targetDuration: number;
  actualDuration: number;
  wordsWritten: number;
  status: string;
  startedAt: string;
  rewardsEarned?: any[];
  streakCount: number;
}

interface WritingStats {
  totalWritingTime: number;
  totalWordsWritten: number;
  totalSessions: number;
  currentStreak: number;
  totalPoints: number;
  level: number;
  achievementsUnlocked: any[];
}

interface Reward {
  id: number;
  name: string;
  description: string;
  type: string;
  category: string;
  pointsValue: number;
  iconUrl: string;
}

interface CompleteSessionResponse {
  rewardsEarned: Reward[];
}

export default function WritingSessionTimer() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isActive, setIsActive] = useState(false);

  // Helper function to calculate progress towards rewards
  const getRewardProgress = (reward: any, userStats: any) => {
    if (!userStats || !reward.criteria) return null;
    
    const criteria = reward.criteria;
    
    switch (reward.category) {
      case 'time':
        if (criteria.session_duration) {
          return `Complete ${criteria.session_duration} minute session`;
        }
        if (criteria.sessions_completed) {
          const current = userStats.totalSessions || 0;
          return `${current}/${criteria.sessions_completed} sessions`;
        }
        break;
        
      case 'words':
        if (criteria.words_in_session) {
          return `Write ${criteria.words_in_session} words in one session`;
        }
        if (criteria.total_words) {
          const current = userStats.totalWordsWritten || 0;
          return `${current}/${criteria.total_words} total words`;
        }
        if (criteria.words_per_minute) {
          return `Write ${criteria.words_per_minute} words per minute`;
        }
        break;
        
      case 'consistency':
        if (criteria.streak_days) {
          const current = userStats.currentStreak || 0;
          return `${current}/${criteria.streak_days} day streak`;
        }
        break;
        
      case 'collaboration':
        if (criteria.collaborative_sessions) {
          return 'Join a collaborative writing session';
        }
        break;
    }
    
    return null;
  };
  const [isPaused, setIsPaused] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [targetDuration, setTargetDuration] = useState(25);
  const [sessionType, setSessionType] = useState("sprint");
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);

  // Fetch active session
  const { data: activeSession, refetch: refetchActiveSession } = useQuery<WritingSession>({
    queryKey: ["/api/writing-sessions/active"],
    enabled: !!user,
    queryFn: () => apiRequest<WritingSession>('GET', '/api/writing-sessions/active'),
  });

  // Fetch user writing stats
  const { data: writingStats } = useQuery<WritingStats>({
    queryKey: ["/api/writing-stats"],
    enabled: !!user,
    queryFn: () => apiRequest<WritingStats>('GET', '/api/writing-stats'),
  });

  // Fetch available rewards
  const { data: rewards = [] } = useQuery<Reward[]>({
    queryKey: ["/api/writing-rewards"],
    enabled: !!user,
    queryFn: () => apiRequest<Reward[]>('GET', '/api/writing-rewards'),
  });

  // Fetch recent sessions
  const { data: recentSessions = [] } = useQuery<WritingSession[]>({
    queryKey: ["/api/writing-sessions/recent"],
    enabled: !!user,
    queryFn: () => apiRequest<WritingSession[]>('GET', '/api/writing-sessions/recent'),
  });

  // Initialize session from active session data
  useEffect(() => {
    if (activeSession && activeSession.status === 'active') {
      setCurrentSessionId(activeSession.id);
      setIsActive(true);
      setIsPaused(false);
      setWordCount(activeSession.wordsWritten);
      
      // Calculate elapsed time from start
      const startTime = new Date(activeSession.startedAt).getTime();
      const currentTime = new Date().getTime();
      const elapsed = Math.floor((currentTime - startTime) / 1000);
      setTimeElapsed(elapsed);
    } else if (activeSession && activeSession.status === 'paused') {
      setCurrentSessionId(activeSession.id);
      setIsActive(false);
      setIsPaused(true);
      setWordCount(activeSession.wordsWritten);
      setTimeElapsed(activeSession.actualDuration * 60);
    }
  }, [activeSession]);

  // Timer effect
  useEffect(() => {
    if (isActive && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, isPaused]);

  // Auto-save progress every 30 seconds
  useEffect(() => {
    if (isActive && currentSessionId) {
      const saveInterval = setInterval(() => {
        updateSessionMutation.mutate({
          sessionId: currentSessionId,
          actualDuration: Math.floor(timeElapsed / 60),
          wordsWritten: wordCount,
        });
      }, 30000);

      return () => clearInterval(saveInterval);
    }
  }, [isActive, currentSessionId, timeElapsed, wordCount]);

  // Create new session
  const createSessionMutation = useMutation<WritingSession, Error, { sessionType: string; targetDuration: number }>({
    mutationFn: (data: { sessionType: string; targetDuration: number }) => {
      return apiRequest<WritingSession>("POST", "/api/writing-sessions", data);
    },
    onSuccess: (data) => {
      console.log("Session created successfully:", data);
      setCurrentSessionId(data.id);
      setIsActive(true);
      setIsPaused(false);
      setTimeElapsed(0);
      setWordCount(0);
      setIsCreateDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/writing-sessions/active"] });
      toast({
        title: "Session Started",
        description: `Your ${data.sessionType} session has begun. Good luck!`,
      });
    },
    onError: (error) => {
      console.error("Error creating session:", error);
      toast({
        title: "Error",
        description: "Failed to start writing session. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update session
  const updateSessionMutation = useMutation<any, Error, { sessionId: number; actualDuration: number; wordsWritten: number }>({
    mutationFn: (data: { sessionId: number; actualDuration: number; wordsWritten: number }) => {
      return apiRequest("PATCH", `/api/writing-sessions/${data.sessionId}`, {
        actualDuration: data.actualDuration,
        wordsWritten: data.wordsWritten,
      });
    },
  });

  // Complete session
  const completeSessionMutation = useMutation<CompleteSessionResponse, Error, number>({
    mutationFn: (sessionId: number) => {
      return apiRequest<CompleteSessionResponse>("POST", `/api/writing-sessions/${sessionId}/complete`, {
        actualDuration: Math.floor(timeElapsed / 60),
        wordsWritten: wordCount,
      });
    },
    onSuccess: (data) => {
      setIsActive(false);
      setIsPaused(false);
      setCurrentSessionId(null);
      
      // Show rewards earned with detailed information
      if (data.rewardsEarned && data.rewardsEarned.length > 0) {
        data.rewardsEarned.forEach((reward: any) => {
          toast({
            title: "🏆 Achievement Unlocked!",
            description: `${reward.name} - ${reward.description} (+${reward.pointsValue || 0} points)`,
            duration: 5000,
          });
        });
      }
      
      queryClient.invalidateQueries({ queryKey: ["/api/writing-sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/writing-stats"] });
      
      toast({
        title: "Session Completed",
        description: `Great work! You wrote ${wordCount} words in ${formatTime(timeElapsed)}.`,
      });
    },
  });

  // Pause/Resume session
  const pauseSessionMutation = useMutation<any, Error, { sessionId: number; action: 'pause' | 'resume' }>({
    mutationFn: (data: { sessionId: number; action: 'pause' | 'resume' }) => {
      return apiRequest("POST", `/api/writing-sessions/${data.sessionId}/${data.action}`, {
        actualDuration: Math.floor(timeElapsed / 60),
        wordsWritten: wordCount,
      });
    },
    onSuccess: (_, variables) => {
      if (variables.action === 'pause') {
        setIsActive(false);
        setIsPaused(true);
      } else {
        setIsActive(true);
        setIsPaused(false);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/writing-sessions/active"] });
    },
  });

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!activeSession) return 0;
    const targetSeconds = activeSession.targetDuration * 60;
    return Math.min((timeElapsed / targetSeconds) * 100, 100);
  };

  const getWordsPerMinute = () => {
    if (timeElapsed === 0) return 0;
    return Math.round((wordCount / (timeElapsed / 60)) * 10) / 10;
  };

  const handleStart = () => {
    createSessionMutation.mutate({ sessionType, targetDuration });
  };

  const handlePause = () => {
    if (currentSessionId) {
      pauseSessionMutation.mutate({ sessionId: currentSessionId, action: 'pause' });
    }
  };

  const handleResume = () => {
    if (currentSessionId) {
      pauseSessionMutation.mutate({ sessionId: currentSessionId, action: 'resume' });
    }
  };

  const handleComplete = () => {
    if (currentSessionId) {
      completeSessionMutation.mutate(currentSessionId);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header with Stats */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Writing Session Timer</h1>
          <p className="text-muted-foreground">Track your writing progress and earn rewards</p>
        </div>
        
        {writingStats && (
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{writingStats.currentStreak}</div>
              <div className="text-xs text-muted-foreground">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{writingStats.level}</div>
              <div className="text-xs text-muted-foreground">Level</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{writingStats.totalPoints}</div>
              <div className="text-xs text-muted-foreground">Points</div>
            </div>
          </div>
        )}
      </div>

      {/* Main Timer Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Timer className="w-5 h-5 mr-2" />
              {isActive ? (isPaused ? 'Session Paused' : 'Writing Session Active') : 'Ready to Write'}
            </span>
            {activeSession && (
              <Badge variant={isActive ? 'default' : 'secondary'}>
                {activeSession.sessionType} - {activeSession.targetDuration}min
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Timer Display */}
          <div className="text-center">
            <div className="text-6xl font-mono font-bold mb-2">
              {formatTime(timeElapsed)}
            </div>
            {activeSession && (
              <Progress 
                value={getProgressPercentage()} 
                className="w-full max-w-md mx-auto"
              />
            )}
          </div>

          {/* Word Count */}
          <div className="flex items-center justify-center space-x-8">
            <div className="text-center">
              <Input
                type="number"
                value={wordCount}
                onChange={(e) => setWordCount(parseInt(e.target.value) || 0)}
                className="text-center text-2xl font-bold w-24"
                disabled={!isActive}
              />
              <Label className="text-sm text-muted-foreground">Words</Label>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold">{getWordsPerMinute()}</div>
              <Label className="text-sm text-muted-foreground">WPM</Label>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-center space-x-4">
            {!isActive && !isPaused && (
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="px-8">
                    <Play className="w-4 h-4 mr-2" />
                    Start Session
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Start Writing Session</DialogTitle>
                    <DialogDescription>
                      Configure your writing session parameters
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="sessionType">Session Type</Label>
                      <Select value={sessionType} onValueChange={setSessionType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sprint">Sprint (25 min)</SelectItem>
                          <SelectItem value="marathon">Marathon (2+ hours)</SelectItem>
                          <SelectItem value="collaborative">Collaborative</SelectItem>
                          <SelectItem value="solo">Solo Writing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="targetDuration">Target Duration (minutes)</Label>
                      <Input
                        id="targetDuration"
                        type="number"
                        value={targetDuration}
                        onChange={(e) => setTargetDuration(parseInt(e.target.value))}
                        min="5"
                        max="480"
                      />
                    </div>
                    
                    <Button onClick={handleStart} className="w-full">
                      Start Writing Session
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
            
            {isActive && !isPaused && (
              <>
                <Button onClick={handlePause} variant="outline" size="lg">
                  <Pause className="w-4 h-4 mr-2" />
                  Pause
                </Button>
                <Button onClick={handleComplete} size="lg">
                  <Square className="w-4 h-4 mr-2" />
                  Complete
                </Button>
              </>
            )}
            
            {isPaused && (
              <>
                <Button onClick={handleResume} size="lg">
                  <Play className="w-4 h-4 mr-2" />
                  Resume
                </Button>
                <Button onClick={handleComplete} variant="outline" size="lg">
                  <Square className="w-4 h-4 mr-2" />
                  Complete
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Rewards and Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Trophy className="w-5 h-5 mr-2" />
              Available Rewards
            </CardTitle>
            <CardDescription>
              Complete challenges to earn points and badges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {rewards.slice(0, 5).map((reward) => {
                const isUnlocked = writingStats?.achievementsUnlocked?.includes(reward.id) || false;
                const progress = getRewardProgress(reward, writingStats);
                
                return (
                  <div key={reward.id} className={`flex items-center justify-between p-3 border rounded-lg ${isUnlocked ? 'bg-green-50 border-green-200' : ''}`}>
                    <div className="flex items-center space-x-3">
                      <div className="text-2xl">{isUnlocked ? '🏆' : reward.iconUrl}</div>
                      <div>
                        <div className={`font-medium ${isUnlocked ? 'text-green-700' : ''}`}>
                          {reward.name} {isUnlocked ? '✓' : ''}
                        </div>
                        <div className="text-sm text-muted-foreground">{reward.description}</div>
                        {!isUnlocked && progress && (
                          <div className="text-xs text-blue-600 mt-1">
                            Progress: {progress}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={isUnlocked ? "default" : "secondary"}>
                        {isUnlocked ? 'Earned' : `${reward.pointsValue} pts`}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Recent Sessions
            </CardTitle>
            <CardDescription>
              Your writing history and progress
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentSessions.slice(0, 5).map((session) => (
                <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium capitalize">{session.sessionType}</div>
                    <div className="text-sm text-muted-foreground">
                      {session.wordsWritten} words • {Math.floor(session.actualDuration / 60)}h {session.actualDuration % 60}m
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={session.status === 'completed' ? 'default' : 'secondary'}>
                      {session.status}
                    </Badge>
                    {session.rewardsEarned && session.rewardsEarned.length > 0 && (
                      <div className="text-xs text-muted-foreground mt-1">
                        +{session.rewardsEarned.length} reward(s)
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}