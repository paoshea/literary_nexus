import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Trophy,
  Star,
  Crown,
  Medal,
  Award,
  Zap,
  Target,
  TrendingUp,
  Calendar,
  Users,
  BookOpen,
  PenTool,
  MessageSquare,
  Flame,
  Gift,
  Sparkles,
  Lock,
  Unlock,
  ArrowUp,
  Clock,
  BarChart3
} from "lucide-react";

interface Achievement {
  id: number;
  name: string;
  description: string;
  category: string;
  rarity: string;
  points: number;
  target_value: number;
  progress: number;
  is_completed: boolean;
  completed_at: string | null;
  icon?: string;
}

interface UserStats {
  total_points: number;
  current_level: number;
  points_to_next_level: number;
  achievements_unlocked: number;
  total_achievements: number;
  rank: number;
  streak_days: number;
}

interface WeeklyChallenge {
  id: number;
  title: string;
  description: string;
  target_value: number;
  points_reward: number;
  progress: number;
  is_completed: boolean;
  ends_at: string;
}

interface ClaimAchievementResponse {
  claimed: boolean;
  achievement: Achievement;
}

const rarityColors = {
  common: "bg-gray-100 text-gray-800 border-gray-300",
  rare: "bg-blue-100 text-blue-800 border-blue-300",
  epic: "bg-purple-100 text-purple-800 border-purple-300",
  legendary: "bg-yellow-100 text-yellow-800 border-yellow-300"
};

const rarityIcons = {
  common: Medal,
  rare: Award,
  epic: Crown,
  legendary: Trophy
};

const categoryIcons = {
  writing: PenTool,
  reading: BookOpen,
  social: Users,
  collaboration: MessageSquare,
  streak: Flame
};

