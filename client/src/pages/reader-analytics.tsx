import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import {
  BookOpen,
  Clock,
  Target,
  TrendingUp,
  Calendar,
  Star,
  Heart,
  Bookmark,
  Award,
  Timer,
  BarChart3,
  RefreshCw,
  Eye,
  Users
} from "lucide-react";

interface ReaderAnalytics {
  overview: {
    booksRead: number;
    totalReadingTime: number;
    averageRating: number;
    currentStreak: number;
    pagesRead: number;
    favoriteGenres: Array<{ genre: string; count: number }>;
    readingSpeed: number;
    bookmarksCount: number;
  };
  progress: {
    monthlyGoals: {
      target: number;
      completed: number;
      progress: number;
    };
    readingStreak: number;
    weeklyProgress: Array<{ week: string; books: number; hours: number }>;
  };
  preferences: {
    genreDistribution: Array<{ genre: string; percentage: number; color: string }>;
    authorPreferences: Array<{ author: string; books: number; rating: number }>;
    readingTimes: Array<{ time: string; minutes: number }>;
  };
  social: {
    reviewsWritten: number;
    likesReceived: number;
    bookClubsJoined: number;
    discussionsParticipated: number;
    followersCount: number;
    followingCount: number;
  };
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff'];

export default function ReaderAnalytics() {
  const { user, isAuthenticated } = useAuth();
  const [timeRange, setTimeRange] = useState("30d");
  const [refreshing, setRefreshing] = useState(false);

  const { data: analytics, isLoading, refetch } = useQuery<ReaderAnalytics>({
    queryKey: ['/api/reader-analytics', timeRange],
    enabled: Boolean(isAuthenticated),
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to view your reading analytics.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  const stats = analytics?.overview || {
    booksRead: 0,
    totalReadingTime: 0,
    averageRating: 0,
    currentStreak: 0,
    pagesRead: 0,
    favoriteGenres: [],
    readingSpeed: 0,
    bookmarksCount: 0
  };

  const progress = analytics?.progress || {
    monthlyGoals: { target: 0, completed: 0, progress: 0 },
    readingStreak: 0,
    weeklyProgress: []
  };

  const social = analytics?.social || {
    reviewsWritten: 0,
    likesReceived: 0,
    bookClubsJoined: 0,
    discussionsParticipated: 0,
    followersCount: 0,
    followingCount: 0
  };

  return (
    <div className="container mx-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-purple-600" />
            Reader Analytics
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">Track your reading journey and discover insights</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            onClick={handleRefresh} 
            disabled={refreshing}
            variant="outline"
            size="sm"
            className="w-full sm:w-auto"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Books Read</p>
                <p className="text-xl sm:text-2xl font-bold">{stats.booksRead}</p>
              </div>
              <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Reading Time</p>
                <p className="text-xl sm:text-2xl font-bold">{Math.round(stats.totalReadingTime / 60)}h</p>
              </div>
              <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Reading Streak</p>
                <p className="text-xl sm:text-2xl font-bold">{stats.currentStreak}</p>
              </div>
              <Target className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Avg Rating</p>
                <p className="text-xl sm:text-2xl font-bold flex items-center gap-1">
                  {stats.averageRating.toFixed(1)}
                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                </p>
              </div>
              <Award className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="progress" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="social">Social</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        {/* Progress Tab */}
        <TabsContent value="progress" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Pages Read
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.pagesRead.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">This {timeRange === '7d' ? 'week' : 'month'}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Timer className="h-4 w-4" />
                  Reading Speed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.readingSpeed}</p>
                <p className="text-sm text-muted-foreground">Words per minute</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Bookmark className="h-4 w-4" />
                  Bookmarks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.bookmarksCount}</p>
                <p className="text-sm text-muted-foreground">Saved passages</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Reading Goal</CardTitle>
              <CardDescription>Your progress toward monthly reading goals</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Monthly Goal ({progress.monthlyGoals.target} books)</span>
                    <span>{progress.monthlyGoals.progress}%</span>
                  </div>
                  <Progress value={progress.monthlyGoals.progress} className="h-2" />
                  <p className="text-sm text-muted-foreground">
                    {progress.monthlyGoals.completed} of {progress.monthlyGoals.target} books completed
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {progress.weeklyProgress && progress.weeklyProgress.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Weekly Reading Activity</CardTitle>
                <CardDescription>Your reading consistency over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={progress.weeklyProgress}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="week" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="books" 
                        stroke="#8884d8" 
                        fill="#8884d8" 
                        fillOpacity={0.3}
                        name="Books Read"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="hours" 
                        stroke="#82ca9d" 
                        fill="#82ca9d" 
                        fillOpacity={0.3}
                        name="Hours Read"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics?.preferences?.genreDistribution && (
              <Card>
                <CardHeader>
                  <CardTitle>Favorite Genres</CardTitle>
                  <CardDescription>Your reading preferences by genre</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.preferences.genreDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ genre, percentage }) => `${genre} ${percentage}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="percentage"
                        >
                          {analytics.preferences.genreDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {analytics?.preferences?.authorPreferences && (
              <Card>
                <CardHeader>
                  <CardTitle>Favorite Authors</CardTitle>
                  <CardDescription>Authors you read most often</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.preferences.authorPreferences.slice(0, 5).map((author, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                        <div>
                          <p className="font-medium">{author.author}</p>
                          <p className="text-sm text-muted-foreground">{author.books} books</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="font-bold">{author.rating.toFixed(1)}</span>
                          </div>
                          <Badge variant="secondary">#{index + 1}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {analytics?.preferences?.readingTimes && (
            <Card>
              <CardHeader>
                <CardTitle>Reading Patterns</CardTitle>
                <CardDescription>When you prefer to read throughout the day</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.preferences.readingTimes}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`${value} min`, 'Reading Time']} />
                      <Bar dataKey="minutes" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Social Tab */}
        <TabsContent value="social" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Reviews Written</p>
                    <p className="text-2xl font-bold">{social.reviewsWritten}</p>
                  </div>
                  <Star className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Likes Received</p>
                    <p className="text-2xl font-bold">{social.likesReceived}</p>
                  </div>
                  <Heart className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Book Clubs</p>
                    <p className="text-2xl font-bold">{social.bookClubsJoined}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Discussions</p>
                    <p className="text-2xl font-bold">{social.discussionsParticipated}</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Followers</p>
                    <p className="text-2xl font-bold">{social.followersCount}</p>
                  </div>
                  <Eye className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Following</p>
                    <p className="text-2xl font-bold">{social.followingCount}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-indigo-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Reading Goals</CardTitle>
                <CardDescription>Track your reading objectives</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Monthly Books Goal</span>
                    <span>{progress.monthlyGoals.progress}%</span>
                  </div>
                  <Progress value={progress.monthlyGoals.progress} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Reading Time Goal</span>
                    <span>85%</span>
                  </div>
                  <Progress value={85} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Genre Diversity Goal</span>
                    <span>70%</span>
                  </div>
                  <Progress value={70} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Achievement Stats</CardTitle>
                <CardDescription>Your reading accomplishments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Current Reading Streak</span>
                  <Badge variant="default">{stats.currentStreak} days</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>Books Completed</span>
                  <Badge variant="secondary">{stats.booksRead}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>Average Rating Given</span>
                  <Badge variant="outline">{stats.averageRating.toFixed(1)} ★</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>Reading Speed</span>
                  <Badge variant="outline">{stats.readingSpeed} WPM</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}