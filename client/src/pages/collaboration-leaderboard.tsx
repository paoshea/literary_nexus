import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Trophy, Medal, Crown, Star, TrendingUp, Users, BookOpen, Clock } from "lucide-react";
import { motion } from "framer-motion";

interface LeaderboardEntry {
  userId: string;
  userName?: string;
  profileImageUrl?: string;
  totalPoints: number | string;
  totalContributions?: number;
  rank?: number;
  level?: number;
  levelTitle?: string;
  weeklyPoints?: number;
  monthlyPoints?: number;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  contributionBreakdown?: {
    chapters: number;
    reviews: number;
    edits: number;
    mentoring: number;
    feedback: number;
  };
}

const getDisplayName = (entry: LeaderboardEntry | null | undefined): string => {
  if (!entry) return 'Anonymous';
  if (entry.userName) return entry.userName;
  if (entry.user?.firstName || entry.user?.lastName) {
    return `${entry.user?.firstName || ''} ${entry.user?.lastName || ''}`.trim();
  }
  return 'Anonymous';
};

const getPoints = (entry: LeaderboardEntry | null | undefined): number => {
  if (!entry) return 0;
  if (typeof entry.totalPoints === 'string') {
    const parsed = parseInt(entry.totalPoints, 10);
    return isNaN(parsed) ? 0 : parsed;
  }
  return entry.totalPoints || 0;
};

const getLevel = (points: number): { level: number; title: string } => {
  if (points >= 1000) return { level: 10, title: 'Grand Master' };
  if (points >= 500) return { level: 8, title: 'Master Collaborator' };
  if (points >= 250) return { level: 6, title: 'Expert Writer' };
  if (points >= 100) return { level: 4, title: 'Active Contributor' };
  if (points >= 50) return { level: 2, title: 'Rising Star' };
  return { level: 1, title: 'Newcomer' };
};

interface TeamStats {
  teamName: string;
  totalMembers: number;
  totalPoints: number;
  averageLevel: number;
  topContributor: string;
  weeklyGrowth: number;
}

