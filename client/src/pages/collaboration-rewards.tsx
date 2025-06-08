import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Medal, Star, Users, BookOpen, MessageSquare, Edit3, Heart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface Achievement {
  id: number;
  achievementType: string;
  title: string;
  description: string;
  pointsAwarded: number;
  badgeColor: string;
  unlockedAt: Date;
}

interface Reward {
  id: number;
  rewardType: string;
  title: string;
  description: string;
  pointsAwarded: number;
  awardedAt: Date;
  isViewed: boolean;
}

interface CollaborationStats {
  totalContributions: number;
  totalPointsEarned: number;
  achievements: Achievement[];
  recentRewards: Reward[];
  contributionBreakdown: {
    chapters: number;
    reviews: number;
    edits: number;
    mentoring: number;
    feedback: number;
  };
}

export default function CollaborationRewards() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("overview");

  const { data: stats, isLoading } = useQuery<CollaborationStats>({
    queryKey: ['/api/collaboration/stats', user?.id],
    enabled: !!user?.id,
  });

  const getAchievementIcon = (type: string) => {
    switch (type) {
      case 'first_collaboration':
        return <Star className="h-6 w-6" />;
      case 'chapter_master':
        return <BookOpen className="h-6 w-6" />;
      case 'mentor':
        return <Users className="h-6 w-6" />;
      case 'speed_writer':
        return <Edit3 className="h-6 w-6" />;
      default:
        return <Trophy className="h-6 w-6" />;
    }
  };

  const getContributionIcon = (type: string) => {
    switch (type) {
      case 'chapters':
        return <BookOpen className="h-5 w-5" />;
      case 'reviews':
        return <MessageSquare className="h-5 w-5" />;
      case 'edits':
        return <Edit3 className="h-5 w-5" />;
      case 'mentoring':
        return <Users className="h-5 w-5" />;
      case 'feedback':
        return <Heart className="h-5 w-5" />;
      default:
        return <Star className="h-5 w-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900 p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900 p-8">
        <div className="max-w-6xl mx-auto text-center">
          <Trophy className="h-16 w-16 mx-auto mb-4 text-gray-400" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Start Your Collaboration Journey
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Begin collaborating with other authors to earn rewards and achievements!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Collaboration Rewards
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Earn points, unlock achievements, and celebrate your collaborative writing journey
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Total Points</p>
                  <p className="text-3xl font-bold">{stats.totalPointsEarned.toLocaleString()}</p>
                </div>
                <Trophy className="h-10 w-10 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100">Contributions</p>
                  <p className="text-3xl font-bold">{stats.totalContributions}</p>
                </div>
                <Users className="h-10 w-10 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Achievements</p>
                  <p className="text-3xl font-bold">{stats.achievements.length}</p>
                </div>
                <Medal className="h-10 w-10 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">Chapters Written</p>
                  <p className="text-3xl font-bold">{stats.contributionBreakdown.chapters}</p>
                </div>
                <BookOpen className="h-10 w-10 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="contributions">Contributions</TabsTrigger>
            <TabsTrigger value="rewards">Recent Rewards</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Contribution Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Contribution Breakdown</CardTitle>
                  <CardDescription>Your collaborative writing activities</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(stats.contributionBreakdown).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getContributionIcon(type)}
                        <span className="capitalize font-medium">{type.replace('_', ' ')}</span>
                      </div>
                      <Badge variant="secondary">{count}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Achievements */}
              <Card>
                <CardHeader>
                  <CardTitle>Latest Achievements</CardTitle>
                  <CardDescription>Your most recent accomplishments</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {stats.achievements.slice(0, 3).map((achievement) => (
                    <div key={achievement.id} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="p-2 rounded-full" style={{ backgroundColor: achievement.badgeColor }}>
                        {getAchievementIcon(achievement.achievementType)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900 dark:text-white">{achievement.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{achievement.description}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          +{achievement.pointsAwarded} points
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {stats.achievements.map((achievement) => (
                <Card key={achievement.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="p-3 rounded-full text-white" style={{ backgroundColor: achievement.badgeColor }}>
                        {getAchievementIcon(achievement.achievementType)}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white">{achievement.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{achievement.description}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                      </span>
                      <Badge variant="secondary">+{achievement.pointsAwarded} pts</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="contributions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Contribution History</CardTitle>
                <CardDescription>Track your collaborative writing impact</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(stats.contributionBreakdown).map(([type, count]) => {
                    const maxCount = Math.max(...Object.values(stats.contributionBreakdown));
                    const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
                    
                    return (
                      <div key={type} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            {getContributionIcon(type)}
                            <span className="capitalize font-medium">{type.replace('_', ' ')}</span>
                          </div>
                          <Badge variant="outline">{count}</Badge>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rewards" className="space-y-6">
            <div className="space-y-4">
              {stats.recentRewards.map((reward) => (
                <Card key={reward.id} className={`${!reward.isViewed ? 'ring-2 ring-blue-500' : ''}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-full">
                          <Trophy className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">{reward.title}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{reward.description}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(reward.awardedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant={reward.isViewed ? "secondary" : "default"}>
                        +{reward.pointsAwarded} points
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}