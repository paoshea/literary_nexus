import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import AuthorManagementDashboard from '@/components/publisher/author-management-dashboard-fixed';
import RevenueAnalyticsDashboard from '@/components/publisher/revenue-analytics-dashboard';
import SubmissionWorkflowDashboard from '@/components/publisher/submission-workflow-dashboard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Users, 
  BookOpen, 
  DollarSign, 
  TrendingUp, 
  Download, 
  Settings,
  FileText,
  BarChart3,
  Activity,
  Calendar,
  Star,
  Eye
} from 'lucide-react';

interface OrganizationStats {
  totalAuthors: number;
  activeAuthors: number;
  totalBooks: number;
  totalReaders: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  averageRating: number;
  revenueGrowth: number;
  authorGrowth: number;
}

interface QuickMetric {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
}

export default function EnhancedPublisherDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch organization stats
  const { data: orgStats, isLoading: statsLoading } = useQuery<OrganizationStats>({
    queryKey: ['/api/organization/stats'],
  });

  // Generate activity data for overview chart
  const generateActivityData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(day => ({
      day,
      submissions: Math.floor(Math.random() * 15) + 5,
      reviews: Math.floor(Math.random() * 10) + 3,
      approvals: Math.floor(Math.random() * 8) + 2
    }));
  };

  const [activityData] = useState(generateActivityData());

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const quickMetrics: QuickMetric[] = [
    {
      title: 'Total Authors',
      value: orgStats?.totalAuthors?.toString() || '0',
      change: formatPercentage(orgStats?.authorGrowth || 0),
      changeType: (orgStats?.authorGrowth || 0) >= 0 ? 'positive' : 'negative',
      icon: <Users className="h-4 w-4" />
    },
    {
      title: 'Published Books',
      value: orgStats?.totalBooks?.toString() || '0',
      change: '+12.5%',
      changeType: 'positive',
      icon: <BookOpen className="h-4 w-4" />
    },
    {
      title: 'Monthly Revenue',
      value: formatCurrency(orgStats?.monthlyRevenue || 0),
      change: formatPercentage(orgStats?.revenueGrowth || 0),
      changeType: (orgStats?.revenueGrowth || 0) >= 0 ? 'positive' : 'negative',
      icon: <DollarSign className="h-4 w-4" />
    },
    {
      title: 'Average Rating',
      value: orgStats?.averageRating ? orgStats.averageRating.toFixed(1) : '0.0',
      change: '+0.3',
      changeType: 'positive',
      icon: <Star className="h-4 w-4" />
    }
  ];

  if (!user) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">Please log in to access the publisher dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Self-Publishing Marketplace</h1>
          <p className="text-muted-foreground">
            Comprehensive platform for managing authors, tracking revenue, and reviewing submissions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full lg:w-auto grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="authors" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Authors
          </TabsTrigger>
          <TabsTrigger value="revenue" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Revenue
          </TabsTrigger>
          <TabsTrigger value="submissions" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Submissions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Quick Metrics */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {quickMetrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                  {metric.icon}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                    <span className={
                      metric.changeType === 'positive' ? 'text-green-600' :
                      metric.changeType === 'negative' ? 'text-red-600' :
                      'text-gray-600'
                    }>
                      {metric.change}
                    </span>
                    <span>from last month</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Activity Overview */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="col-span-1">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Weekly Activity
                </CardTitle>
                <CardDescription>Submissions and reviews over the past week</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={activityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="submissions" 
                      stroke="#8884d8" 
                      name="Submissions"
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="reviews" 
                      stroke="#82ca9d" 
                      name="Reviews"
                      strokeWidth={2}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="approvals" 
                      stroke="#ffc658" 
                      name="Approvals"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="col-span-1">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest platform activity and updates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">New submission approved</p>
                      <p className="text-xs text-muted-foreground">2 minutes ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Author invitation sent</p>
                      <p className="text-xs text-muted-foreground">15 minutes ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Revenue milestone reached</p>
                      <p className="text-xs text-muted-foreground">1 hour ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">New book published</p>
                      <p className="text-xs text-muted-foreground">3 hours ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common publisher tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Users className="h-6 w-6" />
                  <span>Invite Author</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <FileText className="h-6 w-6" />
                  <span>Review Submissions</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <BarChart3 className="h-6 w-6" />
                  <span>View Analytics</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col gap-2">
                  <Download className="h-6 w-6" />
                  <span>Export Report</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="authors">
          <AuthorManagementDashboard />
        </TabsContent>

        <TabsContent value="revenue">
          <RevenueAnalyticsDashboard />
        </TabsContent>

        <TabsContent value="submissions">
          <SubmissionWorkflowDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}