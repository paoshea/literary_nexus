import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Trophy, 
  Clock, 
  BookOpen, 
  Target, 
  TrendingUp,
  Star,
  Flame,
  Award,
  Zap,
  Calendar,
  CheckCircle2,
  Share2,
  Download,
  ArrowRight,
  Medal,
  Crown,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

/** ========================= Types ========================= */
interface ReadingSession {
  id: number;
  startTime: string;
  endTime: string;
  duration: number; // seconds
  pagesRead: number;
  bookTitle: string;
  bookAuthor: string;
  chapterProgress: number;
  wordsRead?: number;
  averageWPM?: number;
  goalMet: boolean;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'time' | 'consistency' | 'speed' | 'volume' | 'milestone';
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  unlockedAt: string;
  isNew: boolean;
}

interface SessionStats {
  totalSessions: number;
  totalTime: number;
  totalPages: number;
  currentStreak: number;
  weeklyGoalProgress?: number;
  monthlyGoalProgress?: number;
  averageSessionLength: number;
  preferredReadingTime?: string;
  improvementAreas?: string[];
}

/** ========================= Component ========================= */
interface SessionSummaryAchievementsProps {
  sessionId?: number;
  session?: ReadingSession;
  onClose?: () => void;
  onContinueReading?: () => void;
  showFullStats?: boolean;
}

