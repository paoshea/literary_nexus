import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  Users, 
  TrendingUp, 
  DollarSign, 
  BarChart3, 
  Zap,
  Globe,
  Server,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Line, LineChart, Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface RealTimeMetrics {
  timestamp: string;
  platform?: {
    activeUsers: number;
    totalUsers: number;
    totalBooks: number;
    totalChapters: number;
    realtimeRevenue: number;
    systemHealth: {
      status: 'healthy' | 'warning' | 'critical';
      uptime: number;
      responseTime: number;
      errorRate: number;
    };
    liveMetrics: {
      cpuUsage: number;
      memoryUsage: number;
      activeConnections: number;
      requestsPerMinute: number;
      dataProcessingRate: number;
    };
    userActivity: {
      signupsToday: number;
      activeWritingSessions: number;
      booksCreatedToday: number;
      notificationsSent: number;
    };
  };
  predictions?: {
    revenue: {
      next30Days: number;
      confidence: number;
      trend: 'increasing' | 'stable' | 'decreasing';
    };
    users: {
      nextWeek: number;
      confidence: number;
      growth: number;
    };
    engagement: {
      predicted: number;
      current: number;
      changePercent: number;
    };
  };
}

interface ConnectionStatus {
  isConnected: boolean;
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  lastUpdate: Date | null;
  reconnectAttempts: number;
}

interface EnhancedRealTimeDashboardProps {
  dashboardType: 'platform-owner' | 'publisher' | 'self-publisher' | 'author' | 'reader';
  className?: string;
}

