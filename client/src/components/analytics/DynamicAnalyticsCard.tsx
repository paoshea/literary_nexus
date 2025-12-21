import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Users, 
  BookOpen, 
  DollarSign, 
  Database,
  Wifi,
  WifiOff,
  RefreshCw,
  Eye,
  MousePointer,
  Clock,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type MetricType = 
  | 'live-count' 
  | 'trend-percentage' 
  | 'performance-gauge' 
  | 'status-indicator'
  | 'progress-tracker'
  | 'currency-amount'
  | 'time-duration';

export type MetricSize = 'small' | 'medium' | 'large';
export type MetricStatus = 'success' | 'warning' | 'error' | 'info' | 'neutral';

export interface DynamicMetric {
  id: string;
  title: string;
  value: number | string;
  type: MetricType;
  status?: MetricStatus;
  trend?: {
    direction: 'up' | 'down' | 'stable';
    percentage: number;
    period: string;
  };
  target?: number;
  unit?: string;
  prefix?: string;
  suffix?: string;
  description?: string;
  lastUpdated?: Date;
  isLoading?: boolean;
  isLive?: boolean;
}

export interface DynamicAnalyticsCardProps {
  metric: DynamicMetric;
  size?: MetricSize;
  isExpandable?: boolean;
  refreshable?: boolean;
  onRefresh?: () => void;
  onExpand?: () => void;
  className?: string;
}

const getStatusColor = (status: MetricStatus) => {
  switch (status) {
    case 'success': return 'text-green-600 dark:text-green-400';
    case 'warning': return 'text-yellow-600 dark:text-yellow-400';
    case 'error': return 'text-red-600 dark:text-red-400';
    case 'info': return 'text-blue-600 dark:text-blue-400';
    default: return 'text-gray-600 dark:text-gray-400';
  }
};

const getStatusBg = (status: MetricStatus) => {
  switch (status) {
    case 'success': return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
    case 'warning': return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
    case 'error': return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
    case 'info': return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';
    default: return '';
  }
};

const getTrendIcon = (direction: 'up' | 'down' | 'stable') => {
  switch (direction) {
    case 'up': return <TrendingUp className="h-3 w-3" />;
    case 'down': return <TrendingDown className="h-3 w-3" />;
    default: return <Activity className="h-3 w-3" />;
  }
};

const getTrendColor = (direction: 'up' | 'down' | 'stable') => {
  switch (direction) {
    case 'up': return 'text-green-600 dark:text-green-400';
    case 'down': return 'text-red-600 dark:text-red-400';
    default: return 'text-gray-600 dark:text-gray-400';
  }
};

const formatValue = (metric: DynamicMetric): string => {
  const { value, type, prefix = '', suffix = '', unit = '' } = metric;
  
  switch (type) {
    case 'currency-amount':
      return `${prefix}$${typeof value === 'number' ? value.toLocaleString() : value}${suffix}`;
    case 'live-count':
      return `${prefix}${typeof value === 'number' ? value.toLocaleString() : value}${unit}${suffix}`;
    case 'trend-percentage':
      return `${prefix}${value}%${suffix}`;
    case 'performance-gauge':
      return `${prefix}${value}${unit}${suffix}`;
    case 'time-duration':
      return `${prefix}${value}${unit || 's'}${suffix}`;
    default:
      return `${prefix}${value}${unit}${suffix}`;
  }
};

const getCardSize = (size: MetricSize) => {
  switch (size) {
    case 'small': return 'p-3';
    case 'large': return 'p-6';
    default: return 'p-4';
  }
};

const getValueSize = (size: MetricSize) => {
  switch (size) {
    case 'small': return 'text-lg font-semibold';
    case 'large': return 'text-3xl font-bold';
    default: return 'text-2xl font-bold';
  }
};

