import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Star, Award, Target, TrendingUp, Users, BookOpen, Clock, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useCollaborationRewards } from "@/hooks/useCollaborationRewards";
import { AchievementNotification } from "@/components/achievement-notification";

export default function CollaborationRewards() {
  const { user } = useAuth();
  const {
    stats,
    isLoading,
    pendingAchievements,
    getCurrentLevel,
    getNextLevelRequirements,
    clearPendingAchievements,
    recordChapterCompletion,
    recordPeerReview,
    recordEditing,
    recordMentoring,
    recordFeedback,
  } = useCollaborationRewards();

  const [selectedTab, setSelectedTab] = useState('overview');

  const currentLevel = stats ? getCurrentLevel(stats.totalPointsEarned) : { level: 1, title: "Novice Writer" };
  const pointsToNextLevel = stats ? getNextLevelRequirements(stats.totalPointsEarned) : 0;

  const handleTestContribution = async (type: string) => {
    try {
      switch (type) {
        case 'chapter':
          await recordChapterCompletion(1, 1, 1500, 120);
          break;
        case 'review':
          await recordPeerReview(1, 1, 4.5);
          break;
        case 'editing':
          await recordEditing(1, 1, 45);
          break;
        case 'mentoring':
          await recordMentoring(1, 60, "New Author");
          break;
        case 'feedback':
          await recordFeedback(1, 1);
          break;
      }
    } catch (error) {
      console.error('Error recording contribution:', error);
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
                <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Achievement Notifications */}
        {pendingAchievements.length > 0 && (
          <AchievementNotification
            achievements={pendingAchievements}
            onDismiss={clearPendingAchievements}
          />
        )}

        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Collaboration Rewards
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Track your collaborative writing journey and earn achievements
          </p>
        </div>

        {/* Level Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-16 w-16 border-4 border-white">
                    <AvatarImage src={user?.profileImageUrl || undefined} />
                    <AvatarFallback>{user?.firstName?.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h2 className="text-2xl font-bold">{user?.firstName} {user?.lastName}</h2>
                    <p className="text-lg opacity-90">{currentLevel.title}</p>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold">{stats?.totalPointsEarned || 0}</div>
                  <p className="opacity-75">Total Points</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Level {currentLevel.level}</span>
                  <span>{pointsToNextLevel} points to next level</span>
                </div>
                <Progress 
                  value={pointsToNextLevel > 0 ? ((250 - pointsToNextLevel) / 250) * 100 : 100} 
                  className="h-3 bg-white/20"
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-6 text-center">
                <BookOpen className="h-12 w-12 text-blue-500 mx-auto mb-3" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats?.contributionBreakdown?.chapters || 0}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Chapters Written</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardContent className="p-6 text-center">
                <Star className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats?.contributionBreakdown?.reviews || 0}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Reviews Given</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardContent className="p-6 text-center">
                <Users className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats?.contributionBreakdown?.mentoring || 0}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Mentoring Sessions</p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardContent className="p-6 text-center">
                <Trophy className="h-12 w-12 text-purple-500 mx-auto mb-3" />
                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats?.achievements?.length || 0}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300">Achievements</p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 gap-1">
            <TabsTrigger value="overview" className="text-sm sm:text-base px-3 py-2">
              Overview
            </TabsTrigger>
            <TabsTrigger value="achievements" className="text-sm sm:text-base px-3 py-2">
              <span className="hidden sm:inline">Achievements</span>
              <span className="sm:hidden">Awards</span>
            </TabsTrigger>
            <TabsTrigger value="test" className="text-sm sm:text-base px-3 py-2">
              <span className="hidden sm:inline">Test Actions</span>
              <span className="sm:hidden">Test</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your latest collaborative contributions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats?.recentRewards?.map((reward, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-full">
                          <Award className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{reward.title}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">{reward.description}</p>
                        </div>
                      </div>
                      <Badge>+{reward.pointsAwarded} pts</Badge>
                    </div>
                  )) || (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                      No recent activity. Start collaborating to earn rewards!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {stats?.achievements?.map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4">
                        <div 
                          className="p-3 rounded-full"
                          style={{ backgroundColor: achievement.badgeColor + '20' }}
                        >
                          <Trophy className="h-6 w-6" style={{ color: achievement.badgeColor }} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900 dark:text-white mb-2">
                            {achievement.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                            {achievement.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <Badge>+{achievement.pointsAwarded} points</Badge>
                            <span className="text-xs text-gray-500">
                              {new Date(achievement.unlockedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )) || (
                <div className="col-span-2 text-center py-12">
                  <Trophy className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-xl text-gray-500 dark:text-gray-400">No achievements yet</p>
                  <p className="text-gray-400 dark:text-gray-500">Start collaborating to unlock your first achievement!</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="test" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Test Contribution Actions</CardTitle>
                <CardDescription>
                  Test the rewards system by simulating different collaboration activities
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button onClick={() => handleTestContribution('chapter')} className="flex items-center justify-between">
                    <span>Complete Chapter</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  
                  <Button onClick={() => handleTestContribution('review')} variant="outline" className="flex items-center justify-between">
                    <span>Peer Review</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  
                  <Button onClick={() => handleTestContribution('editing')} variant="outline" className="flex items-center justify-between">
                    <span>Edit Content</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  
                  <Button onClick={() => handleTestContribution('mentoring')} variant="outline" className="flex items-center justify-between">
                    <span>Mentor Session</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  
                  <Button onClick={() => handleTestContribution('feedback')} variant="outline" className="flex items-center justify-between">
                    <span>Give Feedback</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}