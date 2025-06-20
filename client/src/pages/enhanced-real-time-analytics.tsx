import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { EnhancedRealTimeDashboard } from '@/components/enhanced-real-time-dashboard';
import { 
  Activity, 
  Zap, 
  Globe, 
  Server, 
  TrendingUp, 
  BarChart3, 
  Users, 
  DollarSign,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function EnhancedRealTimeAnalytics() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [analyticsHealth, setAnalyticsHealth] = useState<any>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<any>(null);

  useEffect(() => {
    if (isAuthenticated) {
      checkAnalyticsHealth();
      checkSubscriptionStatus();
    }
  }, [isAuthenticated]);

  const checkAnalyticsHealth = async () => {
    try {
      const response = await fetch('/api/real-time-analytics/health');
      const data = await response.json();
      setAnalyticsHealth(data);
    } catch (error) {
      console.error('Error checking analytics health:', error);
    }
  };

  const checkSubscriptionStatus = async () => {
    try {
      const response = await fetch('/api/real-time-analytics/subscription-status');
      const data = await response.json();
      setSubscriptionStatus(data);
    } catch (error) {
      console.error('Error checking subscription status:', error);
    }
  };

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
            <CardDescription>Please log in to access enhanced real-time analytics</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Determine user role for appropriate analytics
  const isPlatformOwner = user?.platformRole === 'platform_owner';
  const isPublisher = user?.subscriptionTier === 'publisher';
  const isSelfPublisher = user?.subscriptionTier === 'self_publisher';
  const isAuthor = user?.subscriptionTier === 'author';
  const subscriptionTier = user?.subscriptionTier || 'free';

  return (
    <div className="container mx-auto px-3 sm:px-6 py-4 sm:py-8 max-w-7xl">
      <div className="mb-4 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold flex items-center gap-2">
            <Activity className="h-6 w-6 sm:h-8 sm:w-8" />
            <span className="truncate">Enhanced Real-Time Analytics</span>
          </h1>
          {analyticsHealth && (
            <Badge variant={analyticsHealth.status === 'healthy' ? 'default' : 'destructive'}>
              {analyticsHealth.status === 'healthy' ? (
                <CheckCircle className="h-3 w-3 mr-1" />
              ) : (
                <AlertCircle className="h-3 w-3 mr-1" />
              )}
              System {analyticsHealth.status}
            </Badge>
          )}
        </div>
        <p className="text-xs sm:text-sm lg:text-base text-muted-foreground mt-1 sm:mt-2">
          AI-powered live analytics with ML processing pipeline and predictive insights
        </p>
      </div>

      {/* System Status */}
      {analyticsHealth && (
        <Alert className="mb-6">
          <Server className="h-4 w-4" />
          <AlertDescription>
            Real-time analytics engine operational with {analyticsHealth.activeConnections} active connections. 
            Last update: {analyticsHealth.lastMetricsUpdate ? new Date(analyticsHealth.lastMetricsUpdate).toLocaleTimeString() : 'Never'}
            {analyticsHealth.status === 'degraded' && ' - Some features may be limited.'}
          </AlertDescription>
        </Alert>
      )}

      {/* Enhanced Feature Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ML Integration</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Real-time analytics powered by enhanced predictive service with 5-second updates
            </div>
            <Badge variant="outline" className="mt-2 text-xs">Live ML Processing</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predictive Insights</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              AI-powered forecasting with confidence scoring and trend analysis
            </div>
            <Badge variant="outline" className="mt-2 text-xs">AI Predictions</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Intelligence</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Live system monitoring with performance optimization and health tracking
            </div>
            <Badge variant="outline" className="mt-2 text-xs">Real-Time Monitoring</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tier Access</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground">
              Role-based analytics filtering with subscription tier optimization
            </div>
            <Badge variant="outline" className="mt-2 text-xs capitalize">{subscriptionTier} Tier</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue={isPlatformOwner ? "platform-owner" : isPublisher ? "publisher" : isSelfPublisher ? "self-publisher" : isAuthor ? "author" : "reader"} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
          {isPlatformOwner && (
            <TabsTrigger value="platform-owner" className="text-xs">Platform Owner</TabsTrigger>
          )}
          {(isPlatformOwner || isPublisher) && (
            <TabsTrigger value="publisher" className="text-xs">Publisher</TabsTrigger>
          )}
          {(isPlatformOwner || isPublisher || isSelfPublisher) && (
            <TabsTrigger value="self-publisher" className="text-xs">Self-Publisher</TabsTrigger>
          )}
          {(isPlatformOwner || isPublisher || isSelfPublisher || isAuthor) && (
            <TabsTrigger value="author" className="text-xs">Author</TabsTrigger>
          )}
          <TabsTrigger value="reader" className="text-xs">Reader</TabsTrigger>
        </TabsList>

        {isPlatformOwner && (
          <TabsContent value="platform-owner" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Platform Owner Real-Time Intelligence
                </CardTitle>
                <CardDescription>
                  Complete platform oversight with AI-powered predictions, system health monitoring, and real-time performance analytics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EnhancedRealTimeDashboard 
                  dashboardType="platform-owner" 
                  className="w-full"
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {(isPlatformOwner || isPublisher) && (
          <TabsContent value="publisher" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Publisher Business Intelligence
                </CardTitle>
                <CardDescription>
                  Advanced publisher analytics with revenue forecasting, author management insights, and marketplace performance tracking
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EnhancedRealTimeDashboard 
                  dashboardType="publisher" 
                  className="w-full"
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {(isPlatformOwner || isPublisher || isSelfPublisher) && (
          <TabsContent value="self-publisher" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Self-Publisher Market Analytics
                </CardTitle>
                <CardDescription>
                  Business-focused analytics with sales forecasting, market positioning, and revenue optimization insights
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EnhancedRealTimeDashboard 
                  dashboardType="self-publisher" 
                  className="w-full"
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {(isPlatformOwner || isPublisher || isSelfPublisher || isAuthor) && (
          <TabsContent value="author" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Author Performance Dashboard
                </CardTitle>
                <CardDescription>
                  Writing-focused analytics with real-time engagement tracking, progress monitoring, and reader interaction insights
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
        )}

        <TabsContent value="reader" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Reader Activity Dashboard
              </CardTitle>
              <CardDescription>
                Personal reading analytics with progress tracking, community engagement, and reading habit insights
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

      {/* System Controls */}
      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        <Button 
          onClick={checkAnalyticsHealth}
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
        >
          <Activity className="h-4 w-4" />
          Refresh Health Status
        </Button>
        <Button 
          onClick={checkSubscriptionStatus}
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
        >
          <Server className="h-4 w-4" />
          Check Connection Status
        </Button>
      </div>
    </div>
  );
}