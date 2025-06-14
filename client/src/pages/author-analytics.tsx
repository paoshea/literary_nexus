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
  Users,
  TrendingUp,
  DollarSign,
  Eye,
  Heart,
  MessageCircle,
  Star,
  Target,
  Award,
  Calendar,
  Clock,
  PenTool,
  RefreshCw
} from "lucide-react";

interface AuthorAnalytics {
  overview: {
    totalBooks: number;
    totalReaders: number;
    totalRevenue: number;
    averageRating: number;
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    writingStreak: number;
  };
  writing: {
    wordsWritten: number;
    chaptersCompleted: number;
    booksPublished: number;
    averageWritingTime: number;
    writingGoalProgress: number;
    currentStreak: number;
  };
  engagement: {
    monthlyReaders: Array<{ month: string; readers: number; views: number }>;
    bookPerformance: Array<{ title: string; views: number; likes: number; rating: number }>;
    readerDemographics: Array<{ category: string; value: number; color: string }>;
  };
  revenue: {
    monthlyRevenue: Array<{ month: string; amount: number; books: number }>;
    topEarningBooks: Array<{ title: string; revenue: number; sales: number }>;
    revenueByGenre: Array<{ genre: string; revenue: number; color: string }>;
  };
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff'];

export default function AuthorAnalytics() {
  const { user, isAuthenticated } = useAuth();
  const [timeRange, setTimeRange] = useState("30d");
  const [refreshing, setRefreshing] = useState(false);

  const { data: analytics, isLoading, refetch } = useQuery<AuthorAnalytics>({
    queryKey: ['/api/author-analytics', timeRange],
    enabled: Boolean(isAuthenticated && user?.isAuthor),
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
              Please sign in to view your author analytics.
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
    totalBooks: 0,
    totalReaders: 0,
    totalRevenue: 0,
    averageRating: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
    writingStreak: 0
  };

  const writingStats = analytics?.writing || {
    wordsWritten: 0,
    chaptersCompleted: 0,
    booksPublished: 0,
    averageWritingTime: 0,
    writingGoalProgress: 0,
    currentStreak: 0
  };

  return (
    <div className="container mx-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-3">
            <PenTool className="w-8 h-8 text-blue-600" />
            Author Analytics
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">Track your writing progress and reader engagement</p>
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
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Books</p>
                <p className="text-xl sm:text-2xl font-bold">{stats.totalBooks}</p>
              </div>
              <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Readers</p>
                <p className="text-xl sm:text-2xl font-bold">{stats.totalReaders}</p>
              </div>
              <Users className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Revenue</p>
                <p className="text-xl sm:text-2xl font-bold">${stats.totalRevenue}</p>
              </div>
              <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600" />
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
              <Award className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="writing" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto">
          <TabsTrigger value="writing" className="text-xs sm:text-sm py-2 px-2 sm:px-4">Writing</TabsTrigger>
          <TabsTrigger value="engagement" className="text-xs sm:text-sm py-2 px-2 sm:px-4">Engagement</TabsTrigger>
          <TabsTrigger value="revenue" className="text-xs sm:text-sm py-2 px-2 sm:px-4">Revenue</TabsTrigger>
          <TabsTrigger value="goals" className="text-xs sm:text-sm py-2 px-2 sm:px-4">Goals</TabsTrigger>
        </TabsList>

        {/* Writing Progress Tab */}
        <TabsContent value="writing" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <PenTool className="h-4 w-4" />
                  Words Written
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{writingStats.wordsWritten.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">This {timeRange === '7d' ? 'week' : 'month'}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Chapters Completed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{writingStats.chaptersCompleted}</p>
                <p className="text-sm text-muted-foreground">Across all books</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Writing Streak
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{writingStats.currentStreak}</p>
                <p className="text-sm text-muted-foreground">Days in a row</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Writing Goal Progress</CardTitle>
              <CardDescription>Your progress toward monthly writing goals</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Monthly Goal</span>
                    <span>{writingStats.writingGoalProgress}%</span>
                  </div>
                  <Progress value={writingStats.writingGoalProgress} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Engagement Tab */}
        <TabsContent value="engagement" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Views</p>
                    <p className="text-2xl font-bold">{stats.totalViews.toLocaleString()}</p>
                  </div>
                  <Eye className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Likes</p>
                    <p className="text-2xl font-bold">{stats.totalLikes.toLocaleString()}</p>
                  </div>
                  <Heart className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Comments</p>
                    <p className="text-2xl font-bold">{stats.totalComments.toLocaleString()}</p>
                  </div>
                  <MessageCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {analytics?.engagement?.monthlyReaders && (
            <Card>
              <CardHeader>
                <CardTitle>Reader Engagement Trends</CardTitle>
                <CardDescription>Monthly reader activity and engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] sm:h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.engagement.monthlyReaders}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="readers" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        name="Readers"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="views" 
                        stroke="#82ca9d" 
                        strokeWidth={2}
                        name="Views"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Revenue Tab */}
        <TabsContent value="revenue" className="space-y-4">
          {analytics?.revenue?.monthlyRevenue && (
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
                <CardDescription>Monthly revenue from book sales</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] sm:h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics.revenue.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                      <Area 
                        type="monotone" 
                        dataKey="amount" 
                        stroke="#8884d8" 
                        fill="#8884d8" 
                        fillOpacity={0.3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {analytics?.revenue?.topEarningBooks && (
            <Card>
              <CardHeader>
                <CardTitle>Top Earning Books</CardTitle>
                <CardDescription>Your most successful publications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.revenue.topEarningBooks.map((book, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div>
                        <p className="font-medium">{book.title}</p>
                        <p className="text-sm text-muted-foreground">{book.sales} sales</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">${book.revenue}</p>
                        <Badge variant="secondary">#{index + 1}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Writing Goals</CardTitle>
                <CardDescription>Track your writing objectives</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Daily Word Count Goal</span>
                    <span>75%</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Monthly Chapter Goal</span>
                    <span>60%</span>
                  </div>
                  <Progress value={60} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Annual Book Goal</span>
                    <span>40%</span>
                  </div>
                  <Progress value={40} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Achievement Stats</CardTitle>
                <CardDescription>Your writing accomplishments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Current Writing Streak</span>
                  <Badge variant="default">{writingStats.currentStreak} days</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>Books Published</span>
                  <Badge variant="secondary">{writingStats.booksPublished}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>Average Writing Time</span>
                  <Badge variant="outline">{writingStats.averageWritingTime}h/day</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}