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
    const wsUrl = `${protocol}//${window.location.host}/analytics-ws`;
    
    try {
      wsRef.current = new WebSocket(wsUrl);
      
      wsRef.current.onopen = () => {
        setConnectionStatus('connected');
        setIsConnected(true);
        // Authenticate with real-time analytics server
        wsRef.current?.send(JSON.stringify({
          type: 'authenticate',
          userId: user?.id?.toString(),
          subscriptionTier: user?.subscriptionTier || 'free',
          dashboardType: 'reader'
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
                  Real-Time Analytics
                </h1>
              </div>
              <p className="font-body text-sm sm:text-base text-text-primary/70 max-w-2xl">
                Live dashboard updates powered by WebSocket technology with AI-driven insights
              </p>
            </div>
          </div>
        </div>

        {/* Live Connection Status with Glass Styling */}
        <div className="glass-widget p-6 content-reveal">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="glass-widget-icon p-2 rounded-lg bg-blue-50/50">
                {isConnected ? (
                  <Wifi className="h-5 w-5 text-green-500" />
                ) : (
                  <WifiOff className="h-5 w-5 text-red-500" />
                )}
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-primary-amber">WebSocket Live Streaming</h3>
                <p className="font-body text-sm text-text-primary/60">Real-time ML processing pipeline with live data streaming</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge 
                variant={connectionStatus === 'connected' ? 'default' : 'secondary'}
                className="glass-badge"
              >
                {connectionStatus}
              </Badge>
              <Button
                size="sm"
                onClick={isConnected ? disconnectWebSocket : connectWebSocket}
                className="glass-button touch-target"
              >
                {isConnected ? 'Disconnect' : 'Connect'}
              </Button>
            </div>
          </div>
          {(mlProcessingStatus || liveMetrics) && (
            <div className="mt-4 pt-4 border-t border-amber-200/20 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {mlProcessingStatus && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 shimmer-loading"></div>
                  <span className="font-body text-sm text-text-primary/70">
                    Processing: {mlProcessingStatus.stage || 'Initializing'} - {mlProcessingStatus.progress || 0}%
                  </span>
                </div>
              )}
              {liveMetrics && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-500 shimmer-loading"></div>
                  <span className="font-body text-sm text-text-primary/70">
                    Live: {liveMetrics.activeUsers || 0} users, {liveMetrics.dataPoints || 0} data points
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Enhanced Feature Overview with Glassmorphic Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
          <div className="glass-widget p-5 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="glass-widget-icon p-2 rounded-lg bg-yellow-50/50">
                <Zap className="h-4 w-4 text-yellow-600" />
              </div>
              <Badge variant="secondary" className="glass-badge text-xs">New</Badge>
            </div>
            <h4 className="font-display text-sm font-semibold text-primary-amber mb-2">Enhanced Live Streaming</h4>
            <p className="font-body text-xs text-text-primary/60">
              AI-powered real-time analytics with ML processing pipeline
            </p>
          </div>

          <div className="glass-widget p-5 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="glass-widget-icon p-2 rounded-lg bg-blue-50/50">
                <Globe className="h-4 w-4 text-blue-600" />
              </div>
              <Badge variant="secondary" className="glass-badge text-xs">AI</Badge>
            </div>
            <h4 className="font-display text-sm font-semibold text-primary-amber mb-2">Predictive Insights</h4>
            <p className="font-body text-xs text-text-primary/60">
              Live forecasting with confidence scoring
            </p>
          </div>

          <div className="glass-widget p-5 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="glass-widget-icon p-2 rounded-lg bg-green-50/50">
                <Server className="h-4 w-4 text-green-600" />
              </div>
              <Badge variant="secondary" className="glass-badge text-xs">Live</Badge>
            </div>
            <h4 className="font-display text-sm font-semibold text-primary-amber mb-2">System Intelligence</h4>
            <p className="font-body text-xs text-text-primary/60">
              Real-time system health monitoring
            </p>
          </div>

          <div className="glass-widget p-5 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="glass-widget-icon p-2 rounded-lg bg-purple-50/50">
                <Users className="h-4 w-4 text-purple-600" />
              </div>
            </div>
            <h4 className="font-display text-sm font-semibold text-primary-amber mb-2">Role-Based Analytics</h4>
            <p className="font-body text-xs text-text-primary/60">
              Personalized dashboards for all roles
            </p>
          </div>

          <div className="glass-widget p-5 content-reveal hover:glass-hover-effect transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <div className="glass-widget-icon p-2 rounded-lg bg-amber-50/50">
                <TrendingUp className="h-4 w-4 text-amber-600" />
              </div>
            </div>
            <h4 className="font-display text-sm font-semibold text-primary-amber mb-2">Competitive Edge</h4>
            <p className="font-body text-xs text-text-primary/60">
              Advanced analytics for premium tiers
            </p>
          </div>
        </div>

        {/* Enhanced Tabs with Glassmorphic Styling */}
        <Tabs defaultValue={isPlatformOwner ? "platform" : isPublisher ? "publisher" : isSelfPublisher ? "self-publisher" : isAuthor ? "author" : "reader"} className="space-y-6 sm:space-y-8">
          <TabsList className="glass-card grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 h-auto p-1">
          {isPlatformOwner && (
            <TabsTrigger value="platform" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
              Platform Owner
            </TabsTrigger>
          )}
          {(isPublisher || isPlatformOwner) && (
            <TabsTrigger value="publisher" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
              Publisher
            </TabsTrigger>
          )}
          {(isSelfPublisher || isPlatformOwner || isPublisher) && (
            <TabsTrigger value="self-publisher" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
              Self-Publisher
            </TabsTrigger>
          )}
          <TabsTrigger value="author" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
            Author
          </TabsTrigger>
          <TabsTrigger value="reader" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
            Reader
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
    </div>
  );
}