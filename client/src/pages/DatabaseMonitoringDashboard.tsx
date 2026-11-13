import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Activity, Database, AlertTriangle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

interface HealthStatus {
  status: 'healthy' | 'warning' | 'critical';
  responseTime: string;
  timestamp: string;
  poolStats: {
    totalConnections: number;
    idleConnections: number;
    activeConnections: number;
    waitingCount: number;
  };
  issues: string[];
}

interface LiveMetrics {
  timestamp: string;
  response_time_ms: number;
  pool_stats: {
    total: number;
    active: number;
    idle: number;
    waiting: number;
    utilization_percent: number;
  };
  status: 'excellent' | 'good' | 'warning' | 'critical';
}

interface PerformanceReport {
  queryMetrics: Record<string, {
    averageTime: number;
    minTime: number;
    maxTime: number;
    count: number;
    recentTimes: number[];
  }>;
  recentSlowQueries: Array<{
    query: string;
    time: number;
    timestamp: string;
  }>;
  connectionMetrics: {
    totalConnections: number;
    activeConnections: number;
    idleConnections: number;
    waitingCount: number;
  };
  summary: {
    totalQueries: number;
    slowQueryCount: number;
    averageConnectionUtilization: number;
  };
}

interface DatabaseConfig {
  database_type: string;
  orm: string;
  connection_pool: {
    max_connections: number;
    min_connections: number;
    connection_timeout: string;
    idle_timeout: string;
    max_lifetime: string;
  };
  optimization_features: string[];
  monitoring: {
    health_checks: string;
    slow_query_threshold: string;
    cache_ttl: string;
  };
}

export default function DatabaseMonitoringDashboard() {
  return <DatabaseMonitoringPanel />;
}

export function DatabaseMonitoringPanel({ onDemand = false }: { onDemand?: boolean }) {
  const [healthData, setHealthData] = useState<HealthStatus | null>(null);
  const [liveMetrics, setLiveMetrics] = useState<LiveMetrics | null>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceReport | null>(null);
  const [configData, setConfigData] = useState<DatabaseConfig | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(!onDemand);

  const fetchData = async () => {
    setIsRefreshing(true);
    try {
      const [health, live, performance, config] = await Promise.all([
        fetch('/api/admin/database/health').then(r => r.json()).catch(() => null),
        fetch('/api/admin/database/metrics/live').then(r => r.json()).catch(() => null),
        fetch('/api/admin/database/performance').then(r => r.json()).catch(() => null),
        fetch('/api/admin/database/config').then(r => r.json()).catch(() => null)
      ]);

      setHealthData(health);
      setLiveMetrics(live);
      setPerformanceData(performance);
      setConfigData(config);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
    setIsRefreshing(false);
  };

  useEffect(() => {
    if (!onDemand) fetchData();
  }, [onDemand]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (autoRefresh && !onDemand) {
      interval = setInterval(fetchData, 5000); // Refresh every 5 seconds
    }
    return () => clearInterval(interval);
  }, [autoRefresh, onDemand]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'excellent':
      case 'good':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'critical':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'excellent':
      case 'good':
        return 'bg-green-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'critical':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Database className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold">Database Monitoring Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Real-time database performance and health tracking</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => setAutoRefresh(!autoRefresh)}
            disabled={onDemand}
            className={autoRefresh ? 'bg-green-50 border-green-200' : ''}
          >
            {autoRefresh ? 'Auto-refresh On' : 'Auto-refresh Off'}
          </Button>
          <Button onClick={fetchData} disabled={isRefreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Health Status */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Health Status</CardTitle>
            {healthData && getStatusIcon(healthData.status)}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">
              {healthData?.status || 'Loading...'}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Response: {healthData?.responseTime || 'N/A'}
            </p>
          </CardContent>
        </Card>

        {/* Connection Pool */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connection Pool</CardTitle>
            <Activity className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {liveMetrics?.pool_stats?.active ?? 0}/{liveMetrics?.pool_stats?.total ?? 20}
            </div>
            <Progress 
              value={liveMetrics?.pool_stats?.utilization_percent ?? 0} 
              className="mt-2"
            />
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              {liveMetrics?.pool_stats?.utilization_percent ?? 0}% utilized
            </p>
          </CardContent>
        </Card>

        {/* Response Time */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            {liveMetrics && getStatusIcon(liveMetrics.status)}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {liveMetrics?.response_time_ms || 0}ms
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Status: {liveMetrics?.status || 'Unknown'}
            </p>
          </CardContent>
        </Card>

        {/* Total Queries */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Queries</CardTitle>
            <Database className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {performanceData?.summary?.totalQueries ?? 0}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Slow: {performanceData?.summary?.slowQueryCount ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Issues */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Current Issues</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {healthData?.issues && healthData.issues.length > 0 ? (
              <div className="space-y-2">
                {healthData.issues.map((issue, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Badge variant={healthData.status === 'critical' ? 'destructive' : 'secondary'}>
                      {healthData.status}
                    </Badge>
                    <span className="text-sm">{issue}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span>No issues detected</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Database Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            {configData ? (
              <div className="space-y-3">
                <div>
                  <strong>Database:</strong> {configData.database_type ?? 'PostgreSQL'}
                </div>
                <div>
                  <strong>ORM:</strong> {configData.orm ?? 'Drizzle'}
                </div>
                <div>
                  <strong>Max Connections:</strong> {configData.connection_pool?.max_connections ?? 'N/A'}
                </div>
                <div>
                  <strong>Health Checks:</strong> {configData.monitoring?.health_checks ?? 'N/A'}
                </div>
                <div>
                  <strong>Slow Query Threshold:</strong> {configData.monitoring?.slow_query_threshold ?? 'N/A'}
                </div>
              </div>
            ) : (
              <p>Loading configuration...</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Slow Queries */}
      {performanceData?.recentSlowQueries && performanceData.recentSlowQueries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Slow Queries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {performanceData.recentSlowQueries.slice(0, 5).map((query, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <span className="font-mono text-sm">{query.query}</span>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">{query.time}ms</Badge>
                    <span className="text-xs text-gray-500">
                      {new Date(query.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Query Performance Metrics */}
      {performanceData?.queryMetrics && Object.keys(performanceData.queryMetrics).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Query Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(performanceData.queryMetrics).slice(0, 8).map(([queryName, metrics]) => (
                <div key={queryName} className="flex items-center justify-between p-3 border rounded">
                  <div>
                    <div className="font-semibold">{queryName}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Count: {metrics.count} | Avg: {metrics.averageTime}ms
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm">
                      Min: {metrics.minTime}ms | Max: {metrics.maxTime}ms
                    </div>
                    <div className={`text-xs px-2 py-1 rounded ${
                      metrics.averageTime > 200 ? 'bg-red-100 text-red-800' :
                      metrics.averageTime > 100 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {metrics.averageTime > 200 ? 'Slow' : 
                       metrics.averageTime > 100 ? 'Moderate' : 'Fast'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Last Updated */}
      <div className="text-center text-sm text-gray-500">
        Last updated: {healthData?.timestamp ? new Date(healthData.timestamp).toLocaleString() : 'Never'}
        {autoRefresh && <span className="ml-2">(Auto-refreshing every 5 seconds)</span>}
      </div>
    </div>
  );
}