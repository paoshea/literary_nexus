import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import {
  Clock,
  Target,
  Trophy,
  TrendingUp,
  BookOpen,
  Calendar,
  Flame,
  BarChart3,
  PenTool,
  Timer,
  Award,
  Zap
} from "lucide-react";

interface WritingStats {
  totalWritingTime: number;
  totalWordsWritten: number;
  totalSessions: number;
  currentStreak: number;
  totalPoints: number;
  level: number;
  achievementsUnlocked: any[];
}

interface WritingSession {
  id: number;
  sessionType: string;
  targetDuration: number;
  actualDuration: number;
  wordsWritten: number;
  status: string;
  startedAt: string;
  completedAt?: string;
  streakCount: number;
}

interface Reward {
  id: number;
  name: string;
  description: string;
  category: string;
  pointsValue: number;
  iconUrl?: string;
}

export default function WritingProductivityDashboard() {
  const { user } = useAuth();

  // Fetch user writing stats
  const { data: writingStats } = useQuery<WritingStats>({
    queryKey: ["/api/writing-stats"],
    enabled: !!user,
  });

  // Fetch recent writing sessions
  const { data: recentSessions = [] } = useQuery<WritingSession[]>({
    queryKey: ["/api/writing-sessions/recent"],
    enabled: !!user,
  });

  // Fetch available rewards
  const { data: rewards = [] } = useQuery<Reward[]>({
    queryKey: ["/api/writing-rewards"],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Please log in to view your writing productivity dashboard.</p>
      </div>
    );
  }

  // Calculate productivity metrics
  const completedSessions = recentSessions.filter(s => s.status === 'completed');
  const totalMinutesThisWeek = completedSessions
    .filter(s => {
      const sessionDate = new Date(s.completedAt || s.startedAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return sessionDate >= weekAgo;
    })
    .reduce((sum, s) => sum + s.actualDuration, 0);

  const wordsThisWeek = completedSessions
    .filter(s => {
      const sessionDate = new Date(s.completedAt || s.startedAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return sessionDate >= weekAgo;
    })
    .reduce((sum, s) => sum + s.wordsWritten, 0);

  const averageWordsPerMinute = completedSessions.length > 0 
    ? Math.round(completedSessions.reduce((sum, s) => sum + (s.wordsWritten / Math.max(s.actualDuration, 1)), 0) / completedSessions.length)
    : 0;

  const sessionCompletionRate = recentSessions.length > 0
    ? Math.round((completedSessions.length / recentSessions.length) * 100)
    : 0;

  // Calculate progress to next level (assuming 1000 points per level)
  const pointsForNextLevel = ((writingStats?.level || 1) * 1000);
  const progressToNextLevel = writingStats ? 
    Math.round(((writingStats.totalPoints % 1000) / 1000) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Writing Productivity Dashboard</h1>
          <p className="text-muted-foreground">Track your writing progress and achievements</p>
        </div>
        
        {writingStats && (
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-full mb-1">
                <Flame className="h-6 w-6 text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-orange-600">{writingStats.currentStreak}</div>
              <div className="text-xs text-muted-foreground">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full mb-1">
                <Trophy className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-600">{writingStats.level}</div>
              <div className="text-xs text-muted-foreground">Level</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-full mb-1">
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-purple-600">{writingStats.totalPoints}</div>
              <div className="text-xs text-muted-foreground">Points</div>
            </div>
          </div>
        )}
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Writing Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round((writingStats?.totalWritingTime || 0) / 60)}h {(writingStats?.totalWritingTime || 0) % 60}m
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.round(totalMinutesThisWeek / 60)}h {totalMinutesThisWeek % 60}m this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Words Written</CardTitle>
                <PenTool className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(writingStats?.totalWordsWritten || 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  {wordsThisWeek.toLocaleString()} this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Writing Sessions</CardTitle>
                <Timer className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{writingStats?.totalSessions || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {completedSessions.filter(s => {
                    const sessionDate = new Date(s.completedAt || s.startedAt);
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return sessionDate >= weekAgo;
                  }).length} this week
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Words/Min</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{averageWordsPerMinute}</div>
                <p className="text-xs text-muted-foreground">
                  {sessionCompletionRate}% completion rate
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Progress to Next Level */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Level Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Level {writingStats?.level || 1}</span>
                  <span>Level {(writingStats?.level || 1) + 1}</span>
                </div>
                <Progress value={progressToNextLevel} className="h-3" />
                <p className="text-sm text-muted-foreground">
                  {writingStats?.totalPoints || 0} / {pointsForNextLevel} points
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Writing Streak */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                Writing Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4">
                <div className="text-4xl font-bold text-orange-500 mb-2">
                  {writingStats?.currentStreak || 0}
                </div>
                <p className="text-muted-foreground">consecutive days</p>
                <div className="mt-4 flex justify-center space-x-2">
                  {[...Array(7)].map((_, i) => {
                    const isActive = i < (writingStats?.currentStreak || 0);
                    return (
                      <div
                        key={i}
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          isActive 
                            ? 'bg-orange-500 text-white' 
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      >
                        <Flame className="h-4 w-4" />
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          {/* Weekly Progress Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Weekly Writing Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2 mt-4">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                  // Calculate words written each day this week
                  const dayDate = new Date();
                  dayDate.setDate(dayDate.getDate() - (6 - index));
                  
                  const wordsForDay = completedSessions
                    .filter(s => {
                      const sessionDate = new Date(s.completedAt || s.startedAt);
                      return sessionDate.toDateString() === dayDate.toDateString();
                    })
                    .reduce((sum, s) => sum + s.wordsWritten, 0);
                  
                  const maxWords = Math.max(...[...Array(7)].map((_, i) => {
                    const checkDate = new Date();
                    checkDate.setDate(checkDate.getDate() - (6 - i));
                    return completedSessions
                      .filter(s => {
                        const sessionDate = new Date(s.completedAt || s.startedAt);
                        return sessionDate.toDateString() === checkDate.toDateString();
                      })
                      .reduce((sum, s) => sum + s.wordsWritten, 0);
                  }), 1);
                  
                  const height = Math.max((wordsForDay / maxWords) * 100, 2);
                  
                  return (
                    <div key={day} className="text-center">
                      <div className="text-xs text-muted-foreground mb-2">{day}</div>
                      <div className="relative h-20 bg-gray-100 dark:bg-gray-800 rounded">
                        <div
                          className="absolute bottom-0 w-full bg-blue-500 rounded transition-all duration-300"
                          style={{ height: `${height}%` }}
                          title={`${wordsForDay} words`}
                        />
                      </div>
                      <div className="text-xs mt-1 font-medium">{wordsForDay}</div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Goals Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Writing Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Daily Word Goal</span>
                  <span className="text-sm text-muted-foreground">500 words</span>
                </div>
                <Progress value={Math.min((wordsThisWeek / 7 / 500) * 100, 100)} />
                <p className="text-xs text-muted-foreground mt-1">
                  Average: {Math.round(wordsThisWeek / 7)} words per day
                </p>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Weekly Time Goal</span>
                  <span className="text-sm text-muted-foreground">10 hours</span>
                </div>
                <Progress value={Math.min((totalMinutesThisWeek / 600) * 100, 100)} />
                <p className="text-xs text-muted-foreground mt-1">
                  {Math.round(totalMinutesThisWeek / 60)}h {totalMinutesThisWeek % 60}m / 10h
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Writing Sessions</CardTitle>
              <CardDescription>Your latest writing activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentSessions.slice(0, 10).map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        session.status === 'completed' ? 'bg-green-500' : 
                        session.status === 'active' ? 'bg-blue-500' : 'bg-gray-400'
                      }`} />
                      <div>
                        <div className="font-medium capitalize">{session.sessionType}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(session.startedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-medium">{session.wordsWritten} words</div>
                      <div className="text-sm text-muted-foreground">
                        {session.actualDuration} min
                      </div>
                    </div>
                    
                    <Badge variant={session.status === 'completed' ? 'default' : 'secondary'}>
                      {session.status}
                    </Badge>
                  </div>
                ))}
                
                {recentSessions.length === 0 && (
                  <div className="text-center py-8">
                    <Timer className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No writing sessions yet</p>
                    <p className="text-sm text-muted-foreground">Start your first session to see your progress here</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Available Achievements
              </CardTitle>
              <CardDescription>Unlock rewards by reaching writing milestones</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {rewards.map((reward) => {
                  const isUnlocked = writingStats?.achievementsUnlocked?.some(
                    (achievement: any) => achievement.id === reward.id
                  );
                  
                  return (
                    <div
                      key={reward.id}
                      className={`p-4 border rounded-lg ${
                        isUnlocked ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-full ${
                            isUnlocked ? 'bg-green-100 dark:bg-green-800' : 'bg-gray-100 dark:bg-gray-800'
                          }`}>
                            <Trophy className={`h-4 w-4 ${
                              isUnlocked ? 'text-green-600' : 'text-gray-400'
                            }`} />
                          </div>
                          <div>
                            <div className="font-medium">{reward.name}</div>
                            <div className="text-sm text-muted-foreground">{reward.description}</div>
                            <Badge variant="outline" className="mt-1">
                              {reward.category}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="font-medium text-sm">+{reward.pointsValue}</div>
                          <div className="text-xs text-muted-foreground">points</div>
                        </div>
                      </div>
                      
                      {isUnlocked && (
                        <Badge className="mt-2 bg-green-600">
                          Unlocked!
                        </Badge>
                      )}
                    </div>
                  );
                })}
                
                {rewards.length === 0 && (
                  <div className="col-span-2 text-center py-8">
                    <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No achievements available</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}