export default function DynamicAnalyticsCard({
  metric,
  size = 'medium',
  isExpandable = false,
  refreshable = false,
  onRefresh,
  onExpand,
  className
}: DynamicAnalyticsCardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(() => 
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    // Set initial state from navigator.onLine
    setIsOnline(navigator.onLine);
    
    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Also check periodically for live metrics
    let interval: NodeJS.Timeout | undefined;
    if (metric.isLive) {
      interval = setInterval(() => {
        setIsOnline(navigator.onLine);
      }, 5000);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (interval) clearInterval(interval);
    };
  }, [metric.isLive]);

  const handleRefresh = async () => {
    if (!onRefresh || isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const getProgressValue = (): number => {
    if (metric.type === 'performance-gauge' && metric.target) {
      const value = typeof metric.value === 'number' ? metric.value : parseFloat(metric.value.toString());
      return Math.min((value / metric.target) * 100, 100);
    }
    if (metric.type === 'progress-tracker' && metric.target) {
      const value = typeof metric.value === 'number' ? metric.value : parseFloat(metric.value.toString());
      return Math.min((value / metric.target) * 100, 100);
    }
    return 0;
  };

  return (
    <Card 
      className={cn(
        'transition-all duration-200 hover:shadow-md',
        metric.status && getStatusBg(metric.status),
        isExpandable && 'cursor-pointer hover:scale-[1.02]',
        className
      )}
      onClick={isExpandable ? onExpand : undefined}
    >
      <CardHeader className={cn('flex flex-row items-center justify-between space-y-0 pb-2', getCardSize(size))}>
        <CardTitle className={cn(
          'font-medium',
          size === 'small' ? 'text-xs' : size === 'large' ? 'text-lg' : 'text-sm'
        )}>
          {metric.title}
        </CardTitle>
        
        <div className="flex items-center gap-1">
          {/* Live indicator */}
          {metric.isLive && (
            <div className={cn(
              'flex items-center gap-1',
              isOnline ? 'text-green-500' : 'text-red-500'
            )}>
              {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {size !== 'small' && (
                <span className="text-xs">
                  {isOnline ? 'Live' : 'Offline'}
                </span>
              )}
            </div>
          )}
          
          {/* Refresh button */}
          {refreshable && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={(e) => {
                e.stopPropagation();
                handleRefresh();
              }}
              disabled={isRefreshing}
            >
              <RefreshCw className={cn('h-3 w-3', isRefreshing && 'animate-spin')} />
            </Button>
          )}
          
          {/* Expand indicator */}
          {isExpandable && (
            <Eye className="h-3 w-3 text-muted-foreground" />
          )}
          
          {/* Status indicator */}
          {metric.status && (
            <div className={cn('h-2 w-2 rounded-full', 
              metric.status === 'success' && 'bg-green-500',
              metric.status === 'warning' && 'bg-yellow-500',
              metric.status === 'error' && 'bg-red-500',
              metric.status === 'info' && 'bg-blue-500'
            )} />
          )}
        </div>
      </CardHeader>
      
      <CardContent className={cn(getCardSize(size), 'pt-0')}>
        <div className="space-y-2">
          {/* Main value */}
          <div className={cn(
            getValueSize(size),
            metric.status && getStatusColor(metric.status)
          )}>
            {metric.isLoading ? (
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading...</span>
              </div>
            ) : (
              formatValue(metric)
            )}
          </div>
          
          {/* Progress bar for performance and progress metrics */}
          {(metric.type === 'performance-gauge' || metric.type === 'progress-tracker') && metric.target && (
            <div className="space-y-1">
              <Progress 
                value={getProgressValue()} 
                className={cn(
                  'h-2',
                  metric.status === 'success' && '[&>div]:bg-green-500',
                  metric.status === 'warning' && '[&>div]:bg-yellow-500',
                  metric.status === 'error' && '[&>div]:bg-red-500'
                )}
              />
              {size !== 'small' && (
                <div className="text-xs text-muted-foreground">
                  Target: {metric.prefix}{metric.target.toLocaleString()}{metric.unit}{metric.suffix}
                </div>
              )}
            </div>
          )}
          
          {/* Trend indicator */}
          {metric.trend && size !== 'small' && (
            <div className={cn(
              'flex items-center gap-1 text-xs',
              getTrendColor(metric.trend.direction)
            )}>
              {getTrendIcon(metric.trend.direction)}
              <span>
                {metric.trend.percentage > 0 ? '+' : ''}{metric.trend.percentage}%
              </span>
              <span className="text-muted-foreground">
                vs {metric.trend.period}
              </span>
            </div>
          )}
          
          {/* Description */}
          {metric.description && size !== 'small' && (
            <p className="text-xs text-muted-foreground">
              {metric.description}
            </p>
          )}
          
          {/* Last updated */}
          {metric.lastUpdated && size === 'large' && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                Updated {metric.lastUpdated.toLocaleTimeString()}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Preset metric configurations for common use cases
export const MetricPresets = {
  liveUsers: (count: number, trend?: number): DynamicMetric => ({
    id: 'live-users',
    title: 'Users Online',
    value: count,
    type: 'live-count',
    status: 'success',
    isLive: true,
    trend: trend ? {
      direction: trend > 0 ? 'up' : trend < 0 ? 'down' : 'stable',
      percentage: Math.abs(trend),
      period: 'last hour'
    } : undefined,
    description: 'Currently active users'
  }),

  dailyRevenue: (amount: number, target: number, trend?: number): DynamicMetric => ({
    id: 'daily-revenue',
    title: 'Revenue Today',
    value: amount,
    type: 'currency-amount',
    status: amount >= target * 0.8 ? 'success' : 'warning',
    target,
    trend: trend ? {
      direction: trend > 0 ? 'up' : trend < 0 ? 'down' : 'stable',
      percentage: Math.abs(trend),
      period: 'yesterday'
    } : undefined
  }),

  dbPerformance: (responseTime: number): DynamicMetric => ({
    id: 'db-performance',
    title: 'Database Response',
    value: responseTime,
    type: 'performance-gauge',
    unit: 'ms',
    target: 100,
    status: responseTime < 50 ? 'success' : responseTime < 100 ? 'warning' : 'error',
    isLive: true,
    description: 'Average query response time'
  }),

  contentCreation: (count: number, target: number): DynamicMetric => ({
    id: 'content-creation',
    title: 'Books Created Today',
    value: count,
    type: 'progress-tracker',
    target,
    status: count >= target ? 'success' : count >= target * 0.7 ? 'warning' : 'info',
    description: `${count}/${target} daily goal`
  })
};