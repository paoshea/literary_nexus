import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Trophy,
  Star,
  Target,
  Calendar,
  Flame,
  BookOpen,
  PenTool,
  Users,
  Crown,
  Award,
  Zap,
  CheckCircle,
  Clock,
  TrendingUp,
  Gift
} from "lucide-react";

interface Achievement {
  id: number;
  progress: number;
  isCompleted: boolean;
  completedAt?: string;
  achievement: {
    id: number;
    name: string;
    description: string;
    category: string;
    type: string;
    targetValue: number;
    points: number;
    badgeIcon: string;
    badgeColor: string;
    rarity: string;
  };
}

interface UserPoints {
  totalPoints: number;
  writingPoints: number;
  readingPoints: number;
  socialPoints: number;
  collaborationPoints: number;
  streakPoints: number;
  currentLevel: number;
  pointsToNextLevel: number;
}

interface UserStreaks {
  writingStreak: number;
  readingStreak: number;
  loginStreak: number;
  longestWritingStreak: number;
  longestReadingStreak: number;
  longestLoginStreak: number;
}

interface WeeklyChallenge {
  id: number;
  title: string;
  description: string;
  challengeType: string;
  targetValue: number;
  points: number;
  startDate: string;
  endDate: string;
  userProgress?: number;
  isCompleted?: boolean;
  completedAt?: string;
}

interface LeaderboardEntry {
  userId: string;
  points: number;
  level: number;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl: string;
    isAuthor: boolean;
  };
}

const iconMap: Record<string, any> = {
  Pen: PenTool,
  FileText: BookOpen,
  Edit3: PenTool,
  BookOpen: BookOpen,
  Book: BookOpen,
  Scroll: BookOpen,
  Map: Target,
  Crown: Crown,
  Trophy: Trophy,
  Zap: Zap,
  Eye: BookOpen,
  Glasses: BookOpen,
  Compass: Target,
  Search: Target,
  Library: BookOpen,
  GraduationCap: Award,
  Award: Award,
  MessageCircle: Users,
  MessageSquare: Users,
  Users: Users,
  Megaphone: Users,
  Heart: Users,
  Star: Star,
  UserPlus: Users,
  Flag: Target,
  Lightbulb: Zap,
  Handshake: Users,
  Calendar: Calendar,
  CheckCircle: CheckCircle,
  Target: Target,
  Flame: Flame,
  BookHeart: BookOpen,
  Bookmark: BookOpen,
  Infinity: Crown
};

const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case 'common': return 'bg-gray-500';
    case 'rare': return 'bg-blue-500';
    case 'epic': return 'bg-purple-500';
    case 'legendary': return 'bg-yellow-500';
    default: return 'bg-gray-500';
  }
};

const getProgressColor = (progress: number, target: number) => {
  const percentage = (progress / target) * 100;
  if (percentage >= 100) return 'bg-green-500';
  if (percentage >= 75) return 'bg-blue-500';
  if (percentage >= 50) return 'bg-yellow-500';
  return 'bg-gray-400';
};