export default function CollaborationLeaderboard() {
  const [selectedPeriod, setSelectedPeriod] = useState<'weekly' | 'monthly' | 'allTime'>('weekly');
  const [selectedTab, setSelectedTab] = useState('individual');

  const { data: leaderboardData, isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ['/api/collaboration/leaderboard', selectedPeriod],
  });
  
  // Ensure leaderboard is always an array
  const leaderboard = Array.isArray(leaderboardData) ? leaderboardData : [];

  const { data: teamStatsData } = useQuery<TeamStats[]>({
    queryKey: ['/api/collaboration/team-stats'],
  });
  
  // Ensure teamStats is always an array
  const teamStats = Array.isArray(teamStatsData) ? teamStatsData : [];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Trophy className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <span className="text-lg font-bold text-gray-600">#{rank}</span>;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return "from-yellow-400 to-yellow-600";
    if (rank === 2) return "from-gray-300 to-gray-500";
    if (rank === 3) return "from-amber-400 to-amber-600";
    return "from-blue-400 to-blue-600";
  };

  const getLevelColor = (level: number) => {
    if (level >= 8) return "bg-purple-500";
    if (level >= 6) return "bg-blue-500";
    if (level >= 4) return "bg-green-500";
    if (level >= 2) return "bg-yellow-500";
    return "bg-gray-500";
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
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Collaboration Leaderboard
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Celebrate the most dedicated collaborative writers in our community
          </p>
        </div>

        {/* Period Selection */}
        <div className="flex justify-center">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-1 shadow-sm">
            {(['weekly', 'monthly', 'allTime'] as const).map((period) => (
              <Button
                key={period}
                variant={selectedPeriod === period ? "default" : "ghost"}
                onClick={() => setSelectedPeriod(period)}
                className="mx-1"
              >
                {period === 'allTime' ? 'All Time' : period.charAt(0).toUpperCase() + period.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Top 3 Podium */}
        {leaderboard && leaderboard.length >= 3 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Second Place */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="order-1 md:order-1"
            >
              <Card className={`bg-gradient-to-br ${getRankColor(2)} text-white relative overflow-hidden`}>
                <CardContent className="p-6 text-center">
                  <div className="absolute top-4 right-4">
                    {getRankIcon(2)}
                  </div>
                  <Avatar className="h-20 w-20 mx-auto mb-4 border-4 border-white">
                    <AvatarImage src={leaderboard[1]?.profileImageUrl} />
                    <AvatarFallback>{getDisplayName(leaderboard[1])?.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold mb-2">{getDisplayName(leaderboard[1])}</h3>
                  <p className="text-sm opacity-90 mb-2">{leaderboard[1]?.levelTitle || getLevel(getPoints(leaderboard[1])).title}</p>
                  <div className="text-2xl font-bold">{getPoints(leaderboard[1]).toLocaleString()}</div>
                  <p className="text-sm opacity-75">points</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* First Place */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0 }}
              className="order-2 md:order-2 md:scale-110 md:-mt-4"
            >
              <Card className={`bg-gradient-to-br ${getRankColor(1)} text-white relative overflow-hidden`}>
                <CardContent className="p-6 text-center">
                  <div className="absolute top-4 right-4">
                    {getRankIcon(1)}
                  </div>
                  <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-white">
                    <AvatarImage src={leaderboard[0]?.profileImageUrl} />
                    <AvatarFallback>{getDisplayName(leaderboard[0])?.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-2xl font-bold mb-2">{getDisplayName(leaderboard[0])}</h3>
                  <p className="text-sm opacity-90 mb-2">{leaderboard[0]?.levelTitle || getLevel(getPoints(leaderboard[0])).title}</p>
                  <div className="text-3xl font-bold">{getPoints(leaderboard[0]).toLocaleString()}</div>
                  <p className="text-sm opacity-75">points</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Third Place */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="order-3 md:order-3"
            >
              <Card className={`bg-gradient-to-br ${getRankColor(3)} text-white relative overflow-hidden`}>
                <CardContent className="p-6 text-center">
                  <div className="absolute top-4 right-4">
                    {getRankIcon(3)}
                  </div>
                  <Avatar className="h-20 w-20 mx-auto mb-4 border-4 border-white">
                    <AvatarImage src={leaderboard[2]?.profileImageUrl} />
                    <AvatarFallback>{leaderboard[2] ? getDisplayName(leaderboard[2])?.slice(0, 2).toUpperCase() : 'NA'}</AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-bold mb-2">{leaderboard[2] ? getDisplayName(leaderboard[2]) : 'TBD'}</h3>
                  <p className="text-sm opacity-90 mb-2">{leaderboard[2]?.levelTitle || (leaderboard[2] ? getLevel(getPoints(leaderboard[2])).title : 'Pending')}</p>
                  <div className="text-2xl font-bold">{leaderboard[2] ? getPoints(leaderboard[2]).toLocaleString() : '0'}</div>
                  <p className="text-sm opacity-75">points</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Main Content */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="individual">Individual Rankings</TabsTrigger>
            <TabsTrigger value="teams">Team Statistics</TabsTrigger>
          </TabsList>

          <TabsContent value="individual" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Full Leaderboard</CardTitle>
                <CardDescription>Complete rankings for {selectedPeriod} period</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {leaderboard?.map((entry, index) => (
                  <motion.div
                    key={entry.userId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-8 flex justify-center">
                        {getRankIcon(entry.rank || (index + 4))}
                      </div>
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={entry.profileImageUrl} />
                        <AvatarFallback>{getDisplayName(entry)?.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">{getDisplayName(entry)}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{entry.levelTitle || getLevel(getPoints(entry)).title}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6">
                      <div className="text-center">
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                          {getPoints(entry).toLocaleString()}
                        </div>
                        <p className="text-xs text-gray-500">points</p>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-lg font-bold text-gray-900 dark:text-white">
                          {entry.totalContributions || 0}
                        </div>
                        <p className="text-xs text-gray-500">contributions</p>
                      </div>

                      <Badge className={`${getLevelColor(entry.level || getLevel(getPoints(entry)).level)} text-white`}>
                        Level {entry.level || getLevel(getPoints(entry)).level}
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="teams" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {teamStats?.map((team, index) => (
                <motion.div
                  key={team.teamName}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Users className="h-5 w-5 text-blue-500" />
                        <span>{team.teamName}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                            {team.totalMembers}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300">Members</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                            {team.totalPoints.toLocaleString()}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300">Total Points</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Average Level</span>
                          <span className="font-semibold">{team.averageLevel.toFixed(1)}</span>
                        </div>
                        <Progress value={(team.averageLevel / 10) * 100} className="h-2" />
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Top Contributor: <span className="font-semibold">{team.topContributor}</span>
                        </p>
                        <div className="flex items-center space-x-2">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          <span className="text-sm text-green-600 dark:text-green-400">
                            +{team.weeklyGrowth}% this week
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}