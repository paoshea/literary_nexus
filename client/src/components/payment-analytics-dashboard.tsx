import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Target,
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';

interface RevenueMetrics {
  totalRevenue: number;
  monthlyRecurringRevenue: number;
  averageRevenuePerUser: number;
  churnRate: number;
  lifetimeValue: number;
  conversionRate: number;
  retentionRate: number;
}

interface RevenueData {
  month: string;
  revenue: number;
  subscriptions: number;
  churn: number;
  newSubscribers: number;
}

interface TierBreakdown {
  tier: string;
  subscribers: number;
  revenue: number;
  percentage: number;
  color: string;
}

interface PaymentInsight {
  type: 'success' | 'warning' | 'error';
  title: string;
  description: string;
  action?: string;
  value?: number;
}

interface FailedPayment {
  id: string;
  userId: string;
  userEmail: string;
  amount: number;
  tier: string;
  failureReason: string;
  attempts: number;
  nextRetry: string;
  status: 'pending' | 'retrying' | 'abandoned';
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];

export default function PaymentAnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  // Fetch payment analytics data
  const { data: metrics, isLoading: metricsLoading } = useQuery<RevenueMetrics>({
    queryKey: ['/api/payment-analytics/metrics', timeRange],
  });

  const { data: revenueData = [], isLoading: revenueLoading } = useQuery<RevenueData[]>({
    queryKey: ['/api/payment-analytics/revenue-trends', timeRange],
  });

  const { data: tierBreakdown = [], isLoading: tierLoading } = useQuery<TierBreakdown[]>({
    queryKey: ['/api/payment-analytics/tier-breakdown', timeRange],
  });

  const { data: insights = [], isLoading: insightsLoading } = useQuery<PaymentInsight[]>({
    queryKey: ['/api/payment-analytics/insights', timeRange],
  });

  const { data: failedPayments = [], isLoading: failedLoading } = useQuery<FailedPayment[]>({
    queryKey: ['/api/payment-analytics/failed-payments'],
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'error':
        return <ArrowDownRight className="h-4 w-4 text-red-600" />;
      default:
        return <TrendingUp className="h-4 w-4 text-blue-600" />;
    }
  };

  if (metricsLoading || revenueLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Payment Analytics</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Revenue insights and optimization opportunities
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {(['7d', '30d', '90d', '1y'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range === '7d' && '7 Days'}
              {range === '30d' && '30 Days'}
              {range === '90d' && '90 Days'}
              {range === '1y' && '1 Year'}
            </Button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
            <DollarSign className="h-4 w-4 ml-auto text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(metrics?.monthlyRecurringRevenue || 0)}
            </div>
            <div className="flex items-center text-sm text-green-600 mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              +12.5% from last period
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Revenue Per User</CardTitle>
            <Users className="h-4 w-4 ml-auto text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(metrics?.averageRevenuePerUser || 0)}
            </div>
            <div className="flex items-center text-sm text-blue-600 mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              +8.3% from last period
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Lifetime Value</CardTitle>
            <Target className="h-4 w-4 ml-auto text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(metrics?.lifetimeValue || 0)}
            </div>
            <div className="flex items-center text-sm text-purple-600 mt-1">
              <ArrowUpRight className="h-3 w-3 mr-1" />
              +15.7% from last period
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <TrendingDown className="h-4 w-4 ml-auto text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPercentage(metrics?.churnRate || 0)}
            </div>
            <div className="flex items-center text-sm text-green-600 mt-1">
              <ArrowDownRight className="h-3 w-3 mr-1" />
              -2.1% from last period
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="revenue" className="w-full">
        <TabsList>
          <TabsTrigger value="revenue">Revenue Trends</TabsTrigger>
          <TabsTrigger value="tiers">Tier Analysis</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
          <TabsTrigger value="recovery">Failed Payments</TabsTrigger>
        </TabsList>

        {/* Revenue Trends Tab */}
        <TabsContent value="revenue" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Growth</CardTitle>
              <CardDescription>Monthly recurring revenue and subscription trends</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'revenue' ? formatCurrency(value as number) : value,
                      name === 'revenue' ? 'Revenue' : 'Subscriptions'
                    ]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#3B82F6" 
                    fill="#3B82F6" 
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="newSubscribers" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      name="New Subscribers"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="churn" 
                      stroke="#EF4444" 
                      strokeWidth={2}
                      name="Churn"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Key Performance Indicators</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Conversion Rate</span>
                    <span>{formatPercentage(metrics?.conversionRate || 0)}</span>
                  </div>
                  <Progress value={(metrics?.conversionRate || 0) * 100} className="h-2" />
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Retention Rate</span>
                    <span>{formatPercentage(metrics?.retentionRate || 0)}</span>
                  </div>
                  <Progress value={(metrics?.retentionRate || 0) * 100} className="h-2" />
                </div>
                
                <div className="pt-2 border-t">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <p>Total Revenue: <span className="font-semibold">{formatCurrency(metrics?.totalRevenue || 0)}</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tier Analysis Tab */}
        <TabsContent value="tiers" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue by Tier</CardTitle>
                <CardDescription>Distribution of revenue across subscription tiers</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={tierBreakdown}
                      dataKey="revenue"
                      nameKey="tier"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                    >
                      {tierBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tier Performance</CardTitle>
                <CardDescription>Subscriber count and revenue by tier</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {tierBreakdown.map((tier, index) => (
                  <div key={tier.tier} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="font-medium capitalize">{tier.tier}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{formatCurrency(tier.revenue)}</div>
                        <div className="text-sm text-gray-500">{tier.subscribers} subscribers</div>
                      </div>
                    </div>
                    <Progress value={tier.percentage} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-4">
          {insights.map((insight, index) => (
            <Alert key={index} className={`border-l-4 ${
              insight.type === 'success' ? 'border-l-green-500 bg-green-50 dark:bg-green-900/20' :
              insight.type === 'warning' ? 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' :
              'border-l-red-500 bg-red-50 dark:bg-red-900/20'
            }`}>
              {getInsightIcon(insight.type)}
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{insight.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {insight.description}
                    </p>
                  </div>
                  {insight.value && (
                    <div className="text-right">
                      <div className="font-bold text-lg">
                        {insight.title.includes('Revenue') ? formatCurrency(insight.value) : 
                         insight.title.includes('%') ? formatPercentage(insight.value / 100) : 
                         insight.value}
                      </div>
                    </div>
                  )}
                </div>
                {insight.action && (
                  <Button size="sm" className="mt-3">
                    {insight.action}
                  </Button>
                )}
              </AlertDescription>
            </Alert>
          ))}
        </TabsContent>

        {/* Failed Payment Recovery Tab */}
        <TabsContent value="recovery" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                Failed Payment Recovery
              </CardTitle>
              <CardDescription>
                Manage failed payments and retry strategies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {failedPayments.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                    <p>No failed payments to recover</p>
                  </div>
                ) : (
                  failedPayments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <div className="font-medium">{payment.userEmail}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {formatCurrency(payment.amount)} - {payment.tier} tier
                        </div>
                        <div className="text-xs text-red-600">
                          {payment.failureReason} • {payment.attempts} attempts
                        </div>
                      </div>
                      <div className="text-right space-y-2">
                        <Badge variant={
                          payment.status === 'pending' ? 'secondary' :
                          payment.status === 'retrying' ? 'default' : 'destructive'
                        }>
                          {payment.status}
                        </Badge>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="h-3 w-3" />
                          Next retry: {new Date(payment.nextRetry).toLocaleDateString()}
                        </div>
                        <Button size="sm" variant="outline">
                          Retry Now
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}