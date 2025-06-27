import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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

const iconMap = {
  Trophy, Award, Star, Target, Calendar, TrendingUp, CheckCircle, Clock, Zap,
  BookOpen, Type, Tag, Layers, Brain, Grid, Crown, Quote, PenTool, Heart, Lightbulb
};

const tierColors = {
  bronze: 'bg-orange-100 text-orange-800 border-orange-200',
  silver: 'bg-gray-100 text-gray-800 border-gray-200',
  gold: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  platinum: 'bg-purple-100 text-purple-800 border-purple-200',
  diamond: 'bg-blue-100 text-blue-800 border-blue-200'
};

const categoryColors = {
  milestone: 'bg-green-100 text-green-800',
  consistency: 'bg-blue-100 text-blue-800',
  productivity: 'bg-orange-100 text-orange-800',
  community: 'bg-pink-100 text-pink-800'
};

export default function AchievementsDashboard() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [celebrationAchievement, setCelebrationAchievement] = useState<UserAchievement | null>(null);

  const { data: userAchievements = [], isLoading: loadingAchievements } = useQuery({
    queryKey: ['/api/achievements/user'],
    staleTime: 30000
  });

  const { data: achievementStats, isLoading: loadingStats } = useQuery({
    queryKey: ['/api/achievements/stats'],
    staleTime: 30000
  });

  const { data: checkResult, refetch: checkAchievements } = useQuery({
    queryKey: ['/api/achievements/check'],
    enabled: false
  });

  const handleCheckAchievements = async () => {
    const result = await checkAchievements();
    if (result.data?.newAchievements?.length > 0) {
      setCelebrationAchievement(result.data.newAchievements[0]);
    }
  };

  const filteredAchievements = userAchievements.filter((ua: UserAchievement) => 
    selectedCategory === 'all' || ua.achievement.category === selectedCategory
  );

  const completedAchievements = filteredAchievements.filter((ua: UserAchievement) => ua.isCompleted);
  const inProgressAchievements = filteredAchievements.filter((ua: UserAchievement) => !ua.isCompleted && ua.progress > 0);
  const lockedAchievements = filteredAchievements.filter((ua: UserAchievement) => ua.progress === 0);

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
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-full ${isCompleted ? 'bg-green-100' : 'bg-gray-100'}`}>
                <IconComponent className={`h-5 w-5 ${isCompleted ? 'text-green-600' : 'text-gray-600'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className={`font-semibold truncate ${isCompleted ? 'text-green-900' : 'text-gray-900'}`}>
                    {achievement.name}
                  </h3>
                  <Badge className={`text-xs ${tierColors[achievement.tier]}`}>
                    {achievement.tier}
                  </Badge>
                  {isCompleted && <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />}
                </div>
                <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                <div className="flex items-center justify-between">
                  <Badge className={`text-xs ${categoryColors[achievement.category]}`}>
                    {achievement.category}
                  </Badge>
                  <span className="text-xs font-medium text-blue-600">
                    {achievement.pointsValue} points
                  </span>
                </div>
                {showProgress && !isCompleted && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>Progress: {progress}/{progressRequired}</span>
                      <span>{progressPercentage.toFixed(0)}%</span>
                    </div>
                    <Progress value={progressPercentage} className="h-2" />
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
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Achievement Center</h1>
        <p className="text-gray-600">Track your progress and unlock new milestones</p>
      </div>

      {/* Achievement Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{achievementStats?.totalEarned || 0}</div>
            <div className="text-sm text-gray-600">Earned</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Star className="h-8 w-8 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{achievementStats?.totalPoints || 0}</div>
            <div className="text-sm text-gray-600">Total Points</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="h-8 w-8 text-orange-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{achievementStats?.inProgress || 0}</div>
            <div className="text-sm text-gray-600">In Progress</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">{achievementStats?.thisWeek || 0}</div>
            <div className="text-sm text-gray-600">This Week</div>
          </CardContent>
        </Card>
      </div>

      {/* Check for New Achievements Button */}
      <div className="mb-6">
        <Button onClick={handleCheckAchievements} className="bg-blue-600 hover:bg-blue-700">
          <Zap className="h-4 w-4 mr-2" />
          Check for New Achievements
        </Button>
      </div>

      {/* Achievement Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="milestone">Milestones</TabsTrigger>
          <TabsTrigger value="consistency">Consistency</TabsTrigger>
          <TabsTrigger value="productivity">Productivity</TabsTrigger>
          <TabsTrigger value="community">Community</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          <Tabs defaultValue="completed">
            <TabsList>
              <TabsTrigger value="completed">
                Completed ({completedAchievements.length})
              </TabsTrigger>
              <TabsTrigger value="progress">
                In Progress ({inProgressAchievements.length})
              </TabsTrigger>
              <TabsTrigger value="locked">
                Locked ({lockedAchievements.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="completed" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedAchievements.map((ua) => (
                  <AchievementCard key={ua.achievement.id} userAchievement={ua} />
                ))}
              </div>
              {completedAchievements.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No completed achievements in this category yet
                </div>
              )}
            </TabsContent>

            <TabsContent value="progress" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {inProgressAchievements.map((ua) => (
                  <AchievementCard key={ua.achievement.id} userAchievement={ua} showProgress />
                ))}
              </div>
              {inProgressAchievements.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No achievements in progress in this category
                </div>
              )}
            </TabsContent>

            <TabsContent value="locked" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {lockedAchievements.map((ua) => (
                  <AchievementCard key={ua.achievement.id} userAchievement={ua} />
                ))}
              </div>
              {lockedAchievements.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No locked achievements in this category
                </div>
              )}
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>

      {/* Recent Achievements */}
      {achievementStats?.recentAchievements?.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recent Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {achievementStats.recentAchievements.map((recent, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="p-2 bg-green-100 rounded-full">
                    <Trophy className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{recent.achievement.name}</div>
                    <div className="text-sm text-gray-600">
                      Earned {recent.pointsEarned} points
                    </div>
                  </div>
                  <Badge className={tierColors[recent.achievement.tier]}>
                    {recent.achievement.tier}
                  </Badge>
                </div>
              ))}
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
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setCelebrationAchievement(null)}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="bg-white rounded-lg p-6 max-w-md w-full text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4">
                <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-2" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Achievement Unlocked!</h2>
                <h3 className="text-xl font-semibold text-gray-800 mb-1">
                  {celebrationAchievement.achievement.name}
                </h3>
                <p className="text-gray-600 mb-4">
                  {celebrationAchievement.achievement.description}
                </p>
                <Badge className={`mb-4 ${tierColors[celebrationAchievement.achievement.tier]}`}>
                  {celebrationAchievement.achievement.tier}
                </Badge>
                <div className="text-lg font-bold text-blue-600">
                  +{celebrationAchievement.achievement.pointsValue} points
                </div>
              </div>
              <Button onClick={() => setCelebrationAchievement(null)} className="w-full">
                Continue
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}