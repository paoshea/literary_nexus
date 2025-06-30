import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RealTimeAnalyticsDashboard } from '@/components/real-time-analytics-dashboard';
import { EnhancedRealTimeDashboard } from '@/components/enhanced-real-time-dashboard';
import { Activity, Users, BarChart3, TrendingUp, Zap, Globe, Server, Wifi, WifiOff } from 'lucide-react';

export default function RealTimeAnalytics() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [liveMetrics, setLiveMetrics] = useState<any>(null);
  const [mlProcessingStatus, setMlProcessingStatus] = useState<any>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // WebSocket connection management
  const connectWebSocket = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    
    setConnectionStatus('connecting');
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    try {
      wsRef.current = new WebSocket(wsUrl);
      
      wsRef.current.onopen = () => {
        setConnectionStatus('connected');
        setIsConnected(true);
        // Subscribe to real-time analytics stream
        wsRef.current?.send(JSON.stringify({
          type: 'subscribe',
          channel: 'analytics',
          userId: user?.id
        }));
      };
      
      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'analytics_update') {
            setLiveMetrics(data.metrics);
          } else if (data.type === 'ml_processing') {
            setMlProcessingStatus(data.processing);
          }
        } catch (error) {
          console.error('WebSocket message parsing error:', error);
        }
      };
      
      wsRef.current.onclose = () => {
        setConnectionStatus('disconnected');
        setIsConnected(false);
        // Auto-reconnect after 3 seconds
        setTimeout(connectWebSocket, 3000);
      };
      
      wsRef.current.onerror = () => {
        setConnectionStatus('error');
        setIsConnected(false);
      };
    } catch (error) {
      setConnectionStatus('error');
      setIsConnected(false);
    }
  };

  const disconnectWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnectionStatus('disconnected');
    setIsConnected(false);
  };

  // Initialize WebSocket connection on mount
  useEffect(() => {
    if (isAuthenticated && user) {
      connectWebSocket();
    }
    
    return () => {
      disconnectWebSocket();
    };
  }, [isAuthenticated, user]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to access real-time analytics</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Determine user role for appropriate analytics
  const isPlatformOwner = user?.platformRole === 'platform_owner';
  const isPublisher = user?.platformRole === 'publisher';
  const isAuthor = user?.isAuthor;
  const subscriptionTier = user?.subscriptionTier;
  const isSelfPublisher = subscriptionTier === 'self_publisher';

  return (
    <div className="container mx-auto px-3 sm:px-6 py-4 sm:py-8 max-w-7xl">
      <div className="mb-4 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold flex items-center gap-2">
            <Activity className="h-6 w-6 sm:h-8 sm:w-8" />
            <span className="truncate">Real-Time Analytics</span>
          </h1>
        </div>
        <p className="text-xs sm:text-sm lg:text-base text-muted-foreground mt-1 sm:mt-2">
          Live dashboard updates powered by WebSocket technology
        </p>
      </div>

      {/* Live Connection Status */}
      <div className="mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              WebSocket Live Streaming
              {isConnected ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
            </CardTitle>
            <div className="flex gap-2">
              <Badge 
                variant={connectionStatus === 'connected' ? 'default' : 'secondary'}
                className="text-xs"
              >
                {connectionStatus}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={isConnected ? disconnectWebSocket : connectWebSocket}
                className="text-xs"
              >
                {isConnected ? 'Disconnect' : 'Connect'}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground mb-2">
              Real-time ML processing pipeline with live data streaming
            </div>
            {mlProcessingStatus && (
              <div className="text-xs">
                <span className="text-green-600">Processing: </span>
                {mlProcessingStatus.stage || 'Initializing'} - {mlProcessingStatus.progress || 0}%
              </div>
            )}
            {liveMetrics && (
              <div className="text-xs mt-1">
                <span className="text-blue-600">Live Metrics: </span>
                {liveMetrics.activeUsers || 0} users, {liveMetrics.dataPoints || 0} data points
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Feature Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enhanced Live Streaming</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              AI-powered real-time analytics with ML processing pipeline and 5-second updates
            </div>
            <Badge variant="outline" className="mt-2 text-xs">NEW: ML Integration</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predictive Insights</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Live forecasting using enhanced predictive analytics service with confidence scoring
            </div>
            <Badge variant="outline" className="mt-2 text-xs">AI-Powered</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Intelligence</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Real-time system health monitoring with performance optimization insights
            </div>
            <Badge variant="outline" className="mt-2 text-xs">Live Monitoring</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Role-Based Analytics</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Personalized dashboards for Platform Owners, Publishers, Self-Publishers, Authors, and Readers
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Competitive Edge</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Advanced real-time analytics for premium subscription tiers
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue={isPlatformOwner ? "platform" : isPublisher ? "publisher" : isSelfPublisher ? "self-publisher" : isAuthor ? "author" : "reader"} className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 h-auto">
          {isPlatformOwner && (
            <TabsTrigger value="platform" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
              Platform Owner
            </TabsTrigger>
          )}
          {(isPublisher || isPlatformOwner) && (
            <TabsTrigger value="publisher" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
              Publisher Analytics
            </TabsTrigger>
          )}
          {(isSelfPublisher || isPlatformOwner || isPublisher) && (
            <TabsTrigger value="self-publisher" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
              Self-Publisher
            </TabsTrigger>
          )}
          <TabsTrigger value="author" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
            Author Analytics
          </TabsTrigger>
          <TabsTrigger value="reader" className="text-xs sm:text-sm px-2 sm:px-3 py-2">
            Reader Analytics
          </TabsTrigger>
        </TabsList>

        {isPlatformOwner && (
          <TabsContent value="platform" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Platform Owner Real-Time Dashboard
                </CardTitle>
                <CardDescription>
                  Live system metrics, user activity, revenue tracking, and platform health monitoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RealTimeAnalyticsDashboard 
                  dashboardType="platform-owner" 
                  className="w-full"
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {(isPublisher || isPlatformOwner) && (
          <TabsContent value="publisher" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Publisher Real-Time Dashboard
                </CardTitle>
                <CardDescription>
                  Live marketplace metrics, book sales tracking, author performance, and revenue analytics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RealTimeAnalyticsDashboard 
                  dashboardType="publisher" 
                  className="w-full"
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {(isSelfPublisher || isPlatformOwner || isPublisher) && (
          <TabsContent value="self-publisher" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Self-Publisher Real-Time Dashboard
                </CardTitle>
                <CardDescription>
                  Live book sales, reader engagement, marketplace performance, and revenue tracking
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RealTimeAnalyticsDashboard 
                  dashboardType="self-publisher" 
                  className="w-full"
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="author" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Enhanced Author Real-Time Dashboard
              </CardTitle>
              <CardDescription>
                Real-time writing analytics with live engagement tracking, progress monitoring, and performance insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EnhancedRealTimeDashboard 
                dashboardType="author" 
                className="w-full"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reader" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Enhanced Reader Real-Time Dashboard
              </CardTitle>
              <CardDescription>
                Real-time reading analytics with live progress tracking, community engagement, and personalized insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EnhancedRealTimeDashboard 
                dashboardType="reader" 
                className="w-full"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Technical Information */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Real-Time Analytics Engine</CardTitle>
          <CardDescription>
            Technical implementation details and competitive advantages
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">WebSocket Infrastructure</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Dedicated analytics WebSocket server at /analytics-ws</li>
                <li>• User authentication and role-based data filtering</li>
                <li>• Automatic reconnection with exponential backoff</li>
                <li>• Live data broadcasting every 5 seconds</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Data Sources</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• PostgreSQL database queries for real-time metrics</li>
                <li>• System health monitoring (CPU, memory, connections)</li>
                <li>• User activity tracking and engagement analytics</li>
                <li>• Revenue and subscription data streaming</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Business Benefits</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Premium feature for paid subscription tiers</li>
                <li>• Enhanced user engagement and platform stickiness</li>
                <li>• Competitive differentiation in publishing platforms</li>
                <li>• Data-driven decision making capabilities</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">Future Enhancements</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Predictive analytics and trend forecasting</li>
                <li>• Custom dashboard creation and export features</li>
                <li>• Advanced alert system with threshold notifications</li>
                <li>• Integration with external analytics services</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}