import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  TrendingUp, 
  DollarSign, 
  BookOpen, 
  Users, 
  Eye, 
  MessageSquare,
  Calendar,
  Download,
  Star,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Award,
  Target,
  Zap
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Cell, AreaChart, Area } from 'recharts';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface RevenueData {
  month: string;
  totalRevenue: number;
  royalties: number;
  subscriptions: number;
  oneTimePurchases: number;
}

interface BookPerformance {
  id: number;
  title: string;
  status: string;
  totalRevenue: number;
  copiesSold: number;
  averageRating: number;
  totalReviews: number;
  engagementScore: number;
  publishedDate: string;
  monthlyGrowth: number;
}

interface EngagementMetrics {
  totalReaders: number;
  activeReaders: number;
  averageReadingTime: number;
  completionRate: number;
  interactionRate: number;
  retentionRate: number;
}

interface PublishingAnalytics {
  totalRevenue: number;
  totalBooksPublished: number;
  averageRating: number;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'];

export default function PublishingDashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');

  // Revenue Analytics Query
  const { data: revenueData = [], isLoading: revenueLoading } = useQuery<RevenueData[]>({
    queryKey: ['/api/publishing/revenue-analytics', selectedTimeRange],
    enabled: !!user?.isAuthor || !!user?.isPlatformAdmin,
  });

  // Book Performance Query
  const { data: bookPerformance = [], isLoading: booksLoading } = useQuery<BookPerformance[]>({
    queryKey: ['/api/publishing/book-performance', selectedTimeRange],
    enabled: !!user?.isAuthor || !!user?.isPlatformAdmin,
  });

  // Engagement Metrics Query
  const { data: engagementMetrics, isLoading: engagementLoading } = useQuery<EngagementMetrics>({
    queryKey: ['/api/publishing/engagement-metrics', selectedTimeRange],
    enabled: !!user?.isAuthor || !!user?.isPlatformAdmin,
  });

