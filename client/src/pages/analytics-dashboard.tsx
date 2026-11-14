import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { TrendingUp, TrendingDown, Users, BookOpen, DollarSign, Activity, Eye, Clock, Download, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { isPlatformOwner } from "@/lib/feature-availability";
import { useLocation } from "wouter";

interface AnalyticsData {
  platformStats: {
    totalUsers: number;
    activeUsers: number;
    publishedBooks: number;
    monthlyRevenue: number;
    totalOrganizations: number;
    activeSubscriptions: number;
    foundingAuthors: number;
    foundingReaders: number;
    totalFoundingMembers: number;
  };
  revenueAnalytics: {
    totalRevenue: number;
    monthlyTrends: Array<{
      month: string;
      revenue: number;
      subscriptions: number;
    }>;
    subscriptionBreakdown: Array<{
      tier: string;
      count: number;
      revenue: number;
    }>;
    topPerformingBooks: Array<{
      title: string;
      author: string;
      revenue: number;
      sales: number;
    }>;
  };
  userEngagement: {
    dailyActiveUsers: Array<{
      date: string;
      users: number;
      sessions: number;
    }>;
    engagementMetrics: {
      averageSessionDuration: number;
      pagesPerSession: number;
      bounceRate: number;
      returnUserRate: number;
    };
    featureUsage: Array<{
      feature: string;
      usage: number;
      growth: number;
    }>;
  };
  contentMetrics: {
    publishingTrends: Array<{
      month: string;
      booksPublished: number;
      draftsCreated: number;
    }>;
    genrePopularity: Array<{
      genre: string;
      books: number;
      reads: number;
    }>;
    readingBehavior: {
      averageReadingTime: number;
      completionRate: number;
      mostPopularTimes: Array<{
        hour: number;
        activity: number;
      }>;
    };
  };
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff'];

export default function AnalyticsDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [timeRange, setTimeRange] = useState("30d");
  const [refreshing, setRefreshing] = useState(false);

  // Determine page title based on route
  const getPageTitle = () => {
    if (location.includes('/revenue-analytics') || location.includes('/sales-analytics')) {
      return 'Self-Publishing Analytics';
    }
    return 'Analytics Dashboard';
  };

  const getPageDescription = () => {
    if (location.includes('/revenue-analytics') || location.includes('/sales-analytics')) {
      return 'Sales performance and business insights for self-publishing authors';
    }
    return 'Comprehensive platform insights and performance metrics';
  };

  const { data: analyticsData, isLoading, isError, refetch } = useQuery<AnalyticsData | { status: "no_data"; message: string }>({
    queryKey: ['/api/analytics/comprehensive', timeRange],
    enabled: Boolean(isAuthenticated && isPlatformOwner(user)),
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (!isAuthenticated || !isPlatformOwner(user)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Platform Analytics</CardTitle>
            <CardDescription>
              Platform Analytics Dashboard is only available to platform administrators.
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

  const platformStats = (analyticsData as any)?.platformStats;
  const revenueData = (analyticsData as any)?.revenueAnalytics;
  const engagementData = (analyticsData as any)?.userEngagement;
  const contentData = (analyticsData as any)?.contentMetrics;

  if (isError || !platformStats || !revenueData || !engagementData || !contentData) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <Card>
          <CardHeader>
            <CardTitle>Platform Analytics</CardTitle>
            <CardDescription>{isError ? "Analytics could not be loaded." : "No verified historical analytics data yet."}</CardDescription>
          </CardHeader>
          <CardContent><Button onClick={() => void refetch()}>{isError ? "Try again" : "Refresh"}</Button></CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-literary px-4 sm:px-6 py-4 sm:py-8 pt-20 sm:pt-16">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Enhanced Header with Literary Glassmorphic Styling */}
        <div className="glass-card p-6 sm:p-8 content-reveal">
          <div className="flex flex-col space-y-4 lg:flex-row lg:justify-between lg:items-center lg:space-y-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="glass-widget p-2 rounded-lg">
                  <Activity className="h-6 w-6 text-amber-600" />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-amber">
                  {getPageTitle()}
                </h1>
              </div>
              <p className="font-body text-sm sm:text-base text-text-primary/70 max-w-2xl">
                {getPageDescription()}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="glass-input w-full sm:w-[180px] touch-target">
                  <SelectValue placeholder="Select time range" />
                </SelectTrigger>
                <SelectContent className="glass-card border-amber-200/30">
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                onClick={handleRefresh} 
                disabled={refreshing}
                className="glass-button w-full sm:w-auto touch-target"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="font-body">Refresh Data</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

        {/* Enhanced Key Metrics Overview with Literary Glassmorphic Styling */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="glass-widget p-6 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="glass-widget-icon p-2 rounded-lg bg-blue-50/50">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <Badge variant="secondary" className="glass-badge">
                Platform
              </Badge>
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-lg font-semibold text-primary-amber">Total Users</h3>
              <div className="text-3xl font-bold text-text-primary">
                {platformStats?.totalUsers?.toLocaleString() || 0}
              </div>
              <p className="font-body text-sm text-text-primary/60">
                {platformStats?.activeUsers || 0} active users
              </p>
              <div className="flex items-center gap-2 pt-2">
                <div className="w-2 h-2 rounded-full bg-green-500 shimmer-loading"></div>
                <span className="font-body text-xs text-text-primary/50">
                  {platformStats?.totalFoundingMembers || 0} founding members
                </span>
              </div>
            </div>
          </div>

          <div className="glass-widget p-6 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="glass-widget-icon p-2 rounded-lg bg-emerald-50/50">
                <BookOpen className="h-5 w-5 text-emerald-600" />
              </div>
              <Badge variant="secondary" className="glass-badge">
                Content
              </Badge>
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-lg font-semibold text-primary-amber">Published Books</h3>
              <div className="text-3xl font-bold text-text-primary">
                {platformStats?.publishedBooks?.toLocaleString() || 0}
              </div>
              <p className="font-body text-sm text-text-primary/60">
                Across {platformStats?.totalOrganizations || 0} organizations
              </p>
              <div className="flex items-center gap-2 pt-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shimmer-loading"></div>
                <span className="font-body text-xs text-text-primary/50">
                  Active publications
                </span>
              </div>
            </div>
          </div>

          <div className="glass-widget p-6 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="glass-widget-icon p-2 rounded-lg bg-green-50/50">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <Badge variant="secondary" className="glass-badge">
                Revenue
              </Badge>
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-lg font-semibold text-primary-amber">Monthly Revenue</h3>
              <div className="text-3xl font-bold text-text-primary">
                ${platformStats?.monthlyRevenue?.toLocaleString() || 0}
              </div>
              <p className="font-body text-sm text-text-primary/60">
                {platformStats?.activeSubscriptions || 0} active subscriptions
              </p>
              <div className="flex items-center gap-2 pt-2">
                <div className="w-2 h-2 rounded-full bg-green-500 shimmer-loading"></div>
                <span className="font-body text-xs text-text-primary/50">
                  Subscription growth
                </span>
              </div>
            </div>
          </div>

          <div className="glass-widget p-6 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="glass-widget-icon p-2 rounded-lg bg-purple-50/50">
                <Activity className="h-5 w-5 text-purple-600" />
              </div>
              <Badge variant="secondary" className="glass-badge">
                Engagement
              </Badge>
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-lg font-semibold text-primary-amber">Engagement Rate</h3>
              <div className="text-3xl font-bold text-text-primary">
                {engagementData?.engagementMetrics?.returnUserRate ? 
                  `${(engagementData.engagementMetrics.returnUserRate * 100).toFixed(1)}%` : 
                  '0%'
                }
              </div>
              <p className="font-body text-sm text-text-primary/60">
                Return user rate
              </p>
              <div className="flex items-center gap-2 pt-2">
                <div className="w-2 h-2 rounded-full bg-purple-500 shimmer-loading"></div>
                <span className="font-body text-xs text-text-primary/50">
                  Active sessions
                </span>
              </div>
            </div>
          </div>
      </div>

        {/* Enhanced Tabs with Glassmorphic Styling */}
        <Tabs defaultValue="revenue" className="space-y-6 sm:space-y-8">
          <TabsList className="glass-card grid w-full grid-cols-2 sm:grid-cols-4 h-auto p-1">
            <TabsTrigger value="revenue" className="glass-button font-body text-sm px-4 py-3 touch-target">
              Revenue Analytics
            </TabsTrigger>
            <TabsTrigger value="engagement" className="glass-button font-body text-sm px-4 py-3 touch-target">
              User Engagement
            </TabsTrigger>
            <TabsTrigger value="content" className="glass-button font-body text-sm px-4 py-3 touch-target">
              Content Metrics
            </TabsTrigger>
            <TabsTrigger value="realtime" className="glass-button font-body text-sm px-4 py-3 touch-target">
              Real-time Data
            </TabsTrigger>
          </TabsList>

          <TabsContent value="revenue" className="space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">
              {/* Enhanced Chart Container with Literary Glassmorphic Styling */}
              <div className="glass-chart-container content-reveal glass-system-optimized">
                <div className="glass-widget glass-high-performance p-6 rounded-xl">
                  <div className="glass-widget-header mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="glass-widget-icon p-2 rounded-lg bg-green-50/50">
                        <TrendingUp className="h-5 w-5 text-green-600" />
                      </div>
                      <h3 className="font-display text-xl font-semibold text-primary-amber">Revenue Trends</h3>
                    </div>
                    <p className="font-body text-sm text-text-primary/60">Monthly revenue and subscription growth analysis</p>
                  </div>
                  <div className="glass-chart-bg p-4 rounded-lg border border-amber-200/20 backdrop-blur-sm">
                    <ResponsiveContainer width="100%" height={300} className="chart-touchable">
                      <AreaChart data={revenueData?.monthlyTrends || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 165, 116, 0.2)" />
                        <XAxis 
                          dataKey="month" 
                          stroke="rgba(0, 0, 0, 0.6)"
                          fontSize={12}
                          fontFamily="var(--font-body)"
                        />
                        <YAxis 
                          stroke="rgba(0, 0, 0, 0.6)"
                          fontSize={12}
                          fontFamily="var(--font-body)"
                        />
                        <Tooltip 
                          contentStyle={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid rgba(212, 165, 116, 0.3)',
                            borderRadius: '8px',
                            padding: '12px',
                            fontFamily: 'var(--font-body)',
                            fontSize: '14px',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                          }}
                          formatter={(value: any, name: any) => [
                            name === 'revenue' ? `$${value}` : value,
                            name === 'revenue' ? 'Revenue' : 'Subscriptions'
                          ]} 
                        />
                        <Area 
                          type="monotone" 
                          dataKey="revenue" 
                          stackId="1" 
                          stroke="#D4A574" 
                          fill="#D4A574" 
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Enhanced Pie Chart with Literary Glassmorphic Styling */}
              <div className="glass-chart-container content-reveal">
                <div className="glass-widget p-6 rounded-xl">
                  <div className="glass-widget-header mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="glass-widget-icon p-2 rounded-lg bg-cyan-50/50">
                        <PieChart className="h-5 w-5 text-cyan-600" />
                      </div>
                      <h3 className="font-display text-xl font-semibold text-primary-amber">Subscription Breakdown</h3>
                    </div>
                    <p className="font-body text-sm text-text-primary/60">Revenue distribution by subscription tier</p>
                  </div>
                  <div className="glass-chart-bg p-4 rounded-lg border border-amber-200/20 backdrop-blur-sm">
                    <ResponsiveContainer width="100%" height={300} className="chart-touchable">
                      <PieChart>
                        <Pie
                          data={revenueData?.subscriptionBreakdown || []}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ tier, revenue }) => `${tier}: $${revenue}`}
                          outerRadius={100}
                          fill="#D4A574"
                          dataKey="revenue"
                        >
                          {(revenueData?.subscriptionBreakdown || []).map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid rgba(212, 165, 116, 0.3)',
                            borderRadius: '8px',
                            padding: '12px',
                            fontFamily: 'var(--font-body)',
                            fontSize: '14px',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                          }}
                          formatter={(value: any) => [`$${value}`, 'Revenue']} 
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Enhanced Bar Chart with Literary Glassmorphic Styling */}
              <div className="glass-chart-container content-reveal xl:col-span-3">
                <div className="glass-widget p-6 rounded-xl">
                  <div className="glass-widget-header mb-6">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="glass-widget-icon p-2 rounded-lg bg-amber-50/50">
                        <BarChart className="h-5 w-5 text-amber-600" />
                      </div>
                      <h3 className="font-display text-xl font-semibold text-primary-amber">Top Performing Books</h3>
                    </div>
                    <p className="font-body text-sm text-text-primary/60">Highest revenue generating content across platform</p>
                  </div>
                  <div className="glass-chart-bg p-4 rounded-lg border border-amber-200/20 backdrop-blur-sm">
                    <ResponsiveContainer width="100%" height={300} className="chart-touchable">
                      <BarChart data={revenueData?.topPerformingBooks || []}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 165, 116, 0.2)" />
                        <XAxis 
                          dataKey="title" 
                          stroke="rgba(0, 0, 0, 0.6)"
                          fontSize={12}
                          fontFamily="var(--font-body)"
                        />
                        <YAxis 
                          stroke="rgba(0, 0, 0, 0.6)"
                          fontSize={12}
                          fontFamily="var(--font-body)"
                        />
                        <Tooltip 
                          contentStyle={{
                            background: 'rgba(255, 255, 255, 0.95)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid rgba(212, 165, 116, 0.3)',
                            borderRadius: '8px',
                            padding: '12px',
                            fontFamily: 'var(--font-body)',
                            fontSize: '14px',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                          }}
                          formatter={(value) => [`$${value}`, 'Revenue']} 
                        />
                        <Bar dataKey="revenue" fill="#D4A574" fillOpacity={0.8} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

        <TabsContent value="engagement" className="space-y-3 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Daily Active Users</CardTitle>
                <CardDescription>User activity and session trends</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
                  <LineChart data={engagementData?.dailyActiveUsers || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="users" 
                      stroke="#8884d8" 
                      strokeWidth={2}
                      name="Users"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="sessions" 
                      stroke="#82ca9d" 
                      strokeWidth={2}
                      name="Sessions"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Engagement Metrics</CardTitle>
                <CardDescription>Key user behavior indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="font-medium">Average Session Duration</span>
                  <Badge variant="secondary">
                    <Clock className="h-3 w-3 mr-1" />
                    {Math.round((engagementData?.engagementMetrics?.averageSessionDuration || 0) / 60)}m
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="font-medium">Pages per Session</span>
                  <Badge variant="secondary">
                    <Eye className="h-3 w-3 mr-1" />
                    {engagementData?.engagementMetrics?.pagesPerSession?.toFixed(1) || '0.0'}
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <span className="font-medium">Bounce Rate</span>
                  <Badge variant={
                    (engagementData?.engagementMetrics?.bounceRate || 0) < 0.4 ? "default" : "destructive"
                  }>
                    {((engagementData?.engagementMetrics?.bounceRate || 0) * 100).toFixed(1)}%
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Feature Usage Analytics</CardTitle>
              <CardDescription>Most popular platform features and growth trends</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
                <BarChart data={engagementData?.featureUsage || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="feature" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => {
                    const numValue = Number(value);
                    return [
                      name === 'usage' ? value : `${numValue > 0 ? '+' : ''}${value}%`,
                      name === 'usage' ? 'Usage Count' : 'Growth Rate'
                    ];
                  }} />
                  <Bar dataKey="usage" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-3 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Publishing Trends</CardTitle>
                <CardDescription>Book publishing and draft creation patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
                  <AreaChart data={contentData?.publishingTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="booksPublished" 
                      stackId="1" 
                      stroke="#8884d8" 
                      fill="#8884d8"
                      name="Published Books"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="draftsCreated" 
                      stackId="1" 
                      stroke="#82ca9d" 
                      fill="#82ca9d"
                      name="Drafts Created"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Genre Popularity</CardTitle>
                <CardDescription>Most popular book genres by creation and reading</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250} className="sm:h-[300px]">
                  <BarChart data={contentData?.genrePopularity || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="genre" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="books" fill="#8884d8" name="Books Created" />
                    <Bar dataKey="reads" fill="#82ca9d" name="Total Reads" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Reading Behavior Analysis</CardTitle>
              <CardDescription>User reading patterns and engagement insights</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">Average Reading Time</span>
                    <Badge variant="secondary">
                      <Clock className="h-3 w-3 mr-1" />
                      {Math.round((contentData?.readingBehavior?.averageReadingTime || 0) / 60)}m
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">Completion Rate</span>
                    <Badge variant="default">
                      {((contentData?.readingBehavior?.completionRate || 0) * 100).toFixed(1)}%
                    </Badge>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-3">Peak Reading Hours</h4>
                  <ResponsiveContainer width="100%" height={180} className="sm:h-[200px]">
                    <BarChart data={contentData?.readingBehavior?.mostPopularTimes || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip formatter={(value) => [value, 'Activity Level']} />
                      <Bar dataKey="activity" fill="#ffc658" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="realtime" className="space-y-3 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Live Activity</CardTitle>
                <CardDescription>Recent platform actions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <div className="text-sm">
                      <span className="font-medium">New book published</span>
                      <p className="text-muted-foreground text-xs">2 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <div className="text-sm">
                      <span className="font-medium">User registered</span>
                      <p className="text-muted-foreground text-xs">5 minutes ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    <div className="text-sm">
                      <span className="font-medium">Chapter completed</span>
                      <p className="text-muted-foreground text-xs">8 minutes ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Platform performance metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">API Response Time</span>
                  <Badge variant="default">142ms</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Database Performance</span>
                  <Badge variant="default">98.5%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Server Uptime</span>
                  <Badge variant="default">99.9%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Error Rate</span>
                  <Badge variant="secondary">0.1%</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Administrative tools</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Export Analytics Report
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  User Management
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Content Moderation
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}