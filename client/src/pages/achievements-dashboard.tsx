import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import confetti from 'canvas-confetti';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  Trophy, 
  Award, 
  Star, 
  Target, 
  Calendar, 
  TrendingUp,
  CheckCircle,
  Clock,
  Zap,
  BookOpen,
  Type,
  Tag,
  Layers,
  Brain,
  Grid,
  Crown,
  Quote,
  PenTool,
  Heart,
  Lightbulb
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Achievement {
  id: string;
  name: string;
  description: string;
  category: 'milestone' | 'consistency' | 'productivity' | 'community';
  type: 'writing' | 'reading' | 'social';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  requirements: {
    metric: string;
    value: number;
    timeframe?: string;
  };
  iconName: string;
  colorScheme: string;
  pointsValue: number;
}

interface UserAchievement {
  achievement: Achievement;
  isCompleted: boolean;
  progress: number;
  progressRequired: number;
  completedAt?: Date;
  progressPercentage: number;
}

interface AchievementStats {
  totalEarned: number;
  totalPoints: number;
  inProgress: number;
  thisWeek: number;
  recentAchievements: Array<{
    achievement: Achievement;
    completedAt: Date;
    pointsEarned: number;
  }>;
}

interface CheckAchievementsResponse {
  newAchievements: UserAchievement[];
}

const iconMap = {
  Trophy, Award, Star, Target, Calendar, TrendingUp, CheckCircle, Clock, Zap,
  BookOpen, Type, Tag, Layers, Brain, Grid, Crown, Quote, PenTool, Heart, Lightbulb
};

const tierColors: Record<Achievement['tier'], string> = {
  bronze: 'bg-orange-100 text-orange-800 border-orange-200',
  silver: 'bg-gray-100 text-gray-800 border-gray-200',
  gold: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  platinum: 'bg-purple-100 text-purple-800 border-purple-200',
  diamond: 'bg-blue-100 text-blue-800 border-blue-200'
};

const categoryColors: Record<Achievement['category'], string> = {
  milestone: 'bg-green-100 text-green-800',
  consistency: 'bg-blue-100 text-blue-800',
  productivity: 'bg-orange-100 text-orange-800',
  community: 'bg-pink-100 text-pink-800'
};