export function InteractiveAchievementShowcase() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [showAnimation, setShowAnimation] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user achievements
  const { data: achievements, isLoading: achievementsLoading } = useQuery<Achievement[]>({
    queryKey: ['/api/achievements/user'],
    queryFn: () => apiRequest<Achievement[]>('GET', '/api/achievements/user'),
  });

  // Fetch user stats
  const { data: userStats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ['/api/achievements/stats'],
    queryFn: () => apiRequest<UserStats>('GET', '/api/achievements/stats'),
  });

  // Fetch weekly challenges
  const { data: weeklyChallenge, isLoading: challengeLoading } = useQuery<WeeklyChallenge>({
    queryKey: ['/api/achievements/weekly-challenge'],
    queryFn: () => apiRequest<WeeklyChallenge>('GET', '/api/achievements/weekly-challenge'),
  });

  // Fetch leaderboard
  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery<any[]>({
    queryKey: ['/api/achievements/leaderboard'],
    queryFn: () => apiRequest<any[]>('GET', '/api/achievements/leaderboard'),
  });

  // Claim achievement mutation
  const claimAchievementMutation = useMutation<ClaimAchievementResponse, Error, number>({
    mutationFn: (achievementId: number) => {
      return apiRequest<ClaimAchievementResponse>('POST', `/api/achievements/${achievementId}/claim`);
    },
    onSuccess: (data) => {
      if (data.claimed) {
        setShowAnimation(data.achievement.id);
        toast({
          title: "Achievement Unlocked!",
          description: `You earned "${data.achievement.name}" for ${data.achievement.points} points!`,
        });
        
        // Trigger confetti animation
        setTimeout(() => setShowAnimation(null), 3000);
        
        // Refresh data
        queryClient.invalidateQueries({ queryKey: ['/api/achievements/user'] });
        queryClient.invalidateQueries({ queryKey: ['/api/achievements/stats'] });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to claim achievement. Please try again.",
        variant: "destructive",
      });
    },
  });

  const categories = ["all", "writing", "reading", "social", "collaboration", "streak"];
  
  const filteredAchievements = Array.isArray(achievements) 
    ? achievements.filter((achievement: Achievement) => 
        selectedCategory === "all" || achievement.category === selectedCategory
      ) 
    : [];

  const completedAchievements = Array.isArray(achievements) 
    ? achievements.filter((a: Achievement) => a.is_completed) 
    : [];
  const inProgressAchievements = Array.isArray(achievements) 
    ? achievements.filter((a: Achievement) => !a.is_completed && a.progress > 0) 
    : [];
  const lockedAchievements = Array.isArray(achievements) 
    ? achievements.filter((a: Achievement) => !a.is_completed && a.progress === 0) 
    : [];

  const getRarityIcon = (rarity: string | null | undefined) => {
    const safeRarity = rarity || 'common';
    const IconComponent = rarityIcons[safeRarity as keyof typeof rarityIcons] || Medal;
    return IconComponent;
  };

  const getCategoryIcon = (category: string) => {
    const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || Target;
    return IconComponent;
  };

  const getProgressPercentage = (progress: number, target: number) => {
    if (target === 0) return 100;
    return Math.min((progress / target) * 100, 100);
  };

  const canClaimAchievement = (achievement: Achievement) => {
    return !achievement.is_completed && achievement.progress >= achievement.target_value;
  };

  const AchievementCard = ({ achievement }: { achievement: Achievement }) => {
    const RarityIcon = getRarityIcon(achievement.rarity);
    const CategoryIcon = getCategoryIcon(achievement.category);
    const progressPercentage = getProgressPercentage(achievement.progress, achievement.target_value);
    const isClaimable = canClaimAchievement(achievement);
    const isAnimating = showAnimation === achievement.id;

    return (
      <Dialog>
        <DialogTrigger asChild>
          <Card 
            className={`cursor-pointer transition-all duration-200 hover:scale-105 hover:shadow-lg border-2 ${
              achievement.is_completed 
                ? 'border-green-300 bg-green-50' 
                : isClaimable 
                ? 'border-yellow-300 bg-yellow-50 animate-pulse'
                : 'border-gray-200'
            } ${isAnimating ? 'animate-bounce' : ''}`}
            onClick={() => setSelectedAchievement(achievement)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CategoryIcon className="h-5 w-5 text-gray-600" />
                  <RarityIcon className={`h-6 w-6 ${
                    achievement.is_completed ? 'text-yellow-500' : 'text-gray-400'
                  }`} />
                  {achievement.is_completed && <Sparkles className="h-4 w-4 text-yellow-500" />}
                  {!achievement.is_completed && achievement.progress === 0 && <Lock className="h-4 w-4 text-gray-400" />}
                </div>
                <Badge 
                  variant="outline" 
                  className={rarityColors[achievement.rarity as keyof typeof rarityColors]}
                >
                  {achievement.points} pts
                </Badge>
              </div>
              <CardTitle className={`text-lg ${achievement.is_completed ? 'text-green-700' : 'text-gray-700'}`}>
                {achievement.name}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-3">
                {achievement.description}
              </CardDescription>
              {!achievement.is_completed && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-medium">
                      {achievement.progress}/{achievement.target_value}
                    </span>
                  </div>
                  <Progress value={progressPercentage} className="h-2" />
                  {isClaimable && (
                    <div className="flex items-center space-x-1 text-yellow-600 text-sm font-medium">
                      <Gift className="h-4 w-4" />
                      <span>Ready to claim!</span>
                    </div>
                  )}
                </div>
              )}
              {achievement.is_completed && (
                <div className="flex items-center space-x-2 text-green-600 text-sm font-medium">
                  <Unlock className="h-4 w-4" />
                  <span>Completed {new Date(achievement.completed_at!).toLocaleDateString()}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center space-x-3 mb-2">
              <RarityIcon className={`h-8 w-8 ${
                achievement.is_completed ? 'text-yellow-500' : 'text-gray-400'
              }`} />
              <div>
                <DialogTitle className="text-xl">{achievement.name}</DialogTitle>
                <Badge className={`mt-1 ${rarityColors[(achievement.rarity || 'common') as keyof typeof rarityColors]}`}>
                  {(achievement.rarity || 'common').charAt(0).toUpperCase() + (achievement.rarity || 'common').slice(1)} • {achievement.points} Points
                </Badge>
              </div>
            </div>
            <DialogDescription className="text-base leading-relaxed">
              {achievement.description}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {!achievement.is_completed && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Progress</span>
                  <span className="text-lg font-bold text-blue-600">
                    {achievement.progress}/{achievement.target_value}
                  </span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
                
                {isClaimable && (
                  <Button 
                    onClick={() => claimAchievementMutation.mutate(achievement.id)}
                    disabled={claimAchievementMutation.isPending}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-white"
                  >
                    <Gift className="h-4 w-4 mr-2" />
                    {claimAchievementMutation.isPending ? 'Claiming...' : 'Claim Achievement'}
                  </Button>
                )}
              </div>
            )}
            
            {achievement.is_completed && (
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="flex items-center space-x-2 text-green-700">
                  <Trophy className="h-5 w-5" />
                  <span className="font-semibold">Achievement Unlocked!</span>
                </div>
                <p className="text-green-600 text-sm mt-1">
                  Completed on {new Date(achievement.completed_at!).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  };

  const StatsOverview = () => (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            <div>
              <p className="text-sm text-gray-600">Total Points</p>
              <p className="text-xl font-bold">{(userStats as any)?.total_points || 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-2">
            <ArrowUp className="h-5 w-5 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600">Level</p>
              <p className="text-xl font-bold">{(userStats as any)?.current_level || 1}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-2">
            <Medal className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-sm text-gray-600">Achievements</p>
              <p className="text-xl font-bold">
                {(userStats as any)?.achievements_unlocked || 0}/{(userStats as any)?.total_achievements || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <div>
              <p className="text-sm text-gray-600">Streak</p>
              <p className="text-xl font-bold">{(userStats as any)?.streak_days || 0} days</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const WeeklyChallengeCard = () => {
    if (!weeklyChallenge) return null;

    const daysLeft = Math.ceil((new Date((weeklyChallenge as any).ends_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    const progressPercentage = getProgressPercentage((weeklyChallenge as any).progress, (weeklyChallenge as any).target_value);

    return (
      <Card className="mb-6 border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-purple-700">Weekly Challenge</CardTitle>
            </div>
            <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300">
              {(weeklyChallenge as any).points_reward} pts
            </Badge>
          </div>
          <CardDescription className="text-purple-600">
            {(weeklyChallenge as any).description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-medium">Progress</span>
              <span className="text-lg font-bold text-purple-600">
                {(weeklyChallenge as any).progress}/{(weeklyChallenge as any).target_value}
              </span>
            </div>
            <Progress value={progressPercentage} className="h-3" />
            <div className="flex justify-between text-sm text-gray-600">
              <span>{daysLeft} days remaining</span>
              {(weeklyChallenge as any).is_completed && (
                <span className="text-green-600 font-medium">✓ Completed</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const LeaderboardCard = () => (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5 text-blue-600" />
          <CardTitle>Leaderboard</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {leaderboardLoading ? (
          <div>Loading leaderboard...</div>
        ) : (
          <div className="space-y-2">
            {Array.isArray(leaderboard) && leaderboard.slice(0, 5).map((user: any, index: number) => (
              <div key={user.user_id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                <div className="flex items-center space-x-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? 'bg-yellow-500 text-white' :
                    index === 1 ? 'bg-gray-400 text-white' :
                    index === 2 ? 'bg-orange-500 text-white' :
                    'bg-gray-200 text-gray-700'
                  }`}>
                    {index + 1}
                  </span>
                  <span className="font-medium">{user.email?.split('@')[0] || 'Anonymous'}</span>
                </div>
                <div className="text-right">
                  <div className="font-bold">{user.total_points} pts</div>
                  <div className="text-sm text-gray-600">Level {user.current_level}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (achievementsLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Achievement Showcase</h1>
        <p className="text-gray-600">Track your progress and unlock rewards as you write, read, and engage with the community.</p>
      </div>

      <StatsOverview />
      <WeeklyChallengeCard />

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-6">
        <TabsList className="grid w-full grid-cols-6">
          {categories.map((category) => (
            <TabsTrigger key={category} value={category} className="flex items-center space-x-1">
              {category !== 'all' && (
                React.createElement(getCategoryIcon(category), { className: "h-4 w-4" })
              )}
              <span className="capitalize">{category}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-6">
          {/* Completed Achievements */}
          {completedAchievements.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <span>Unlocked Achievements ({completedAchievements.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAchievements
                  .filter((achievement: Achievement) => achievement.is_completed)
                  .map((achievement: Achievement) => (
                    <AchievementCard key={achievement.id} achievement={achievement} />
                  ))}
              </div>
            </div>
          )}

          {/* In Progress Achievements */}
          {inProgressAchievements.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-blue-500" />
                <span>In Progress ({inProgressAchievements.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAchievements
                  .filter((achievement: Achievement) => !achievement.is_completed && achievement.progress > 0)
                  .map((achievement: Achievement) => (
                    <AchievementCard key={achievement.id} achievement={achievement} />
                  ))}
              </div>
            </div>
          )}

          {/* Locked Achievements */}
          {lockedAchievements.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <Lock className="h-5 w-5 text-gray-500" />
                <span>Locked Achievements ({lockedAchievements.length})</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredAchievements
                  .filter((achievement: Achievement) => !achievement.is_completed && achievement.progress === 0)
                  .map((achievement: Achievement) => (
                    <AchievementCard key={achievement.id} achievement={achievement} />
                  ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <LeaderboardCard />
    </div>
  );
}