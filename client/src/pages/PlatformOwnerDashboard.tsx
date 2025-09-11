import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiRequest } from '@/lib/queryClient';
import DynamicAnalyticsCard, { DynamicMetric, MetricPresets } from '@/components/analytics/DynamicAnalyticsCard';
import DatabaseMonitoringDashboard from './DatabaseMonitoringDashboard';
import { 
  Activity, 
  Users, 
  BookOpen, 
  Database, 
  TrendingUp, 
  DollarSign,
  Settings,
  RefreshCw,
  Wifi,
  AlertCircle
} from 'lucide-react';

interface DashboardSummary {
  cards: DynamicMetric[];
  liveMetrics: any;
  lastUpdated: string;
}

interface AuthorData {
  name: string;
  count: number;
  [key: string]: any; // Allow other properties
}

interface TierData {
  name: string;
  count: number;
  [key: string]: any; // Allow other properties
}

interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  signupsToday: number;
  signupsThisWeek: number;
  foundingMembers: number;
  usersByTier: Array<{
    tier: string;
    count: number;
    percentage: number;
  }>;
  trends: {
    dailyGrowth: number;
    weeklyGrowth: number;
    foundingMemberProgress: number;
  };
}

interface ContentAnalytics {
  totalBooks: number;
  totalChapters: number;
  booksCreatedToday: number;
  chaptersCreatedToday: number;
  estimatedWordsToday: number;
  booksByStatus: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
  topAuthors: Array<{
    userId: string;
    name: string;
    bookCount: number;
  }>;
  trends: {
    dailyBookGrowth: number;
    weeklyBookGrowth: number;
    dailyChapterGrowth: number;
    weeklyChapterGrowth: number;
  };
}

interface SystemHealth {
  database: {
    status: 'healthy' | 'warning' | 'critical';
    responseTime: number;
    connectionPool: {
      total: number;
      active: number;
      idle: number;
    };
  };
  server: {
    uptime: number;
    memoryUsage: any;
    cpuUsage: any;
    nodeVersion: string;
  };
  api: {
    responseTime: number;
    requestsPerMinute: number;
    errorRate: number;
    status: string;
  };
  features: {
    aiServices: string;
    emailServices: string;
    fileUploads: string;
    realTimeUpdates: string;
  };
}

