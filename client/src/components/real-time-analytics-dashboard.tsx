import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useRealTimeAnalytics, type RealTimeAnalyticsData } from '@/hooks/useRealTimeAnalytics';
import { useAuth } from '@/hooks/useAuth';
import { 
  Activity, 
  Users, 
  DollarSign, 
  UserPlus, 
  Heart,
  MessageCircle,
  Share2,
  BookOpen,
  Clock,
  TrendingUp,
  Wifi,
  WifiOff,
  RefreshCw,
  Monitor,
  Cpu,
  HardDrive,
  Zap,
  Eye,
  PenTool,
  Target
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface RealTimeAnalyticsDashboardProps {
  dashboardType: 'platform-owner' | 'publisher' | 'self-publisher' | 'author' | 'reader';
  className?: string;
}

export function RealTimeAnalyticsDashboard({ dashboardType, className = '' }: RealTimeAnalyticsDashboardProps) {
  const { user } = useAuth();
  const {
    data,
    isConnected,
    connectionStatus,
    lastUpdate,
    error,
    reconnect,
    isReconnecting,
    reconnectAttempts,
    maxReconnectAttempts
  } = useRealTimeAnalytics({ dashboardType });

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-500';
      case 'connecting': return 'text-yellow-500';
      case 'error': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Live';
      case 'connecting': return isReconnecting ? `Reconnecting (${reconnectAttempts}/${maxReconnectAttempts})` : 'Connecting';
      case 'error': return 'Error';
      default: return 'Disconnected';
    }
  };

  const renderPlatformOwnerDashboard = () => {
    const platformData = data.platform;
    if (!platformData) return <div className="text-center text-muted-foreground">Waiting for real-time data...</div>;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Active Users */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{platformData.activeUsers}</div>
            <Badge variant="secondary" className="mt-1">Live</Badge>
          </CardContent>
        </Card>

        {/* Real-time Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${platformData.realtimeRevenue.toFixed(2)}</div>
            <Badge variant="secondary" className="mt-1">Live</Badge>
          </CardContent>
        </Card>

        {/* New Signups */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Signups</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{platformData.newSignups}</div>
            <Badge variant="secondary" className="mt-1">Today</Badge>
          </CardContent>
        </Card>

        {/* System Health */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
            <Monitor className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{platformData.systemHealth.status}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Uptime: {Math.floor(platformData.systemHealth.uptime / 3600)}h
            </div>
          </CardContent>
        </Card>

        {/* Live Metrics */}
        <Card className="md:col-span-2 lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Live System Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center">
                    <Cpu className="h-4 w-4 mr-2" />
                    CPU Usage
                  </span>
                  <span className="text-sm">{platformData.liveMetrics.cpuUsage.toFixed(1)}%</span>
                </div>
                <Progress value={platformData.liveMetrics.cpuUsage} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center">
                    <HardDrive className="h-4 w-4 mr-2" />
                    Memory Usage
                  </span>
                  <span className="text-sm">{platformData.liveMetrics.memoryUsage.toFixed(1)}%</span>
                </div>
                <Progress value={platformData.liveMetrics.memoryUsage} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center">
                    <Activity className="h-4 w-4 mr-2" />
                    Active Connections
                  </span>
                  <span className="text-sm">{platformData.liveMetrics.activeConnections}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium flex items-center">
                    <Zap className="h-4 w-4 mr-2" />
                    Requests/min
                  </span>
                  <span className="text-sm">{platformData.liveMetrics.requestsPerMinute}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderAuthorDashboard = () => {
    const authorData = data.author;
    if (!authorData) return <div className="text-center text-muted-foreground">Waiting for real-time data...</div>;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Current Readers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Readers</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{authorData.currentReaders}</div>
            <Badge variant="secondary" className="mt-1">Live</Badge>
          </CardContent>
        </Card>

        {/* Today's Word Count */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Words Today</CardTitle>
            <PenTool className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{authorData.todayWordCount.toLocaleString()}</div>
            <Badge variant="secondary" className="mt-1">Today</Badge>
          </CardContent>
        </Card>

        {/* Recent Book Views */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Book Views</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{authorData.recentBookViews}</div>
            <Badge variant="secondary" className="mt-1">Recent</Badge>
          </CardContent>
        </Card>

        {/* Active Writing Sessions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Writing Sessions</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{authorData.activeWritingSessions}</div>
            <Badge variant="secondary" className="mt-1">Active</Badge>
          </CardContent>
        </Card>

        {/* Real-time Engagement */}
        <Card className="md:col-span-2 lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Real-time Engagement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Heart className="h-5 w-5 text-red-500 mr-2" />
                  <span className="text-2xl font-bold">{authorData.realtimeEngagement.likes}</span>
                </div>
                <div className="text-sm text-muted-foreground">Likes</div>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <MessageCircle className="h-5 w-5 text-blue-500 mr-2" />
                  <span className="text-2xl font-bold">{authorData.realtimeEngagement.comments}</span>
                </div>
                <div className="text-sm text-muted-foreground">Comments</div>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Share2 className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-2xl font-bold">{authorData.realtimeEngagement.shares}</span>
                </div>
                <div className="text-sm text-muted-foreground">Shares</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderPublisherDashboard = () => {
    const publisherData = data.publisher;
    if (!publisherData) return <div className="text-center text-muted-foreground">Waiting for real-time data...</div>;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${publisherData.totalRevenue.toLocaleString()}</div>
            <Badge variant="secondary" className="mt-1">Live</Badge>
          </CardContent>
        </Card>

        {/* Active Authors */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Authors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publisherData.activeAuthors}</div>
            <Badge variant="secondary" className="mt-1">Publishing</Badge>
          </CardContent>
        </Card>

        {/* Books Sold */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books Sold</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publisherData.booksSold.toLocaleString()}</div>
            <Badge variant="secondary" className="mt-1">Total</Badge>
          </CardContent>
        </Card>

        {/* Marketplace Views */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marketplace Views</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publisherData.marketplaceViews.toLocaleString()}</div>
            <Badge variant="secondary" className="mt-1">Today</Badge>
          </CardContent>
        </Card>

        {/* Real-time Metrics */}
        <Card className="md:col-span-2 lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Real-time Publisher Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{publisherData.realtimeMetrics.salesThisHour}</div>
                <div className="text-sm text-muted-foreground">Sales This Hour</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{publisherData.realtimeMetrics.newSubmissions}</div>
                <div className="text-sm text-muted-foreground">New Submissions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{publisherData.realtimeMetrics.conversionRate}%</div>
                <div className="text-sm text-muted-foreground">Conversion Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{publisherData.realtimeMetrics.topPerformingBooks.length}</div>
                <div className="text-sm text-muted-foreground">Top Books</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderSelfPublisherDashboard = () => {
    const selfPublisherData = data['self-publisher'];
    if (!selfPublisherData) return <div className="text-center text-muted-foreground">Waiting for real-time data...</div>;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Book Sales */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Book Sales</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{selfPublisherData.bookSales}</div>
            <Badge variant="secondary" className="mt-1">Total</Badge>
          </CardContent>
        </Card>

        {/* Reader Engagement */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reader Engagement</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{selfPublisherData.readerEngagement}%</div>
            <Badge variant="secondary" className="mt-1">Engagement</Badge>
          </CardContent>
        </Card>

        {/* Marketplace Rank */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marketplace Rank</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">#{selfPublisherData.marketplaceRank}</div>
            <Badge variant="secondary" className="mt-1">Rank</Badge>
          </CardContent>
        </Card>

        {/* Today's Revenue */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${selfPublisherData.todayRevenue}</div>
            <Badge variant="secondary" className="mt-1">Today</Badge>
          </CardContent>
        </Card>

        {/* Real-time Activity */}
        <Card className="md:col-span-2 lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Real-time Self-Publishing Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{selfPublisherData.realtimeActivity.currentReaders}</div>
                <div className="text-sm text-muted-foreground">Current Readers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{selfPublisherData.realtimeActivity.recentPurchases}</div>
                <div className="text-sm text-muted-foreground">Recent Purchases</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{selfPublisherData.realtimeActivity.reviewsReceived}</div>
                <div className="text-sm text-muted-foreground">Reviews Received</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{selfPublisherData.realtimeActivity.marketplaceClicks}</div>
                <div className="text-sm text-muted-foreground">Marketplace Clicks</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderReaderDashboard = () => {
    const readerData = data.reader;
    if (!readerData) return <div className="text-center text-muted-foreground">Waiting for real-time data...</div>;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Current Reading Session */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reading Session</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{readerData.currentReadingSession}min</div>
            <Badge variant="secondary" className="mt-1">Current</Badge>
          </CardContent>
        </Card>

        {/* Today's Reading Time */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reading Today</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{readerData.todayReadingTime}min</div>
            <Badge variant="secondary" className="mt-1">Today</Badge>
          </CardContent>
        </Card>

        {/* Books in Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books in Progress</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{readerData.booksInProgress}</div>
            <Badge variant="secondary" className="mt-1">Active</Badge>
          </CardContent>
        </Card>

        {/* Reading Streak */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reading Streak</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{readerData.readingStreak}</div>
            <Badge variant="secondary" className="mt-1">Days</Badge>
          </CardContent>
        </Card>

        {/* Community Activity */}
        <Card className="md:col-span-2 lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Community Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <MessageCircle className="h-5 w-5 text-blue-500 mr-2" />
                  <span className="text-2xl font-bold">{readerData.communityActivity.newDiscussions}</span>
                </div>
                <div className="text-sm text-muted-foreground">New Discussions</div>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Users className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-2xl font-bold">{readerData.communityActivity.friendsReading}</span>
                </div>
                <div className="text-sm text-muted-foreground">Friends Reading</div>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Heart className="h-5 w-5 text-red-500 mr-2" />
                  <span className="text-2xl font-bold">{readerData.communityActivity.recommendationsReceived}</span>
                </div>
                <div className="text-sm text-muted-foreground">Recommendations</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Connection Status Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className={`flex items-center space-x-2 ${getConnectionStatusColor()}`}>
                {isConnected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
                <span className="font-medium">{getConnectionStatusText()}</span>
              </div>
              {lastUpdate && (
                <div className="text-sm text-muted-foreground">
                  Updated {formatDistanceToNow(lastUpdate)} ago
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="capitalize">
                {dashboardType.replace('-', ' ')} Analytics
              </Badge>
              {!isConnected && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={reconnect}
                  disabled={isReconnecting}
                >
                  {isReconnecting ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  Reconnect
                </Button>
              )}
            </div>
          </div>
          {error && (
            <div className="text-sm text-red-500 mt-2">
              {error}
            </div>
          )}
        </CardHeader>
      </Card>

      {/* Dashboard Content */}
      {dashboardType === 'platform-owner' && renderPlatformOwnerDashboard()}
      {dashboardType === 'publisher' && renderPublisherDashboard()}
      {dashboardType === 'self-publisher' && renderSelfPublisherDashboard()}
      {dashboardType === 'author' && renderAuthorDashboard()}
      {dashboardType === 'reader' && renderReaderDashboard()}
    </div>
  );
}