export function EnhancedRealTimeDashboard({ dashboardType, className }: EnhancedRealTimeDashboardProps) {
  const { user, isAuthenticated } = useAuth();
  const [metrics, setMetrics] = useState<RealTimeMetrics | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    isConnected: false,
    status: 'disconnected',
    lastUpdate: null,
    reconnectAttempts: 0
  });
  const [historicalData, setHistoricalData] = useState<any[]>([]);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const maxReconnectAttempts = 5;

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      connectWebSocket();
    }

    return () => {
      disconnect();
    };
  }, [isAuthenticated, user?.id, dashboardType]);

  const connectWebSocket = () => {
    if (!user?.id) return;

    setConnectionStatus(prev => ({ ...prev, status: 'connecting' }));

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/analytics-ws`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionStatus(prev => ({ 
          ...prev, 
          isConnected: true, 
          status: 'connected',
          reconnectAttempts: 0
        }));

        // Authenticate and subscribe
        ws.send(JSON.stringify({
          type: 'authenticate',
          userId: user.id,
          subscriptionTier: user.subscriptionTier || 'free',
          dashboardType
        }));
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          if (message.type === 'connected') {
            console.log('Enhanced real-time analytics connected:', message);
          } else if (message.type === 'real-time-analytics') {
            const newMetrics = message.data as RealTimeMetrics;
            setMetrics(newMetrics);
            setConnectionStatus(prev => ({ 
              ...prev, 
              lastUpdate: new Date(message.timestamp)
            }));

            // Add to historical data for charts
            setHistoricalData(prev => {
              const newData = [...prev, {
                time: new Date(message.timestamp).toLocaleTimeString(),
                activeUsers: newMetrics.platform?.activeUsers || 0,
                revenue: newMetrics.platform?.realtimeRevenue || 0,
                cpuUsage: newMetrics.platform?.liveMetrics?.cpuUsage || 0,
                memoryUsage: newMetrics.platform?.liveMetrics?.memoryUsage || 0
              }].slice(-20); // Keep last 20 data points
              return newData;
            });
          }
        } catch (error) {
          console.error('Error processing WebSocket message:', error);
        }
      };

      ws.onclose = () => {
        setConnectionStatus(prev => ({ 
          ...prev, 
          isConnected: false, 
          status: 'disconnected'
        }));
        
        // Attempt reconnection
        if (connectionStatus.reconnectAttempts < maxReconnectAttempts) {
          reconnectTimeoutRef.current = setTimeout(() => {
            setConnectionStatus(prev => ({ 
              ...prev, 
              reconnectAttempts: prev.reconnectAttempts + 1
            }));
            connectWebSocket();
          }, 3000);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionStatus(prev => ({ 
          ...prev, 
          status: 'error'
        }));
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setConnectionStatus(prev => ({ 
        ...prev, 
        status: 'error'
      }));
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus.status) {
      case 'connected':
        return <Wifi className="h-4 w-4 text-green-500" />;
      case 'connecting':
        return <Activity className="h-4 w-4 text-yellow-500 animate-pulse" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <WifiOff className="h-4 w-4 text-gray-400" />;
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (!isAuthenticated) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Authentication Required</CardTitle>
          <CardDescription>Please log in to access real-time analytics</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Connection Status */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Real-Time Connection Status</CardTitle>
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              <Badge variant={connectionStatus.isConnected ? 'default' : 'secondary'}>
                {connectionStatus.status}
              </Badge>
            </div>
          </div>
          {connectionStatus.lastUpdate && (
            <CardDescription className="text-xs">
              Last update: {connectionStatus.lastUpdate.toLocaleTimeString()}
            </CardDescription>
          )}
        </CardHeader>
        {!connectionStatus.isConnected && (
          <CardContent>
            <Button onClick={connectWebSocket} size="sm" className="w-full">
              Reconnect
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Main Metrics */}
      {metrics?.platform && (
        <>
          {/* Key Performance Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(metrics.platform.activeUsers)}</div>
                <p className="text-xs text-muted-foreground">
                  of {formatNumber(metrics.platform.totalUsers)} total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(metrics.platform.realtimeRevenue)}</div>
                {metrics.predictions?.revenue && (
                  <p className="text-xs text-muted-foreground">
                    Next 30d: {formatCurrency(metrics.predictions.revenue.next30Days)}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Books</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(metrics.platform.totalBooks)}</div>
                <p className="text-xs text-muted-foreground">
                  {formatNumber(metrics.platform.totalChapters)} chapters
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Health</CardTitle>
                <Server className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium capitalize">{metrics.platform.systemHealth.status}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {Math.round(metrics.platform.systemHealth.responseTime)}ms response
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Live System Metrics */}
          {dashboardType === 'platform-owner' && metrics.platform.liveMetrics && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">System Performance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm">
                      <span>CPU Usage</span>
                      <span>{Math.round(metrics.platform.liveMetrics.cpuUsage)}%</span>
                    </div>
                    <Progress value={metrics.platform.liveMetrics.cpuUsage} className="mt-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm">
                      <span>Memory Usage</span>
                      <span>{Math.round(metrics.platform.liveMetrics.memoryUsage)}%</span>
                    </div>
                    <Progress value={metrics.platform.liveMetrics.memoryUsage} className="mt-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="text-sm text-muted-foreground">Connections</div>
                      <div className="text-lg font-semibold">{metrics.platform.liveMetrics.activeConnections}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Requests/min</div>
                      <div className="text-lg font-semibold">{formatNumber(metrics.platform.liveMetrics.requestsPerMinute)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Real-Time Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Signups Today</div>
                      <div className="text-2xl font-bold">{metrics.platform.userActivity.signupsToday}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Writing Sessions</div>
                      <div className="text-2xl font-bold">{metrics.platform.userActivity.activeWritingSessions}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Books Created</div>
                      <div className="text-2xl font-bold">{metrics.platform.userActivity.booksCreatedToday}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Notifications</div>
                      <div className="text-2xl font-bold">{metrics.platform.userActivity.notificationsSent}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Historical Charts */}
          {historicalData.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Active Users Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={historicalData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="activeUsers" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">System Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={historicalData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="cpuUsage" fill="#8884d8" name="CPU %" />
                      <Bar dataKey="memoryUsage" fill="#82ca9d" name="Memory %" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {/* AI Predictions */}
          {metrics.predictions && (dashboardType === 'platform-owner' || dashboardType === 'publisher') && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">AI-Powered Predictions</CardTitle>
                <CardDescription>
                  Live forecasting using enhanced predictive analytics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Revenue (Next 30 Days)</div>
                    <div className="text-xl font-bold">{formatCurrency(metrics.predictions.revenue.next30Days)}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {Math.round(metrics.predictions.revenue.confidence * 100)}% confidence
                      </Badge>
                      <TrendingUp className={`h-3 w-3 ${
                        metrics.predictions.revenue.trend === 'increasing' ? 'text-green-500' : 
                        metrics.predictions.revenue.trend === 'decreasing' ? 'text-red-500' : 'text-gray-500'
                      }`} />
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">New Users (Next Week)</div>
                    <div className="text-xl font-bold">{formatNumber(metrics.predictions.users.nextWeek)}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {Math.round(metrics.predictions.users.confidence * 100)}% confidence
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Engagement</div>
                    <div className="text-xl font-bold">{formatNumber(metrics.predictions.engagement.predicted)}</div>
                    <div className="text-xs text-green-600 mt-1">
                      +{metrics.predictions.engagement.changePercent.toFixed(1)}% vs current
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* No Data State */}
      {!metrics && connectionStatus.isConnected && (
        <Card>
          <CardContent className="text-center py-8">
            <Activity className="h-8 w-8 mx-auto text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground mt-2">Waiting for real-time data...</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}