export default function AchievementsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [leaderboardCategory, setLeaderboardCategory] = useState('total');
  const { toast } = useToast();

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['/api/achievements/dashboard'],
  });

  const { data: achievements = [], isLoading: achievementsLoading } = useQuery({
    queryKey: ['/api/achievements/user'],
  });

  const { data: leaderboard = [], isLoading: leaderboardLoading } = useQuery({
    queryKey: ['/api/achievements/leaderboard', leaderboardCategory],
    queryFn: () => apiRequest('GET', `/api/achievements/leaderboard?category=${leaderboardCategory}&limit=10`),
  });

  const logActivityMutation = useMutation({
    mutationFn: async (activity: any) => {
      await apiRequest('POST', '/api/achievements/activity', activity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/achievements/dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['/api/achievements/user'] });
      toast({
        title: "Achievement Progress Updated",
        description: "Your activity has been logged successfully!",
      });
    },
  });

  if (dashboardLoading || achievementsLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="h-8 bg-gray-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const points: UserPoints = dashboardData?.points || {
    totalPoints: 0,
    currentLevel: 1,
    pointsToNextLevel: 100,
    writingPoints: 0,
    readingPoints: 0,
    socialPoints: 0,
    collaborationPoints: 0,
    streakPoints: 0
  };

  const streaks: UserStreaks = dashboardData?.streaks || {
    writingStreak: 0,
    readingStreak: 0,
    loginStreak: 0,
    longestWritingStreak: 0,
    longestReadingStreak: 0,
    longestLoginStreak: 0
  };

  const challenges: WeeklyChallenge[] = dashboardData?.challenges || [];
  const recentAchievements = dashboardData?.recentAchievements || [];
  const userRank = dashboardData?.rank;

  const filteredAchievements = achievements.filter((achievement: Achievement) => 
    selectedCategory === 'all' || achievement.achievement.category === selectedCategory
  );

  const categories = ['all', 'writing', 'reading', 'social', 'collaboration', 'streak'];

  const testActivity = (type: string) => {
    logActivityMutation.mutate({
      activityType: type,
      value: type === 'write' ? 100 : 1,
      metadata: { source: 'test' }
    });
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Trophy className="w-8 h-8 text-yellow-500" />
          Achievements & Progress
        </h1>
        <p className="text-muted-foreground">
          Track your writing journey, earn achievements, and compete with fellow writers
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Points</p>
                <p className="text-2xl font-bold">{points.totalPoints.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Crown className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Level</p>
                <p className="text-2xl font-bold">{points.currentLevel}</p>
                <Progress 
                  value={((1000 - points.pointsToNextLevel) / 1000) * 100} 
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">Writing Streak</p>
                <p className="text-2xl font-bold">{streaks.writingStreak}</p>
                <p className="text-xs text-muted-foreground">Best: {streaks.longestWritingStreak}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Global Rank</p>
                <p className="text-2xl font-bold">#{userRank || '—'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="achievements" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="challenges">Weekly Challenges</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="streaks">Streaks & Stats</TabsTrigger>
        </TabsList>

        <TabsContent value="achievements" className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="capitalize"
              >
                {category === 'all' ? 'All Categories' : category}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAchievements.map((userAchievement: Achievement) => {
              const achievement = userAchievement.achievement;
              const IconComponent = iconMap[achievement.badgeIcon] || Trophy;
              const progressPercentage = achievement.targetValue 
                ? (userAchievement.progress / achievement.targetValue) * 100 
                : 0;

              return (
                <Card key={achievement.id} className={`relative ${userAchievement.isCompleted ? 'ring-2 ring-green-500' : ''}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`p-2 rounded-full ${getRarityColor(achievement.rarity)}`}>
                          <IconComponent className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-sm">{achievement.name}</CardTitle>
                          <Badge variant="outline" className="text-xs capitalize">
                            {achievement.rarity}
                          </Badge>
                        </div>
                      </div>
                      {userAchievement.isCompleted && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      {achievement.description}
                    </p>
                    
                    {achievement.targetValue && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{userAchievement.progress} / {achievement.targetValue}</span>
                        </div>
                        <Progress value={Math.min(progressPercentage, 100)} />
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center mt-3">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm font-medium">{achievement.points} points</span>
                      </div>
                      {userAchievement.completedAt && (
                        <span className="text-xs text-muted-foreground">
                          {new Date(userAchievement.completedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="challenges" className="space-y-4">
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="w-5 h-5" />
            <h2 className="text-xl font-semibold">Weekly Challenges</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {challenges.map((challenge: WeeklyChallenge) => {
              const progressPercentage = challenge.userProgress 
                ? (challenge.userProgress / challenge.targetValue) * 100 
                : 0;
              const endDate = new Date(challenge.endDate);
              const isExpired = endDate < new Date();

              return (
                <Card key={challenge.id} className={challenge.isCompleted ? 'ring-2 ring-green-500' : ''}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{challenge.title}</CardTitle>
                        <CardDescription>{challenge.description}</CardDescription>
                      </div>
                      {challenge.isCompleted && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{challenge.userProgress || 0} / {challenge.targetValue}</span>
                      </div>
                      <Progress value={Math.min(progressPercentage, 100)} />
                      
                      <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-1">
                          <Gift className="w-4 h-4 text-purple-500" />
                          <span className="text-sm font-medium">{challenge.points} points</span>
                        </div>
                        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>
                            {isExpired ? 'Expired' : `Ends ${endDate.toLocaleDateString()}`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Global Leaderboard</h2>
            <div className="flex gap-2">
              {['total', 'writing', 'reading', 'social'].map(category => (
                <Button
                  key={category}
                  variant={leaderboardCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setLeaderboardCategory(category)}
                  className="capitalize"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {leaderboardLoading ? (
                <div className="p-6">Loading leaderboard...</div>
              ) : (
                <div className="space-y-0">
                  {leaderboard.map((entry: LeaderboardEntry, index: number) => (
                    <div key={entry.userId} className="flex items-center justify-between p-4 border-b last:border-b-0">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted font-semibold">
                          {index + 1}
                        </div>
                        <div className="flex items-center space-x-2">
                          {entry.user.profileImageUrl ? (
                            <img 
                              src={entry.user.profileImageUrl} 
                              alt={`${entry.user.firstName} ${entry.user.lastName}`}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-medium">
                                {entry.user.firstName?.[0]}{entry.user.lastName?.[0]}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium">
                              {entry.user.firstName} {entry.user.lastName}
                            </p>
                            {entry.user.isAuthor && (
                              <Badge variant="secondary" className="text-xs">Author</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{entry.points.toLocaleString()} pts</p>
                        <p className="text-sm text-muted-foreground">Level {entry.level}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="streaks" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <span>Current Streaks</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Writing Streak</span>
                  <span className="font-semibold">{streaks.writingStreak} days</span>
                </div>
                <div className="flex justify-between">
                  <span>Reading Streak</span>
                  <span className="font-semibold">{streaks.readingStreak} days</span>
                </div>
                <div className="flex justify-between">
                  <span>Login Streak</span>
                  <span className="font-semibold">{streaks.loginStreak} days</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Award className="w-5 h-5 text-yellow-500" />
                  <span>Personal Bests</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Longest Writing Streak</span>
                  <span className="font-semibold">{streaks.longestWritingStreak} days</span>
                </div>
                <div className="flex justify-between">
                  <span>Longest Reading Streak</span>
                  <span className="font-semibold">{streaks.longestReadingStreak} days</span>
                </div>
                <div className="flex justify-between">
                  <span>Longest Login Streak</span>
                  <span className="font-semibold">{streaks.longestLoginStreak} days</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-blue-500" />
                  <span>Points Breakdown</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Writing Points</span>
                  <span className="font-semibold">{points.writingPoints}</span>
                </div>
                <div className="flex justify-between">
                  <span>Reading Points</span>
                  <span className="font-semibold">{points.readingPoints}</span>
                </div>
                <div className="flex justify-between">
                  <span>Social Points</span>
                  <span className="font-semibold">{points.socialPoints}</span>
                </div>
                <div className="flex justify-between">
                  <span>Collaboration Points</span>
                  <span className="font-semibold">{points.collaborationPoints}</span>
                </div>
                <div className="flex justify-between">
                  <span>Streak Points</span>
                  <span className="font-semibold">{points.streakPoints}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                {recentAchievements.length > 0 ? (
                  <div className="space-y-3">
                    {recentAchievements.map((recent: any) => {
                      const IconComponent = iconMap[recent.achievement.badgeIcon] || Trophy;
                      return (
                        <div key={recent.id} className="flex items-center space-x-3">
                          <div className={`p-2 rounded-full ${getRarityColor(recent.achievement.rarity)}`}>
                            <IconComponent className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-sm">{recent.achievement.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(recent.completedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-yellow-500" />
                            <span className="text-sm">{recent.achievement.points}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">No recent achievements</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Test Activity Buttons - Development Only */}
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle className="text-sm">Test Activities (Development)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => testActivity('write')}
                  disabled={logActivityMutation.isPending}
                >
                  Log Writing (100 words)
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => testActivity('chapter_complete')}
                  disabled={logActivityMutation.isPending}
                >
                  Complete Chapter
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => testActivity('chapter_read')}
                  disabled={logActivityMutation.isPending}
                >
                  Read Chapter
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => testActivity('comment')}
                  disabled={logActivityMutation.isPending}
                >
                  Leave Comment
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}