export default function AchievementsDashboard() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [celebrationAchievement, setCelebrationAchievement] = useState<UserAchievement | null>(null);

  const { data: userAchievements = [], isLoading: loadingAchievements } = useQuery<UserAchievement[]>({
    queryKey: ['/api/achievements/user'],
    staleTime: 30000
  });

  const { data: achievementStats, isLoading: loadingStats } = useQuery<AchievementStats>({
    queryKey: ['/api/achievements/stats'],
    staleTime: 30000
  });

  const { refetch: checkAchievements } = useQuery<CheckAchievementsResponse>({
    queryKey: ['/api/achievements/check'],
    enabled: false
  });

  const fireConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  };

  const handleCheckAchievements = async () => {
    const result = await checkAchievements();
    const newOnes = result.data?.newAchievements ?? [];
    if (newOnes.length > 0) {
      setCelebrationAchievement(newOnes[0]);
      fireConfetti();
    }
  };

  const handleShareAchievement = (ua: UserAchievement) => {
    const text = `I just unlocked the "${ua.achievement.name}" achievement on BookBridge! ${ua.achievement.description} (+${ua.achievement.pointsValue} pts)`;
    if (navigator.share) {
      navigator.share({ title: 'BookBridge Achievement', text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => {
        alert('Achievement copied to clipboard!');
      });
    }
  };

  const filteredAchievements = userAchievements.filter((ua: UserAchievement) => 
    selectedCategory === 'all' || ua.achievement.category === selectedCategory
  );

  const completedAchievements: UserAchievement[] = filteredAchievements.filter((ua: UserAchievement) => ua.isCompleted);
  const inProgressAchievements: UserAchievement[] = filteredAchievements.filter((ua: UserAchievement) => !ua.isCompleted && ua.progress > 0);
  const lockedAchievements: UserAchievement[] = filteredAchievements.filter((ua: UserAchievement) => ua.progress === 0);

  const AchievementCard = ({ userAchievement, showProgress = false }: { userAchievement: UserAchievement; showProgress?: boolean }) => {
    const { achievement, isCompleted, progress, progressRequired, progressPercentage } = userAchievement;
    const IconComponent = iconMap[achievement.iconName as keyof typeof iconMap] || Trophy;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card className={`transition-all duration-200 hover:shadow-md ${isCompleted ? 'ring-2 ring-green-200 bg-green-50' : 'hover:shadow-lg'}`}>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className={`p-1.5 sm:p-2 rounded-full flex-shrink-0 ${isCompleted ? 'bg-green-100' : 'bg-gray-100'}`}>
                <IconComponent className={`h-4 w-4 sm:h-5 sm:w-5 ${isCompleted ? 'text-green-600' : 'text-gray-600'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-1 sm:gap-2 mb-1 flex-wrap">
                  <h3 className={`font-semibold text-sm sm:text-base leading-tight ${isCompleted ? 'text-green-900' : 'text-gray-900'} flex-1 min-w-0`}>
                    {achievement.name}
                  </h3>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Badge className={`text-xs ${tierColors[achievement.tier]}`}>
                      {achievement.tier}
                    </Badge>
                    {isCompleted && <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mb-2 leading-tight">{achievement.description}</p>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Badge className={`text-xs ${categoryColors[achievement.category]}`}>
                    {achievement.category}
                  </Badge>
                  <span className="text-xs font-medium text-blue-600">
                    {achievement.pointsValue} pts
                  </span>
                </div>
                {showProgress && !isCompleted && (
                  <div className="mt-2 sm:mt-3">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Progress: {progress}/{progressRequired}</span>
                      <span>{progressPercentage.toFixed(0)}%</span>
                    </div>
                    <Progress value={progressPercentage} className="h-1.5 sm:h-2" />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (loadingAchievements || loadingStats) {
    return (
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 pt-20 sm:pt-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 sm:h-8 bg-gray-200 rounded w-2/3 sm:w-1/3"></div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 sm:h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 sm:h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 pt-20 sm:pt-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Achievement Center</h1>
        <p className="text-sm sm:text-base text-gray-600">Track your progress and unlock new milestones</p>
      </div>

      {/* Achievement Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <Card>
          <CardContent className="p-3 sm:p-4 text-center">
            <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500 mx-auto mb-1 sm:mb-2" />
            <div className="text-lg sm:text-2xl font-bold text-gray-900">{achievementStats?.totalEarned || 0}</div>
            <div className="text-xs sm:text-sm text-gray-600">Earned</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 text-center">
            <Star className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 mx-auto mb-1 sm:mb-2" />
            <div className="text-lg sm:text-2xl font-bold text-gray-900">{achievementStats?.totalPoints || 0}</div>
            <div className="text-xs sm:text-sm text-gray-600">Total Points</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 text-center">
            <Target className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500 mx-auto mb-1 sm:mb-2" />
            <div className="text-lg sm:text-2xl font-bold text-gray-900">{achievementStats?.inProgress || 0}</div>
            <div className="text-xs sm:text-sm text-gray-600">In Progress</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4 text-center">
            <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-green-500 mx-auto mb-1 sm:mb-2" />
            <div className="text-lg sm:text-2xl font-bold text-gray-900">{achievementStats?.thisWeek || 0}</div>
            <div className="text-xs sm:text-sm text-gray-600">This Week</div>
          </CardContent>
        </Card>
      </div>

      {/* Check for New Achievements Button */}
      <div className="mb-4 sm:mb-6">
        <Button 
          onClick={handleCheckAchievements} 
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 h-11 text-sm sm:text-base"
        >
          <Zap className="h-4 w-4 mr-2" />
          Check for New Achievements
        </Button>
      </div>

      {/* Achievement Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-5 gap-1 h-auto p-1">
          <TabsTrigger value="all" className="text-xs sm:text-sm h-9 sm:h-10">All</TabsTrigger>
          <TabsTrigger value="milestone" className="text-xs sm:text-sm h-9 sm:h-10">Milestones</TabsTrigger>
          <TabsTrigger value="consistency" className="text-xs sm:text-sm h-9 sm:h-10">Consistency</TabsTrigger>
          <TabsTrigger value="productivity" className="text-xs sm:text-sm h-9 sm:h-10 col-span-1 sm:col-span-1">Productivity</TabsTrigger>
          <TabsTrigger value="community" className="text-xs sm:text-sm h-9 sm:h-10 col-span-1 sm:col-span-1">Community</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-4 sm:mt-6">
          <Tabs defaultValue="completed">
            <TabsList className="grid w-full grid-cols-3 h-auto p-1">
              <TabsTrigger value="completed" className="text-xs sm:text-sm h-9 sm:h-10 px-2">
                Completed ({completedAchievements.length})
              </TabsTrigger>
              <TabsTrigger value="progress" className="text-xs sm:text-sm h-9 sm:h-10 px-2">
                In Progress ({inProgressAchievements.length})
              </TabsTrigger>
              <TabsTrigger value="locked" className="text-xs sm:text-sm h-9 sm:h-10 px-2">
                Locked ({lockedAchievements.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="completed" className="mt-3 sm:mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {completedAchievements.map((ua: UserAchievement) => (
                  <AchievementCard key={ua.achievement.id} userAchievement={ua} />
                ))}
              </div>
              {completedAchievements.length === 0 && (
                <div className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base">
                  No completed achievements in this category yet
                </div>
              )}
            </TabsContent>

            <TabsContent value="progress" className="mt-3 sm:mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {inProgressAchievements.map((ua: UserAchievement) => (
                  <AchievementCard key={ua.achievement.id} userAchievement={ua} showProgress />
                ))}
              </div>
              {inProgressAchievements.length === 0 && (
                <div className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base">
                  No achievements in progress in this category
                </div>
              )}
            </TabsContent>

            <TabsContent value="locked" className="mt-3 sm:mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {lockedAchievements.map((ua: UserAchievement) => (
                  <AchievementCard key={ua.achievement.id} userAchievement={ua} />
                ))}
              </div>
              {lockedAchievements.length === 0 && (
                <div className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base">
                  No locked achievements in this category
                </div>
              )}
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>

      {/* Recent Achievements */}
      {(achievementStats?.recentAchievements?.length ?? 0) > 0 && (
        <Card className="mt-6 sm:mt-8">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <Clock className="h-4 w-4 sm:h-5 sm:w-5" />
              Recent Achievements
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 sm:space-y-3">
              {achievementStats?.recentAchievements?.map(
                (recent: AchievementStats['recentAchievements'][number], index: number) => (
                  <div key={index} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gray-50 rounded-lg">
                    <div className="p-1.5 sm:p-2 bg-green-100 rounded-full flex-shrink-0">
                      <Trophy className="h-3 w-3 sm:h-4 sm:w-4 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm sm:text-base truncate">{recent.achievement.name}</div>
                      <div className="text-xs sm:text-sm text-gray-600">
                        Earned {recent.pointsEarned} points
                      </div>
                    </div>
                    <Badge className={`text-xs flex-shrink-0 ${tierColors[recent.achievement.tier]}`}>
                      {recent.achievement.tier}
                    </Badge>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Achievement Celebration Modal */}
      <AnimatePresence>
        {celebrationAchievement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50"
            onClick={() => setCelebrationAchievement(null)}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-white rounded-lg p-4 sm:p-6 max-w-sm sm:max-w-md w-full text-center mx-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 sm:mb-6">
                <div className="relative inline-block mb-3">
                  <Trophy className="h-14 w-14 sm:h-20 sm:w-20 text-yellow-500 mx-auto" />
                  <span className="absolute -top-1 -right-1 text-2xl">✨</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">Achievement Unlocked!</h2>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2 leading-tight">
                  {celebrationAchievement.achievement.name}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4 leading-relaxed">
                  {celebrationAchievement.achievement.description}
                </p>
                <div className="flex items-center justify-center gap-3 mb-3">
                  <Badge className={`text-xs sm:text-sm ${tierColors[celebrationAchievement.achievement.tier]}`}>
                    {celebrationAchievement.achievement.tier.charAt(0).toUpperCase() + celebrationAchievement.achievement.tier.slice(1)}
                  </Badge>
                  <span className="text-base sm:text-lg font-bold text-blue-600">
                    +{celebrationAchievement.achievement.pointsValue} pts
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <Button 
                  variant="outline"
                  onClick={() => handleShareAchievement(celebrationAchievement)}
                  className="flex-1 h-11 text-sm sm:text-base"
                >
                  Share
                </Button>
                <Button 
                  onClick={() => setCelebrationAchievement(null)} 
                  className="flex-1 h-11 text-sm sm:text-base"
                >
                  Continue
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