export function SessionSummaryAchievements({
  sessionId,
  session: providedSession,
  onClose,
  onContinueReading,
  showFullStats = true
}: SessionSummaryAchievementsProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [showCelebration, setShowCelebration] = useState(false);

  // Fetch session data if not provided
  const { data: fetchedSession } = useQuery<ReadingSession>({
    queryKey: ['/api/reading/session', sessionId],
    enabled: !!sessionId && !providedSession && !!isAuthenticated,
  });

  // Fetch achievements unlocked in this session
  const { data: newAchievements = [] } = useQuery<Achievement[]>({
    queryKey: ['/api/reading/session-achievements', sessionId],
    enabled: !!(sessionId || providedSession) && !!isAuthenticated,
  });

  // Fetch overall reading stats
  const { data: stats } = useQuery<SessionStats>({
    queryKey: ['/api/reading/user-stats'],
    enabled: !!isAuthenticated && showFullStats,
  });

  const currentSessionCandidate: ReadingSession | undefined = providedSession ?? fetchedSession;

  // Trigger celebration for new achievements
  useEffect(() => {
    if (newAchievements.length > 0) {
      setShowCelebration(true);

      // Fire confetti for new achievements
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      // Additional confetti for high-level achievements
      const hasGoldOrPlatinum = newAchievements.some((a) => ['gold', 'platinum'].includes(a.level));
      if (hasGoldOrPlatinum) {
        setTimeout(() => {
          confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.4 }
          });
        }, 500);
      }
    }
  }, [newAchievements]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getAchievementIcon = (iconName: string): React.ComponentType<any> => {
    const iconMap: Record<string, React.ComponentType<any>> = {
      trophy: Trophy,
      clock: Clock,
      flame: Flame,
      star: Star,
      award: Award,
      medal: Medal,
      crown: Crown,
      zap: Zap,
      target: Target
    };
    return iconMap[iconName] || Trophy;
  };

  const getAchievementColor = (level: string) => {
    switch (level) {
      case 'bronze': return 'text-amber-700 bg-amber-100 dark:bg-amber-900/30 border-amber-200';
      case 'silver': return 'text-gray-700 bg-gray-100 dark:bg-gray-900/30 border-gray-200';
      case 'gold': return 'text-yellow-700 bg-yellow-100 dark:bg-yellow-900/30 border-yellow-200';
      case 'platinum': return 'text-purple-700 bg-purple-100 dark:bg-purple-900/30 border-purple-200';
      default: return 'text-blue-700 bg-blue-100 dark:bg-blue-900/30 border-blue-200';
    }
  };

  const getSessionRating = (s?: ReadingSession) => {
    if (!s) return { rating: 'good', emoji: '📚', message: 'Great reading session!' };

    const minutes = s.duration / 60;
    if (s.goalMet && minutes >= 45 && s.pagesRead >= 15) {
      return { rating: 'excellent', emoji: '🌟', message: 'Outstanding reading session!' };
    } else if (s.goalMet && minutes >= 30) {
      return { rating: 'great', emoji: '🎉', message: 'Great job reaching your goal!' };
    } else if (minutes >= 20) {
      return { rating: 'good', emoji: '👍', message: 'Solid reading progress!' };
    } else {
      return { rating: 'okay', emoji: '📖', message: 'Every bit of reading counts!' };
    }
  };

  if (!isAuthenticated || !currentSessionCandidate) return null;
  const currentSession: ReadingSession = currentSessionCandidate;
  const sessionRating = getSessionRating(currentSession);

  // Mutations (place after we know we have a session)
  const shareSessionMutation = useMutation({
    mutationFn: async (shareData: { platform: string; message: string }) => {
      return apiRequest('POST', '/api/reading/share-session', {
        sessionId: currentSession.id,
        ...shareData
      });
    },
    onSuccess: () => {
      toast({
        title: "Shared Successfully! 🎉",
        description: "Your reading achievement has been shared.",
      });
    }
  });

  const exportSessionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/reading/export-session', {
        sessionId: currentSession.id
      });
    },
    onSuccess: (data: unknown) => {
      // Download the exported data
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reading-session-${currentSession.id}.json`;
      a.click();
      URL.revokeObjectURL(url);

      toast({
        title: "Session Exported! 📊",
        description: "Your reading data has been downloaded.",
      });
    }
  });

  return (
    <div className="space-y-6">
      {/* Session Summary Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="text-6xl">{sessionRating.emoji}</div>
        <div>
          <h2 className="text-2xl font-bold">{sessionRating.message}</h2>
          <p className="text-muted-foreground">Here's what you accomplished</p>
        </div>
      </motion.div>

      {/* Session Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Session Summary
            </CardTitle>
            <CardDescription>
              "{currentSession.bookTitle}" by {currentSession.bookAuthor}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {formatDuration(currentSession.duration)}
                </div>
                <div className="text-xs text-muted-foreground">Reading Time</div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {currentSession.pagesRead}
                </div>
                <div className="text-xs text-muted-foreground">Pages Read</div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {currentSession.wordsRead?.toLocaleString() ?? '—'}
                </div>
                <div className="text-xs text-muted-foreground">Words Read</div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {currentSession.averageWPM ?? '—'}
                </div>
                <div className="text-xs text-muted-foreground">Avg WPM</div>
              </div>
            </div>

            {/* Goal Achievement */}
            {currentSession.goalMet && (
              <div className="flex items-center justify-center gap-2 p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-700 dark:text-green-400">
                  Reading goal achieved! 🎯
                </span>
              </div>
            )}

            {/* Chapter Progress */}
            {currentSession.chapterProgress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Chapter Progress</span>
                  <span>{Math.round(currentSession.chapterProgress)}%</span>
                </div>
                <Progress value={currentSession.chapterProgress} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* New Achievements */}
      <AnimatePresence>
        {newAchievements.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="border-2 border-yellow-200 dark:border-yellow-800 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/30 dark:to-orange-950/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-yellow-600" />
                  New Achievements Unlocked!
                </CardTitle>
                <CardDescription>
                  You've earned {newAchievements.length} new achievement{newAchievements.length > 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {newAchievements.map((achievement, index) => {
                  const IconComponent = getAchievementIcon(achievement.icon);

                  return (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.1 }}
                      className={`p-4 rounded-lg border ${getAchievementColor(achievement.level)}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-white dark:bg-gray-800">
                          <IconComponent className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{achievement.title}</h4>
                            <Badge variant="secondary" className="text-xs">
                              {achievement.level}
                            </Badge>
                          </div>
                          <p className="text-sm opacity-80">{achievement.description}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overall Statistics */}
      {showFullStats && stats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Your Reading Journey
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-primary">
                    {stats.totalSessions}
                  </div>
                  <div className="text-xs text-muted-foreground">Total Sessions</div>
                </div>

                <div className="text-center">
                  <div className="text-lg font-bold text-primary flex items-center justify-center gap-1">
                    <Flame className="h-4 w-4" />
                    {stats.currentStreak}
                  </div>
                  <div className="text-xs text-muted-foreground">Day Streak</div>
                </div>

                <div className="text-center">
                  <div className="text-lg font-bold text-primary">
                    {formatDuration(stats.averageSessionLength)}
                  </div>
                  <div className="text-xs text-muted-foreground">Avg Session</div>
                </div>

                <div className="text-center">
                  <div className="text-lg font-bold text-primary">
                    {stats.totalPages}
                  </div>
                  <div className="text-xs text-muted-foreground">Pages Read</div>
                </div>
              </div>

              {/* Weekly Goal Progress */}
              {typeof stats.weeklyGoalProgress === 'number' && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Weekly Goal</span>
                    <span>{Math.round(stats.weeklyGoalProgress)}% complete</span>
                  </div>
                  <Progress value={stats.weeklyGoalProgress} className="h-2" />
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        {onContinueReading && (
          <Button
            onClick={onContinueReading}
            className="flex-1"
            size="lg"
          >
            <BookOpen className="h-4 w-4 mr-2" />
            Continue Reading
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}

        <Button
          variant="outline"
          onClick={() => shareSessionMutation.mutate({ platform: 'general', message: 'Just completed a great reading session!' })}
          disabled={shareSessionMutation.isPending}
        >
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>

        <Button
          variant="outline"
          onClick={() => exportSessionMutation.mutate()}
          disabled={exportSessionMutation.isPending}
        >
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>

        {onClose && (
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        )}
      </motion.div>
    </div>
  );
}