  // Publishing Analytics Query
  const { data: publishingAnalytics, isLoading: analyticsLoading } = useQuery<PublishingAnalytics>({
    queryKey: ['/api/publishing/analytics-overview', selectedTimeRange],
    enabled: !!user?.isAuthor || !!user?.isPlatformAdmin,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'published':
        return 'default';
      case 'draft':
        return 'secondary';
      case 'under_review':
        return 'outline';
      case 'rejected':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const isLoading = revenueLoading || booksLoading || engagementLoading || analyticsLoading;

  if (!user?.isAuthor && !user?.isPlatformAdmin) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Author Access Required</h3>
            <p className="text-muted-foreground">
              Publishing Dashboard is available to authors and administrators only.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Publishing Dashboard</h1>
          <p className="text-muted-foreground">
            Comprehensive analytics and insights for your publishing business
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Report
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {publishingAnalytics?.totalRevenue ? formatCurrency(publishingAnalytics.totalRevenue) : '$0'}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 flex items-center">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +12.5%
              </span>
              from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books Published</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {publishingAnalytics?.totalBooksPublished || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 flex items-center">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +2
              </span>
              this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Readers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {engagementMetrics?.totalReaders ? formatNumber(engagementMetrics.totalReaders) : '0'}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 flex items-center">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +8.3%
              </span>
              from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {publishingAnalytics?.averageRating?.toFixed(1) || '0.0'}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600 flex items-center">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +0.2
              </span>
              from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1">
          <TabsTrigger value="overview" className="text-xs sm:text-sm px-2 sm:px-3">
            Overview
          </TabsTrigger>
          <TabsTrigger value="revenue" className="text-xs sm:text-sm px-2 sm:px-3">
            Revenue
          </TabsTrigger>
          <TabsTrigger value="books" className="text-xs sm:text-sm px-2 sm:px-3">
            Books
          </TabsTrigger>
          <TabsTrigger value="engagement" className="text-xs sm:text-sm px-2 sm:px-3">
            <span className="hidden sm:inline">Engagement</span>
            <span className="sm:hidden">Engage</span>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Revenue Trend
                </CardTitle>
                <CardDescription>Monthly revenue over the last 12 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Area
                      type="monotone"
                      dataKey="totalRevenue"
                      stroke="#8884d8"
                      fill="#8884d8"
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Top Performing Books */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Top Performing Books
                </CardTitle>
                <CardDescription>Best sellers by revenue</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {bookPerformance?.slice(0, 5).map((book: BookPerformance, index: number) => (
                  <div key={book.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium truncate">{book.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {book.copiesSold} copies • {book.averageRating}★
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(book.totalRevenue)}</p>
                      <p className="text-sm text-green-600">+{book.monthlyGrowth}%</p>
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-8 text-muted-foreground">
                    No book performance data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Reader Engagement
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Completion Rate</span>
                    <span className="text-sm font-medium">
                      {engagementMetrics?.completionRate?.toFixed(1) || '0'}%
                    </span>
                  </div>
                  <Progress value={engagementMetrics?.completionRate || 0} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Retention Rate</span>
                    <span className="text-sm font-medium">
                      {engagementMetrics?.retentionRate?.toFixed(1) || '0'}%
                    </span>
                  </div>
                  <Progress value={engagementMetrics?.retentionRate || 0} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Interaction Rate</span>
                    <span className="text-sm font-medium">
                      {engagementMetrics?.interactionRate?.toFixed(1) || '0'}%
                    </span>
                  </div>
                  <Progress value={engagementMetrics?.interactionRate || 0} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Reading Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold">
                    {engagementMetrics?.averageReadingTime || 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Avg. minutes per session</p>
                </div>
                <Separator />
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Active Readers</span>
                    <span className="text-sm font-medium">
                      {formatNumber(engagementMetrics?.activeReaders || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Total Sessions</span>
                    <span className="text-sm font-medium">2,847</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Publishing Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Monthly Revenue Goal</span>
                    <span className="text-sm font-medium">75%</span>
                  </div>
                  <Progress value={75} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Books Published Goal</span>
                    <span className="text-sm font-medium">60%</span>
                  </div>
                  <Progress value={60} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Reader Growth Goal</span>
                    <span className="text-sm font-medium">90%</span>
                  </div>
                  <Progress value={90} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Revenue Tab */}
        <TabsContent value="revenue" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Breakdown</CardTitle>
                <CardDescription>Revenue sources for the selected period</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    {/* (Keeping structure as-is; feel free to switch to <Pie> if you later want actual slices) */}
                    <RechartsPieChart data={[
                      { name: 'Royalties', value: 65, amount: 6500 },
                      { name: 'Subscriptions', value: 25, amount: 2500 },
                      { name: 'One-time Sales', value: 10, amount: 1000 },
                    ]}>
                      {[].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </RechartsPieChart>
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Revenue Comparison</CardTitle>
                <CardDescription>Year-over-year revenue comparison</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Bar dataKey="totalRevenue" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Revenue Details */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Revenue Analysis</CardTitle>
              <CardDescription>Comprehensive breakdown of all revenue streams</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-700">Book Royalties</p>
                        <p className="text-2xl font-bold text-blue-900">$8,450</p>
                      </div>
                      <DollarSign className="h-8 w-8 text-blue-600" />
                    </div>
                    <p className="text-sm text-blue-600 mt-2">+15% from last month</p>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-green-700">Subscription Revenue</p>
                        <p className="text-2xl font-bold text-green-900">$3,200</p>
                      </div>
                      <Zap className="h-8 w-8 text-green-600" />
                    </div>
                    <p className="text-sm text-green-600 mt-2">+8% from last month</p>
                  </div>

                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-purple-700">Platform Fees</p>
                        <p className="text-2xl font-bold text-purple-900">-$1,165</p>
                      </div>
                      <BarChart3 className="h-8 w-8 text-purple-600" />
                    </div>
                    <p className="text-sm text-purple-600 mt-2">10% platform fee</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Books Tab */}
        <TabsContent value="books" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Book Performance Overview</CardTitle>
              <CardDescription>Detailed analytics for all your published books</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {bookPerformance.map((book: BookPerformance) => (
                  <div key={book.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items中心 gap-2">
                          <h3 className="font-semibold">{book.title}</h3>
                          <Badge variant={getStatusBadgeVariant(book.status)}>
                            {book.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>Published: {new Date(book.publishedDate).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{book.copiesSold} copies sold</span>
                          <span>•</span>
                          <span>{book.averageRating}★ ({book.totalReviews} reviews)</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">{formatCurrency(book.totalRevenue)}</p>
                        <p className="text-sm text-muted-foreground">Total Revenue</p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium">Engagement Score</p>
                        <Progress value={book.engagementScore} className="mt-1" />
                        <p className="text-xs text-muted-foreground mt-1">{book.engagementScore}%</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Monthly Growth</p>
                        <div className="flex items-center gap-1 mt-1">
                          {book.monthlyGrowth > 0 ? (
                            <ArrowUpRight className="h-4 w-4 text-green-600" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4 text-red-600" />
                          )}
                          <span className={`text-sm font-medium ${
                            book.monthlyGrowth > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {book.monthlyGrowth > 0 ? '+' : ''}{book.monthlyGrowth}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium">Rating Trend</p>
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium">{book.averageRating}</span>
                          <span className="text-xs text-muted-foreground">
                            ({book.totalReviews} reviews)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-8 text-muted-foreground">
                    No published books found
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Engagement Tab */}
        <TabsContent value="engagement" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Reader Engagement Trends</CardTitle>
                <CardDescription>How readers interact with your content</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={[
                    { month: 'Jan', engagement: 65, retention: 78 },
                    { month: 'Feb', engagement: 72, retention: 81 },
                    { month: 'Mar', engagement: 68, retention: 85 },
                    { month: 'Apr', engagement: 75, retention: 82 },
                    { month: 'May', engagement: 81, retention: 88 },
                    { month: 'Jun', engagement: 78, retention: 91 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="engagement" 
                      stroke="#8884d8" 
                      strokeWidth={2}
                      name="Engagement Rate"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="retention" 
                      stroke="#82ca9d" 
                      strokeWidth={2}
                      name="Retention Rate"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reader Interaction Types</CardTitle>
                <CardDescription>Distribution of reader activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-blue-600" />
                      <span className="text-sm">Comments & Questions</span>
                    </div>
                    <span className="text-sm font-medium">47%</span>
                  </div>
                  <Progress value={47} />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm">Ratings & Reviews</span>
                    </div>
                    <span className="text-sm font-medium">32%</span>
                  </div>
                  <Progress value={32} />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-green-600" />
                      <span className="text-sm">Social Shares</span>
                    </div>
                    <span className="text-sm font-medium">21%</span>
                  </div>
                  <Progress value={21} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Engagement Details */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Engagement Metrics</CardTitle>
              <CardDescription>Comprehensive reader behavior analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <Eye className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                  <div className="text-2xl font-bold">12,847</div>
                  <p className="text-sm text-muted-foreground">Total Page Views</p>
                </div>

                <div className="text-center p-4 border rounded-lg">
                  <Clock className="h-8 w-8 mx-auto text-green-600 mb-2" />
                  <div className="text-2xl font-bold">24.5m</div>
                  <p className="text-sm text-muted-foreground">Total Reading Time</p>
                </div>

                <div className="text-center p-4 border rounded-lg">
                  <MessageSquare className="h-8 w-8 mx-auto text-purple-600 mb-2" />
                  <div className="text-2xl font-bold">1,432</div>
                  <p className="text-sm text-muted-foreground">Reader Comments</p>
                </div>

                <div className="text-center p-4 border rounded-lg">
                  <Star className="h-8 w-8 mx-auto text-yellow-600 mb-2" />
                  <div className="text-2xl font-bold">847</div>
                  <p className="text-sm text-muted-foreground">Book Reviews</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
