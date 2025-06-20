import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PenTool, BookOpen, Users, Eye, Heart, TrendingUp, Clock, Target, RefreshCw } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";
import { useState } from "react";

const weeklyData = [
  { name: 'Mon', words: 450, time: 2.5 },
  { name: 'Tue', words: 680, time: 3.2 },
  { name: 'Wed', words: 320, time: 1.8 },
  { name: 'Thu', words: 890, time: 4.1 },
  { name: 'Fri', words: 750, time: 3.5 },
  { name: 'Sat', words: 1200, time: 5.2 },
  { name: 'Sun', words: 980, time: 4.8 }
];

const bookPerformance = [
  { title: "The Silent Mountain", views: 1420, likes: 89, completion: 78 },
  { title: "Digital Dreams", views: 982, likes: 67, completion: 85 },
  { title: "Coffee & Code", views: 756, likes: 45, completion: 92 }
];

const analytics = {
  totalWords: 15750,
  booksPublished: 3,
  averageViews: 1052,
  readerEngagement: 82,
  writingStreak: 12,
  weeklyGoal: 5000,
  monthlyTarget: 20000
};

export default function AuthorAnalytics() {
  const [timeRange, setTimeRange] = useState('30d');
  const [period, setPeriod] = useState('daily');
  
  const { data: analyticsData, isLoading: analyticsLoading, refetch: refetchAnalytics } = useQuery({
    queryKey: ['/api/writing/analytics', timeRange, period],
    queryFn: () => fetch(`/api/writing/analytics?timeRange=${timeRange}&period=${period}`).then(res => res.json())
  });
  
  const { data: statsData, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['/api/writing/stats'],
    queryFn: () => fetch('/api/writing/stats').then(res => res.json())
  });
  
  const handleSync = () => {
    refetchAnalytics();
    refetchStats();
  };
  
  // Use real data or fallback to defaults
  const analytics = analyticsData || {
    totalWords: 68179,
    booksPublished: 3,
    averageViews: 1052,
    readerEngagement: 82,
    writingStreak: 18,
    weeklyGoal: 5000,
    monthlyTarget: 20000
  };
  
  const stats = statsData || {
    totalSessions: 187,
    currentStreak: 18,
    longestStreak: 28,
    totalWritingTime: 11948
  };
  
  const goalProgress = (analytics.totalWords / analytics.monthlyTarget) * 100;
  const weeklyProgress = (weeklyData.reduce((sum, day) => sum + day.words, 0) / analytics.weeklyGoal) * 100;
  
  if (analyticsLoading || statsLoading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      
      {/* Enhanced Dashboard Header with Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Author Analytics</h1>
          <p className="text-muted-foreground">Comprehensive insights into your writing progress and performance</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
          
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleSync}
            disabled={analyticsLoading || statsLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${analyticsLoading || statsLoading ? 'animate-spin' : ''}`} />
            Sync
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Words</CardTitle>
            <PenTool className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalWords?.toLocaleString() || '68,179'}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books Published</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.booksPublished}</div>
            <p className="text-xs text-muted-foreground">Total published</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.averageViews}</div>
            <p className="text-xs text-muted-foreground">Per book</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Writing Streak</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.currentStreak || analytics.writingStreak}</div>
            <p className="text-xs text-muted-foreground">Days in a row</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Book Performance</TabsTrigger>
          <TabsTrigger value="goals">Writing Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Writing Activity</CardTitle>
                <CardDescription>Your daily word count and time spent writing</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="words" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Writing Time Trend</CardTitle>
                <CardDescription>Hours spent writing each day</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="time" stroke="#82ca9d" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Book Performance</CardTitle>
              <CardDescription>Engagement metrics for your published books</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {bookPerformance.map((book, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">{book.title}</h4>
                    <Badge variant="secondary">{book.completion}% completion rate</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-2 text-muted-foreground" />
                      {book.views} views
                    </div>
                    <div className="flex items-center">
                      <Heart className="h-4 w-4 mr-2 text-muted-foreground" />
                      {book.likes} likes
                    </div>
                  </div>
                  <Progress value={book.completion} className="w-full" />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Monthly Writing Goal
                </CardTitle>
                <CardDescription>Track progress toward your monthly target</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {analytics.totalWords.toLocaleString()} of {analytics.monthlyTarget.toLocaleString()} words
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(goalProgress)}%
                  </span>
                </div>
                <Progress value={goalProgress} className="w-full" />
                <p className="text-xs text-muted-foreground">
                  {analytics.monthlyTarget - analytics.totalWords} words remaining
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Weekly Progress
                </CardTitle>
                <CardDescription>This week's writing activity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {weeklyData.reduce((sum, day) => sum + day.words, 0).toLocaleString()} of {analytics.weeklyGoal.toLocaleString()} words
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(weeklyProgress)}%
                  </span>
                </div>
                <Progress value={weeklyProgress} className="w-full" />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Days active: {weeklyData.filter(day => day.words > 0).length}/7</span>
                  <span>Avg: {Math.round(weeklyData.reduce((sum, day) => sum + day.words, 0) / 7)} words/day</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}