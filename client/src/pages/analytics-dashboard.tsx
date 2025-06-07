import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Users,
  BookOpen,
  DollarSign,
  Star,
  Eye,
  Download,
  MessageSquare,
  Calendar,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Target,
  Award,
  Clock
} from "lucide-react";

export default function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState("30d");
  const [viewType, setViewType] = useState("overview");

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/analytics/dashboard', timeRange, viewType],
  });

  const { data: platformMetrics } = useQuery({
    queryKey: ['/api/analytics/platform-metrics', timeRange],
  });

  const { data: userEngagement } = useQuery({
    queryKey: ['/api/analytics/user-engagement', timeRange],
  });

  const { data: revenueAnalytics } = useQuery({
    queryKey: ['/api/analytics/revenue', timeRange],
  });

  const { data: contentMetrics } = useQuery({
    queryKey: ['/api/analytics/content-metrics', timeRange],
  });

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const mockAnalytics = {
    overview: {
      totalUsers: 15847,
      activeUsers: 8923,
      totalBooks: 3456,
      totalRevenue: 284756.89,
      growthRates: {
        users: 12.5,
        books: 8.3,
        revenue: 15.7,
        engagement: 9.2
      }
    },
    userMetrics: {
      newRegistrations: [
        { date: '2025-01-01', count: 45 },
        { date: '2025-01-02', count: 67 },
        { date: '2025-01-03', count: 52 },
        { date: '2025-01-04', count: 78 },
        { date: '2025-01-05', count: 89 },
        { date: '2025-01-06', count: 93 },
        { date: '2025-01-07', count: 76 }
      ],
      userTypes: [
        { name: 'Readers', value: 65, count: 10301 },
        { name: 'Authors', value: 28, count: 4437 },
        { name: 'Publishers', value: 7, count: 1109 }
      ],
      engagement: {
        dailyActiveUsers: 8923,
        averageSessionTime: '24m 37s',
        pagesPerSession: 5.8,
        bounceRate: 23.4
      }
    },
    contentMetrics: {
      booksPublished: [
        { month: 'Jan', count: 245, revenue: 18940.50 },
        { month: 'Feb', count: 289, revenue: 22156.75 },
        { month: 'Mar', count: 267, revenue: 20834.25 },
        { month: 'Apr', count: 312, revenue: 25678.90 },
        { month: 'May', count: 334, revenue: 28945.60 },
        { month: 'Jun', count: 356, revenue: 31245.80 }
      ],
      topGenres: [
        { genre: 'Fiction', books: 567, revenue: 45230.50, engagement: 8.7 },
        { genre: 'Mystery', books: 423, revenue: 38945.25, engagement: 9.2 },
        { genre: 'Romance', books: 389, revenue: 32156.75, engagement: 8.9 },
        { genre: 'Sci-Fi', books: 245, revenue: 28934.60, engagement: 9.5 },
        { genre: 'Fantasy', books: 234, revenue: 25678.40, engagement: 9.1 }
      ],
      averageRating: 4.3,
      totalReviews: 12456,
      readingStats: {
        totalReads: 89234,
        completionRate: 67.8,
        averageReadingTime: '2h 45m'
      }
    },
    revenueMetrics: {
      monthlyRevenue: [
        { month: 'Jan', subscriptions: 45230, sales: 23456, total: 68686 },
        { month: 'Feb', subscriptions: 48945, sales: 26789, total: 75734 },
        { month: 'Mar', subscriptions: 52156, sales: 29456, total: 81612 },
        { month: 'Apr', subscriptions: 56789, sales: 32145, total: 88934 },
        { month: 'May', subscriptions: 59234, sales: 35678, total: 94912 },
        { month: 'Jun', subscriptions: 62456, sales: 38945, total: 101401 }
      ],
      revenueBreakdown: [
        { source: 'Subscriptions', amount: 284756, percentage: 68 },
        { source: 'Book Sales', amount: 134567, percentage: 32 }
      ],
      topEarningAuthors: [
        { name: 'Sarah Chen', earnings: 12456.78, books: 5, avgRating: 4.8 },
        { name: 'James Morrison', earnings: 9876.54, books: 3, avgRating: 4.6 },
        { name: 'Emma Rodriguez', earnings: 8765.43, books: 4, avgRating: 4.7 }
      ]
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Comprehensive platform insights and performance metrics</p>
          </div>
          
          <div className="flex items-center gap-4">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 3 months</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockAnalytics.overview.totalUsers.toLocaleString()}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
                +{mockAnalytics.overview.growthRates.users}% from last month
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Books</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockAnalytics.overview.totalBooks.toLocaleString()}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
                +{mockAnalytics.overview.growthRates.books}% from last month
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${mockAnalytics.overview.totalRevenue.toLocaleString()}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
                +{mockAnalytics.overview.growthRates.revenue}% from last month
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{mockAnalytics.overview.activeUsers.toLocaleString()}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                <TrendingUp className="w-3 h-3 mr-1 text-green-600" />
                +{mockAnalytics.overview.growthRates.engagement}% from last month
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Analytics Tabs */}
        <Tabs defaultValue="users" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="users">Users & Engagement</TabsTrigger>
            <TabsTrigger value="content">Content Performance</TabsTrigger>
            <TabsTrigger value="revenue">Revenue Analytics</TabsTrigger>
            <TabsTrigger value="ai">AI Usage</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* User Registration Trend */}
              <Card>
                <CardHeader>
                  <CardTitle>New User Registrations</CardTitle>
                  <CardDescription>Daily new user sign-ups over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={mockAnalytics.userMetrics.newRegistrations}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="count" stroke="#0088FE" fill="#0088FE" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* User Type Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>User Type Distribution</CardTitle>
                  <CardDescription>Breakdown of user roles on the platform</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={mockAnalytics.userMetrics.userTypes}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {mockAnalytics.userMetrics.userTypes.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Engagement Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>User Engagement Metrics</CardTitle>
                <CardDescription>Key engagement indicators and user behavior</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{mockAnalytics.userMetrics.engagement.dailyActiveUsers.toLocaleString()}</div>
                    <div className="text-sm text-gray-600">Daily Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{mockAnalytics.userMetrics.engagement.averageSessionTime}</div>
                    <div className="text-sm text-gray-600">Avg. Session Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{mockAnalytics.userMetrics.engagement.pagesPerSession}</div>
                    <div className="text-sm text-gray-600">Pages per Session</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{mockAnalytics.userMetrics.engagement.bounceRate}%</div>
                    <div className="text-sm text-gray-600">Bounce Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Books Published Trend */}
              <Card>
                <CardHeader>
                  <CardTitle>Books Published & Revenue</CardTitle>
                  <CardDescription>Monthly book publications and revenue generation</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={mockAnalytics.contentMetrics.booksPublished}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Bar yAxisId="left" dataKey="count" fill="#0088FE" name="Books Published" />
                      <Bar yAxisId="right" dataKey="revenue" fill="#00C49F" name="Revenue ($)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Top Genres Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Genre Performance</CardTitle>
                  <CardDescription>Top performing genres by books and revenue</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockAnalytics.contentMetrics.topGenres.map((genre, index) => (
                      <div key={genre.genre} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                          <span className="font-medium">{genre.genre}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">${genre.revenue.toLocaleString()}</div>
                          <div className="text-sm text-gray-600">{genre.books} books</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Reading Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Reading Statistics</CardTitle>
                <CardDescription>Platform-wide reading behavior and engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{mockAnalytics.contentMetrics.readingStats.totalReads.toLocaleString()}</div>
                    <div className="text-sm text-gray-600">Total Reads</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{mockAnalytics.contentMetrics.readingStats.completionRate}%</div>
                    <div className="text-sm text-gray-600">Completion Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{mockAnalytics.contentMetrics.readingStats.averageReadingTime}</div>
                    <div className="text-sm text-gray-600">Avg. Reading Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{mockAnalytics.contentMetrics.averageRating}</div>
                    <div className="text-sm text-gray-600">Average Rating</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Revenue Trend */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Trends</CardTitle>
                  <CardDescription>Monthly revenue breakdown by source</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={mockAnalytics.revenueMetrics.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="subscriptions" stackId="1" stroke="#0088FE" fill="#0088FE" />
                      <Area type="monotone" dataKey="sales" stackId="1" stroke="#00C49F" fill="#00C49F" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Revenue Source Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Sources</CardTitle>
                  <CardDescription>Revenue breakdown by source type</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={mockAnalytics.revenueMetrics.revenueBreakdown}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ source, percentage }) => `${source}: ${percentage}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="amount"
                      >
                        {mockAnalytics.revenueMetrics.revenueBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Top Earning Authors */}
            <Card>
              <CardHeader>
                <CardTitle>Top Earning Authors</CardTitle>
                <CardDescription>Authors generating the highest revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockAnalytics.revenueMetrics.topEarningAuthors.map((author, index) => (
                    <div key={author.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary">#{index + 1}</Badge>
                        <div>
                          <div className="font-medium">{author.name}</div>
                          <div className="text-sm text-gray-600">{author.books} books • {author.avgRating} ⭐</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">${author.earnings.toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* AI Usage Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle>AI Feature Usage</CardTitle>
                  <CardDescription>Usage statistics for AI-powered features</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Writing Assistance</span>
                      <div className="flex items-center gap-2">
                        <Progress value={78} className="w-20" />
                        <span className="text-sm">78%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Content Generation</span>
                      <div className="flex items-center gap-2">
                        <Progress value={65} className="w-20" />
                        <span className="text-sm">65%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Document Analysis</span>
                      <div className="flex items-center gap-2">
                        <Progress value={45} className="w-20" />
                        <span className="text-sm">45%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Book Generation</span>
                      <div className="flex items-center gap-2">
                        <Progress value={32} className="w-20" />
                        <span className="text-sm">32%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Cost Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>AI Cost Analysis</CardTitle>
                  <CardDescription>Monthly AI service costs and usage</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">$2,456.78</div>
                      <div className="text-sm text-gray-600">Total Monthly AI Costs</div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span>OpenAI API</span>
                        <span className="font-medium">$1,234.56</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Anthropic API</span>
                        <span className="font-medium">$987.65</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Other Services</span>
                        <span className="font-medium">$234.57</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* AI Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>AI Performance Metrics</CardTitle>
                <CardDescription>Quality and efficiency metrics for AI features</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">94.2%</div>
                    <div className="text-sm text-gray-600">User Satisfaction</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">1.8s</div>
                    <div className="text-sm text-gray-600">Avg. Response Time</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">89.7%</div>
                    <div className="text-sm text-gray-600">Accuracy Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">12,456</div>
                    <div className="text-sm text-gray-600">Daily Requests</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}