export default function PlatformOwnerDashboard() {
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  // Dashboard summary with dynamic cards
  const { data: dashboardSummary, isLoading: isDashboardLoading, refetch: refetchDashboard } = useQuery({
    queryKey: ['/api/platform-admin/dashboard/summary'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/platform-admin/dashboard/summary');
      const data = await response.json();
      return { data };
    },
    refetchInterval: isLiveMode ? 5000 : false, // Auto-refresh every 5 seconds in live mode
    enabled: true
  });

  // User analytics
  const { data: userAnalytics, isLoading: isUserLoading, refetch: refetchUsers } = useQuery({
    queryKey: ['/api/platform-admin/metrics/users/active'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/platform-admin/metrics/users/active');
      return await response.json();
    },
    refetchInterval: isLiveMode ? 10000 : false
  });

  // Content analytics
  const { data: contentAnalytics, isLoading: isContentLoading, refetch: refetchContent } = useQuery({
    queryKey: ['/api/platform-admin/metrics/content/live'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/platform-admin/metrics/content/live');
      return await response.json();
    },
    refetchInterval: isLiveMode ? 10000 : false
  });

  // System health
  const { data: systemHealth, isLoading: isSystemLoading, refetch: refetchSystem } = useQuery({
    queryKey: ['/api/platform-admin/metrics/system/health'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/platform-admin/metrics/system/health');
      return await response.json();
    },
    refetchInterval: isLiveMode ? 15000 : false
  });

  // Live metrics (real-time platform data)
  const { data: liveMetrics, refetch: refetchLive } = useQuery({
    queryKey: ['/api/platform-admin/metrics/live'],
    queryFn: () => apiRequest('GET', '/api/platform-admin/metrics/live'),
    refetchInterval: isLiveMode ? 5000 : false
  });

  const handleRefreshAll = async () => {
    setLastRefresh(new Date());
    await Promise.all([
      refetchDashboard(),
      refetchUsers(),
      refetchContent(),
      refetchSystem(),
      refetchLive()
    ]);
  };

  const toggleLiveMode = () => {
    setIsLiveMode(!isLiveMode);
  };

  // Dynamic cards from dashboard summary
  const dynamicCards = dashboardSummary?.data?.cards || [];

  // Create additional metrics from detailed analytics
  const createDetailedMetrics = (): DynamicMetric[] => {
    const metrics: DynamicMetric[] = [];

    if (userAnalytics?.data) {
      const data = userAnalytics.data;
      metrics.push(
        {
          id: 'active-users',
          title: 'Active Users',
          value: data.activeUsers,
          type: 'live-count',
          status: 'success',
          isLive: true,
          description: 'Users active in last 24 hours'
        },
        {
          id: 'signups-today',
          title: 'Signups Today',
          value: data.signupsToday,
          type: 'live-count',
          status: data.signupsToday > 0 ? 'success' : 'info',
          trend: data.trends.dailyGrowth > 0 ? {
            direction: 'up',
            percentage: data.trends.dailyGrowth,
            period: 'yesterday'
          } : undefined
        }
      );
    }

    if (contentAnalytics?.data) {
      const data = contentAnalytics.data;
      metrics.push(
        {
          id: 'words-written-today',
          title: 'Words Written Today',
          value: data.estimatedWordsToday,
          type: 'live-count',
          status: 'success',
          isLive: true,
          description: 'Estimated words across all chapters'
        },
        {
          id: 'books-created-today',
          title: 'Books Created Today',
          value: data.booksCreatedToday,
          type: 'live-count',
          status: data.booksCreatedToday > 0 ? 'success' : 'info',
          trend: data.trends.dailyBookGrowth > 0 ? {
            direction: 'up',
            percentage: data.trends.dailyBookGrowth,
            period: 'yesterday'
          } : undefined
        }
      );
    }

    if (systemHealth?.data) {
      const data = systemHealth.data;
      metrics.push(
        {
          id: 'api-response-time',
          title: 'API Response Time',
          value: data.api.responseTime,
          type: 'performance-gauge',
          unit: 'ms',
          target: 100,
          status: data.api.responseTime < 50 ? 'success' : 
                  data.api.responseTime < 100 ? 'warning' : 'error',
          isLive: true
        },
        {
          id: 'requests-per-minute',
          title: 'Requests/Min',
          value: data.api.requestsPerMinute,
          type: 'live-count',
          status: 'info',
          isLive: true,
          description: 'API requests per minute'
        }
      );
    }

    return metrics;
  };

  const detailedMetrics = createDetailedMetrics();
  const allMetrics = [...dynamicCards, ...detailedMetrics];

  return (
    <div className="container mx-auto px-4 sm:px-6 pt-20 lg:pt-8 py-4 sm:py-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Platform Owner Dashboard</h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">
              Real-time platform analytics and monitoring
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Live Mode Toggle */}
            <Button
              variant={isLiveMode ? "default" : "outline"}
              size="sm"
              onClick={toggleLiveMode}
              className="flex items-center gap-2"
            >
              <Wifi className={`h-4 w-4 ${isLiveMode ? 'text-green-400' : ''}`} />
              {isLiveMode ? 'Live Mode' : 'Static Mode'}
            </Button>
            
            {/* Refresh All */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshAll}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>
        
        {/* Status Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${isLiveMode ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
            <span>{isLiveMode ? 'Live Updates Active' : 'Live Updates Paused'}</span>
          </div>
          <div>Last Updated: {lastRefresh.toLocaleTimeString()}</div>
          {systemHealth?.data && (
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${
                systemHealth.data.database.status === 'healthy' ? 'bg-green-500' :
                systemHealth.data.database.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
              }`} />
              <span>System {systemHealth.data.database.status}</span>
            </div>
          )}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
          <TabsTrigger value="database">Database</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* Overview Tab - Main Dashboard */}
        <TabsContent value="overview" className="space-y-6">
          {/* Primary Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {allMetrics.slice(0, 8).map((metric) => (
              <DynamicAnalyticsCard
                key={metric.id}
                metric={metric}
                size="medium"
                refreshable={true}
                isExpandable={false}
                onRefresh={handleRefreshAll}
              />
            ))}
          </div>

          {/* System Status Overview */}
          {systemHealth?.data && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  System Status Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-lg font-semibold">Database</div>
                    <Badge variant={
                      systemHealth.data.database.status === 'healthy' ? 'default' :
                      systemHealth.data.database.status === 'warning' ? 'secondary' : 'destructive'
                    }>
                      {systemHealth.data.database.status}
                    </Badge>
                    <div className="text-sm text-muted-foreground mt-1">
                      {systemHealth.data.database.responseTime}ms response
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-lg font-semibold">API</div>
                    <Badge variant="default">{systemHealth.data.api.status}</Badge>
                    <div className="text-sm text-muted-foreground mt-1">
                      {systemHealth.data.api.responseTime}ms avg
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-lg font-semibold">Uptime</div>
                    <div className="text-lg font-semibold">
                      {Math.floor(systemHealth.data.server.uptime / 3600)}h
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      Server runtime
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-lg font-semibold">Features</div>
                    <Badge variant="default">All Operational</Badge>
                    <div className="text-sm text-muted-foreground mt-1">
                      AI, Email, Upload, WS
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                User Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isUserLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Loading user analytics...</span>
                </div>
              ) : userAnalytics?.data ? (
                <div className="space-y-6">
                  {/* User Metrics Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'total-users-detail',
                        title: 'Total Users',
                        value: userAnalytics.data.totalUsers,
                        type: 'live-count',
                        status: 'success',
                        isLive: true
                      }}
                      size="large"
                    />
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'active-users-detail',
                        title: 'Active Users',
                        value: userAnalytics.data.activeUsers,
                        type: 'live-count',
                        status: 'success',
                        isLive: true,
                        description: 'Active in last 24 hours'
                      }}
                      size="large"
                    />
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'founding-progress',
                        title: 'Founding Program',
                        value: userAnalytics.data.trends.foundingMemberProgress,
                        type: 'progress-tracker',
                        unit: '%',
                        target: 100,
                        status: 'info',
                        description: `${userAnalytics.data.foundingMembers}/200 members`
                      }}
                      size="large"
                    />
                  </div>

                  {/* User Distribution */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">User Distribution by Tier</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {userAnalytics.data.usersByTier.map((tier: TierData) => (
                        <Card key={tier.tier} className="p-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-medium capitalize">{tier.tier}</div>
                              <div className="text-sm text-muted-foreground">{tier.count} users</div>
                            </div>
                            <Badge variant="outline">{tier.percentage}%</Badge>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No user analytics available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content Tab */}
        <TabsContent value="content" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Content Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isContentLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Loading content analytics...</span>
                </div>
              ) : contentAnalytics?.data ? (
                <div className="space-y-6">
                  {/* Content Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'total-books-detail',
                        title: 'Total Books',
                        value: contentAnalytics.data.totalBooks,
                        type: 'live-count',
                        status: 'success',
                        isLive: true
                      }}
                      size="medium"
                    />
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'total-chapters-detail',
                        title: 'Total Chapters',
                        value: contentAnalytics.data.totalChapters,
                        type: 'live-count',
                        status: 'success',
                        isLive: true
                      }}
                      size="medium"
                    />
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'books-today-detail',
                        title: 'Books Created Today',
                        value: contentAnalytics.data.booksCreatedToday,
                        type: 'live-count',
                        status: contentAnalytics.data.booksCreatedToday > 0 ? 'success' : 'info',
                        trend: contentAnalytics.data.trends.dailyBookGrowth > 0 ? {
                          direction: 'up',
                          percentage: contentAnalytics.data.trends.dailyBookGrowth,
                          period: 'yesterday'
                        } : undefined
                      }}
                      size="medium"
                    />
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'words-today-detail',
                        title: 'Words Written Today',
                        value: contentAnalytics.data.estimatedWordsToday,
                        type: 'live-count',
                        status: 'success',
                        isLive: true,
                        description: 'Estimated total words'
                      }}
                      size="medium"
                    />
                  </div>

                  {/* Top Authors */}
                  {contentAnalytics.data.topAuthors.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Most Active Authors</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {contentAnalytics.data.topAuthors.slice(0, 6).map((author: AuthorData) => (
                          <Card key={author.userId} className="p-4">
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-medium">{author.name}</div>
                                <div className="text-sm text-muted-foreground">{author.bookCount} books</div>
                              </div>
                              <Badge variant="outline">{author.bookCount}</Badge>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No content analytics available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Tab */}
        <TabsContent value="system" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                System Health & Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isSystemLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Loading system health...</span>
                </div>
              ) : systemHealth?.data ? (
                <div className="space-y-6">
                  {/* System Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'db-health',
                        title: 'Database Health',
                        value: systemHealth.data.database.responseTime,
                        type: 'performance-gauge',
                        unit: 'ms',
                        target: 100,
                        status: systemHealth.data.database.status === 'healthy' ? 'success' :
                                systemHealth.data.database.status === 'warning' ? 'warning' : 'error',
                        isLive: true
                      }}
                      size="large"
                    />
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'api-performance',
                        title: 'API Performance',
                        value: systemHealth.data.api.responseTime,
                        type: 'performance-gauge',
                        unit: 'ms',
                        target: 100,
                        status: systemHealth.data.api.responseTime < 50 ? 'success' : 'warning',
                        isLive: true
                      }}
                      size="large"
                    />
                    <DynamicAnalyticsCard
                      metric={{
                        id: 'server-uptime',
                        title: 'Server Uptime',
                        value: Math.floor(systemHealth.data.server.uptime / 3600),
                        type: 'time-duration',
                        unit: 'h',
                        status: 'success',
                        isLive: true
                      }}
                      size="large"
                    />
                  </div>

                  {/* Connection Pool Status */}
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Database Connection Pool</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold">{systemHealth.data.database.connectionPool.total}</div>
                          <div className="text-sm text-muted-foreground">Total Connections</div>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">{systemHealth.data.database.connectionPool.active}</div>
                          <div className="text-sm text-muted-foreground">Active Connections</div>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">{systemHealth.data.database.connectionPool.idle}</div>
                          <div className="text-sm text-muted-foreground">Idle Connections</div>
                        </div>
                      </Card>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No system health data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Database Tab */}
        <TabsContent value="database" className="space-y-6">
          <DatabaseMonitoringDashboard />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Dashboard Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Live Updates</div>
                    <div className="text-sm text-muted-foreground">
                      Enable real-time data updates for all analytics
                    </div>
                  </div>
                  <Button
                    variant={isLiveMode ? "default" : "outline"}
                    onClick={toggleLiveMode}
                  >
                    {isLiveMode ? 'Enabled' : 'Disabled'}
                  </Button>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Refresh Interval</div>
                    <div className="text-sm text-muted-foreground">
                      How often to update dashboard data (seconds)
                    </div>
                  </div>
                  <Badge variant="outline">5s</Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Data Retention</div>
                    <div className="text-sm text-muted-foreground">
                      How long to keep detailed analytics data
                    </div>
                  </div>
                  <Badge variant="outline">30 days</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}