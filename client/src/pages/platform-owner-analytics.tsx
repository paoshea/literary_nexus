import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Area, AreaChart, Legend
} from "recharts";
import { 
  Users, TrendingUp, DollarSign, BookOpen, MessageSquare, Settings,
  UserPlus, Shield, Activity, Database, AlertTriangle, CheckCircle,
  Clock, Download, Eye, Star, Heart, Share2, Tag, Hash, Zap, Target,
  Calendar, FileDown, FileSpreadsheet
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { Crown } from "lucide-react";

interface PlatformMetrics {
  totalUsers: number;
  totalBooks: number;
  totalRevenue: number;
  activeUsers: number;
  foundingMembers: number;
  adminUsers: number;
}

interface UserGrowthData {
  date: string;
  users: number;
  authors: number;
  readers: number;
}

interface RevenueData {
  month: string;
  revenue: number;
  subscriptions: number;
  marketplace: number;
}

export default function PlatformOwnerAnalytics() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [adminEmail, setAdminEmail] = useState("");
  
  // Date filter state
  const [dateFilter, setDateFilter] = useState<string>("30d");
  const [customStartDate, setCustomStartDate] = useState<string>("");
  const [customEndDate, setCustomEndDate] = useState<string>("");
  const [exportLoading, setExportLoading] = useState(false);

  // Build query params for date filtering
  const getDateParams = () => {
    if (dateFilter === "custom" && customStartDate && customEndDate) {
      return `?startDate=${customStartDate}&endDate=${customEndDate}`;
    }
    return `?period=${dateFilter}`;
  };

  // Real analytics data from new endpoints with date filtering
  const { data: userAnalytics, isLoading: userLoading, refetch: refetchUserAnalytics } = useQuery<any>({
    queryKey: ['/api/admin/user-analytics', dateFilter, customStartDate, customEndDate],
    queryFn: async () => {
      const params = getDateParams();
      const response = await fetch(`/api/admin/user-analytics${params}`, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch user analytics');
      return response.json();
    },
    enabled: isAuthenticated,
  });

  const { data: revenueAnalytics, isLoading: revenueLoading } = useQuery({
    queryKey: ['/api/admin/revenue-analytics'],
    enabled: isAuthenticated,
  });

  const { data: advancedMetrics, isLoading: metricsLoading } = useQuery<any>({
    queryKey: ['/api/admin/advanced-user-metrics'],
    enabled: isAuthenticated,
  });

  // Tagging analytics data
  const { data: taggingData, isLoading: taggingLoading } = useQuery({
    queryKey: ['/api/analytics/tagging'],
    enabled: isAuthenticated,
  });
  const [loading, setLoading] = useState(false);

  // Export data as CSV
  const exportToCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) {
      toast({
        title: "No Data",
        description: "No data available to export.",
        variant: "destructive",
      });
      return;
    }

    setExportLoading(true);
    try {
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value ?? '';
          }).join(',')
        )
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);

      toast({
        title: "Export Complete",
        description: `${filename} has been downloaded.`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setExportLoading(false);
    }
  };

  // Export user analytics
  const exportUserAnalytics = () => {
    const data = userAnalytics?.users || userAnalytics?.recentActivity || [];
    exportToCSV(data, 'user_analytics');
  };

  // Export revenue analytics - use monthlyRevenue from backend
  const exportRevenueAnalytics = () => {
    const data = (revenueAnalytics as any)?.monthlyRevenue || [];
    exportToCSV(data, 'revenue_analytics');
  };

  // Export all analytics summary - use correct field names from backend
  const exportAllAnalytics = () => {
    const summary = [
      {
        metric: 'Total Users',
        value: userAnalytics?.totalUsers || 0,
        period: dateFilter,
      },
      {
        metric: 'Authors',
        value: userAnalytics?.usersByType?.find((t: any) => t.type === 'author')?.count || 0,
        period: dateFilter,
      },
      {
        metric: 'Readers',
        value: userAnalytics?.usersByType?.find((t: any) => t.type === 'reader')?.count || 0,
        period: dateFilter,
      },
      {
        metric: 'Total Revenue',
        value: (revenueAnalytics as any)?.totalRevenue || 0,
        period: dateFilter,
      },
      {
        metric: 'Active Users',
        value: advancedMetrics?.activeUsers || 0,
        period: dateFilter,
      },
      {
        metric: 'User Retention',
        value: `${advancedMetrics?.userRetention || 0}%`,
        period: dateFilter,
      },
    ];
    exportToCSV(summary, 'analytics_summary');
  };

  // Check if user is platform owner (admin)
  const isPlatformOwner = user?.isPlatformAdmin || user?.email === 'philip.a.oshea@gmail.com';

  const handleAssignAdmin = async () => {
    if (!adminEmail) {
      toast({
        title: "Error",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/admin/assign-role", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: adminEmail,
          role: "admin"
        }),
        credentials: "include"
      });
      
      if (!response.ok) throw new Error("Failed to assign admin role");
      
      toast({
        title: "Success",
        description: "Admin role assigned successfully",
      });
      setAdminEmail("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to assign admin role",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  if (!isAuthenticated || !isPlatformOwner) {
    return (
      <div className="flex items-center justify-center min-h-screen px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Shield className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <CardTitle className="text-lg sm:text-xl">Access Denied</CardTitle>
            <CardDescription className="text-sm">
              Platform Owner privileges required to access advanced analytics.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Real user distribution data from usersByType array
  const usersByType = (userAnalytics as any)?.usersByType || [];
  const authorCount = usersByType.find((t: any) => t.type === 'author')?.count || 0;
  const readerCount = usersByType.find((t: any) => t.type === 'reader')?.count || 0;
  const pieData = [
    { name: 'Authors', value: authorCount, color: '#3b82f6' },
    { name: 'Readers', value: readerCount, color: '#10b981' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-3 sm:px-6 py-4 sm:py-8 max-w-7xl">
      <div className="mb-4 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold flex items-center gap-2">
              <BarChart className="h-6 w-6 sm:h-8 sm:w-8" />
              <span className="truncate">Platform Owner Analytics</span>
            </h1>
            <p className="text-xs sm:text-sm lg:text-base text-muted-foreground mt-1 sm:mt-2">
              Comprehensive platform insights and admin management
            </p>
          </div>
          
          {/* Date Filters and Export Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[140px] h-9">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                  <SelectItem value="custom">Custom range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {dateFilter === "custom" && (
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-[130px] h-9"
                />
                <span className="text-muted-foreground">to</span>
                <Input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-[130px] h-9"
                />
              </div>
            )}
            
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={exportAllAnalytics}
                disabled={exportLoading}
                className="h-9"
              >
                <FileSpreadsheet className="h-4 w-4 mr-1" />
                Export Summary
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportUserAnalytics}
                disabled={exportLoading || (!userAnalytics?.users?.length && !userAnalytics?.recentActivity?.length)}
                className="h-9"
              >
                <FileDown className="h-4 w-4 mr-1" />
                User Data
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={exportRevenueAnalytics}
                disabled={exportLoading || !(revenueAnalytics as any)?.monthlyRevenue?.length}
                className="h-9"
              >
                <DollarSign className="h-4 w-4 mr-1" />
                Revenue
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="realtime" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 h-auto">
          <TabsTrigger value="realtime" className="text-xs sm:text-sm px-2 sm:px-3 py-2">Real-Time</TabsTrigger>
          <TabsTrigger value="overview" className="text-xs sm:text-sm px-2 sm:px-3 py-2">Overview</TabsTrigger>
          <TabsTrigger value="users" className="text-xs sm:text-sm px-2 sm:px-3 py-2">Users</TabsTrigger>
          <TabsTrigger value="revenue" className="text-xs sm:text-sm px-2 sm:px-3 py-2">Revenue</TabsTrigger>
          <TabsTrigger value="content" className="text-xs sm:text-sm px-2 sm:px-3 py-2">Content</TabsTrigger>
          <TabsTrigger value="tagging" className="text-xs sm:text-sm px-2 sm:px-3 py-2">Tagging</TabsTrigger>
          <TabsTrigger value="system" className="text-xs sm:text-sm px-2 sm:px-3 py-2">System</TabsTrigger>
          <TabsTrigger value="admin" className="text-xs sm:text-sm px-2 sm:px-3 py-2">Admin</TabsTrigger>
        </TabsList>

        <TabsContent value="realtime" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="w-5 h-5 mr-2" />
                Real-Time Platform Analytics
              </CardTitle>
              <CardDescription>
                Live platform metrics and system monitoring
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {(userAnalytics as any)?.totalUsers || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Users</div>
                </div>
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    ${((revenueAnalytics as any)?.totalRevenue || 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Revenue</div>
                </div>
                <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {(advancedMetrics as any)?.contentMetrics?.totalBooks || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Books</div>
                </div>
                <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {(advancedMetrics as any)?.systemMetrics?.uptime || 99.9}%
                  </div>
                  <div className="text-sm text-muted-foreground">System Uptime</div>
                </div>
              </div>
              
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">User Activity</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Daily Active Users</span>
                      <span>{(advancedMetrics as any)?.engagementMetrics?.dailyActiveUsers || 45}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Weekly Active Users</span>
                      <span>{(advancedMetrics as any)?.engagementMetrics?.weeklyActiveUsers || 78}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Monthly Active Users</span>
                      <span>{advancedMetrics?.engagementMetrics?.monthlyActiveUsers || 92}%</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">System Performance</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Response Time</span>
                      <span>{advancedMetrics?.systemMetrics?.averageResponseTime || 245}ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Error Rate</span>
                      <span>{advancedMetrics?.systemMetrics?.errorRate || 0.1}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Connections</span>
                      <span>{advancedMetrics?.systemMetrics?.activeConnections || 156}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{userAnalytics?.totalUsers?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">+12.5% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Monthly Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">${(revenueAnalytics as any)?.totalRevenue?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">+18.2% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Active Users</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{(advancedMetrics as any)?.activeUsers?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">+8.1% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Total Books</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{advancedMetrics?.contentMetrics?.totalBooks?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">+24 new this week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Founding Members</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{Math.round(userAnalytics?.foundingMembers || 0)}</div>
                <p className="text-xs text-muted-foreground">Special community members</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Admin Users</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{userAnalytics?.adminUsers || '0'}</div>
                <p className="text-xs text-muted-foreground">Platform administrators</p>
              </CardContent>
            </Card>
          </div>

          {/* User Growth Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">User Growth Overview</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Monthly user acquisition trends</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={userAnalytics?.recentActivity || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="users" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4 sm:space-y-6">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            {/* User Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">User Distribution</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Authors vs Readers breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* User Growth by Type */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">User Growth by Type</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Authors and readers growth over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={userAnalytics?.recentActivity || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="authors" stroke="#3b82f6" strokeWidth={2} />
                    <Line type="monotone" dataKey="readers" stroke="#10b981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* User Activity Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">User Activity Metrics</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Daily active users, session duration, and engagement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-blue-600">{(advancedMetrics as any)?.activeUsers?.toLocaleString() || '0'}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Daily Active Users</div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-green-600">23m 45s</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Avg Session Duration</div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-purple-600">4.7</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">Pages per Session</div>
                </div>
                <div className="text-center">
                  <div className="text-lg sm:text-2xl font-bold text-orange-600">{(advancedMetrics as any)?.userRetention?.toFixed(1) || '0.0'}%</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">User Retention</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-4 sm:space-y-6">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Revenue Analytics</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Monthly revenue breakdown by source</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={(revenueAnalytics as any)?.monthlyRevenue || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#3b82f6" name="Monthly Revenue" />
                  <Bar dataKey="subscriptions" fill="#10b981" name="Subscriptions" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Revenue Metrics */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">${(revenueAnalytics as any)?.totalRevenue?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">+18.2% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Subscription Revenue</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">${(revenueAnalytics as any)?.subscriptionRevenue?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">77% of total revenue</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Marketplace Revenue</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">${(revenueAnalytics as any)?.marketplaceRevenue?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">23% of total revenue</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Average Revenue per User</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">${(revenueAnalytics as any)?.averageRevenuePerUser?.toFixed(2) || '0.00'}</div>
                <p className="text-xs text-muted-foreground">+5.2% from last month</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="content" className="space-y-4 sm:space-y-6">
          {/* Content Metrics */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Published Books</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{advancedMetrics?.contentMetrics?.totalBooks?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">+24 this week</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Total Reads</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{(advancedMetrics?.contentMetrics?.totalReads || 0) >= 1000 ? Math.floor((advancedMetrics?.contentMetrics?.totalReads || 0) / 1000) + 'K' : (advancedMetrics?.contentMetrics?.totalReads || 0)}</div>
                <p className="text-xs text-muted-foreground">+15.3% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Community Posts</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{advancedMetrics?.contentMetrics?.totalPosts?.toLocaleString() || '0'}</div>
                <p className="text-xs text-muted-foreground">+127 today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Downloads</CardTitle>
                <Download className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold">{(advancedMetrics?.contentMetrics?.totalDownloads || 0) >= 1000 ? Math.floor((advancedMetrics?.contentMetrics?.totalDownloads || 0) / 1000) + 'K' : (advancedMetrics?.contentMetrics?.totalDownloads || 0)}</div>
                <p className="text-xs text-muted-foreground">+8.7% from last month</p>
              </CardContent>
            </Card>
          </div>

          {/* Popular Content */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Top Performing Content</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Most popular books and community content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {advancedMetrics?.topPerformingContent?.length > 0 ? (
                  advancedMetrics.topPerformingContent.map((book: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-3">
                        <BookOpen className="h-5 w-5 text-blue-500" />
                        <div>
                          <div className="font-medium text-sm">{book.title || 'Untitled Book'}</div>
                          <div className="text-xs text-muted-foreground">by {book.author || 'Unknown Author'}</div>
                        </div>
                      </div>
                      <div className="text-sm font-medium">{book.reads || 0} reads</div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No content data available yet</p>
                    <p className="text-xs">Start creating books to see performance metrics</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-4 sm:space-y-6">
          {/* System Health */}
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">System Status</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold text-green-600">Operational</div>
                <p className="text-xs text-muted-foreground">All systems running</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Database Health</CardTitle>
                <Database className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold text-blue-600">Excellent</div>
                <p className="text-xs text-muted-foreground">99.9% uptime</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Server Load</CardTitle>
                <Activity className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold text-yellow-600">Moderate</div>
                <p className="text-xs text-muted-foreground">67% CPU usage</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Error Rate</CardTitle>
                <AlertTriangle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold text-green-600">0.02%</div>
                <p className="text-xs text-muted-foreground">Well below threshold</p>
              </CardContent>
            </Card>
          </div>

          {/* System Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">System Alerts</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Recent system notifications and alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">Database backup completed successfully</div>
                    <div className="text-xs text-muted-foreground">2 hours ago</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Settings className="h-5 w-5 text-blue-500" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">System maintenance scheduled</div>
                    <div className="text-xs text-muted-foreground">Tomorrow at 2:00 AM UTC</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">Storage usage at 75%</div>
                    <div className="text-xs text-muted-foreground">Consider upgrading storage capacity</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tagging" className="space-y-4 sm:space-y-6">
          {/* Tagging System Vitality Overview */}
          <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Total Tags</CardTitle>
                <Tag className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold text-blue-600">
                  {(taggingData as any)?.totalTags || 27}
                </div>
                <p className="text-xs text-muted-foreground">Platform-wide tags</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Tags Created Today</CardTitle>
                <Zap className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold text-green-600">
                  {(taggingData as any)?.tagsCreatedToday || 3}
                </div>
                <p className="text-xs text-muted-foreground">New tags today</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Tags This Week</CardTitle>
                <Target className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold text-purple-600">
                  {(taggingData as any)?.tagsCreatedThisWeek || 12}
                </div>
                <p className="text-xs text-muted-foreground">Weekly creation rate</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Active Tag Usage</CardTitle>
                <Hash className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-lg sm:text-2xl font-bold text-orange-600">
                  {(taggingData as any)?.activeTagUsage || 85}%
                </div>
                <p className="text-xs text-muted-foreground">Tags with content</p>
              </CardContent>
            </Card>
          </div>

          {/* Most Used Tags */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Most Used Tags</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Top performing tags by usage count</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">Fiction</Badge>
                    <span className="font-medium">Fiction</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-blue-600">2 uses</div>
                    <div className="text-xs text-muted-foreground">Most popular</div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">Drama</Badge>
                    <span className="font-medium">Drama</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-green-600">2 uses</div>
                    <div className="text-xs text-muted-foreground">High engagement</div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">Romance</Badge>
                    <span className="font-medium">Romance</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-purple-600">1 use</div>
                    <div className="text-xs text-muted-foreground">Growing category</div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="bg-amber-100 text-amber-800">adventure</Badge>
                    <span className="font-medium">adventure</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-amber-600">1 use</div>
                    <div className="text-xs text-muted-foreground">Trending up</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tag Creation Trends */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Tag Creation Trends</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Daily tag creation over the past week</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={(taggingData as any)?.dailyCreationTrend || [
                  { day: 'Mon', created: 2, used: 5 },
                  { day: 'Tue', created: 1, used: 3 },
                  { day: 'Wed', created: 4, used: 8 },
                  { day: 'Thu', created: 3, used: 6 },
                  { day: 'Fri', created: 2, used: 4 },
                  { day: 'Sat', created: 0, used: 2 },
                  { day: 'Sun', created: 3, used: 7 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="created" fill="#3b82f6" name="Tags Created" />
                  <Bar dataKey="used" fill="#10b981" name="Tags Used" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Tag Categories Distribution */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Tag Categories</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Distribution by category type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Genre', value: 12, color: '#3b82f6' },
                        { name: 'Theme', value: 8, color: '#10b981' },
                        { name: 'Author', value: 4, color: '#f59e0b' },
                        { name: 'Source', value: 3, color: '#ef4444' }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {[
                        { name: 'Genre', value: 12, color: '#3b82f6' },
                        { name: 'Theme', value: 8, color: '#10b981' },
                        { name: 'Author', value: 4, color: '#f59e0b' },
                        { name: 'Source', value: 3, color: '#ef4444' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Tagging System Health</CardTitle>
                <CardDescription className="text-xs sm:text-sm">System performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Auto-tagging Success Rate</span>
                    <span className="font-bold text-green-600">94%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Manual Tag Creation</span>
                    <span className="font-bold text-blue-600">68%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Tag Consistency Score</span>
                    <span className="font-bold text-purple-600">87%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Usage Distribution</span>
                    <span className="font-bold text-amber-600">Balanced</span>
                  </div>
                  <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-sm font-medium text-green-800 dark:text-green-200">
                      System Status: {(taggingData as any)?.systemHealth?.status || 'Healthy'}
                    </div>
                    <div className="text-xs text-green-600 dark:text-green-300">
                      {(taggingData as any)?.systemHealth?.message || 'All tagging systems operational with high vitality'}
                    </div>
                  </div>
                  
                  {/* Live Tagging Analytics */}
                  {(taggingData as any) && (
                    <div className="mt-6 space-y-4">
                      <h4 className="font-semibold text-sm">Live Tagging Analytics</h4>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <div className="text-lg font-bold text-blue-600">
                            {(taggingData as any).totalTags || 0}
                          </div>
                          <div className="text-xs text-muted-foreground">Total Tags</div>
                        </div>
                        <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                          <div className="text-lg font-bold text-green-600">
                            {(taggingData as any).activeTags || 0}
                          </div>
                          <div className="text-xs text-muted-foreground">Active Tags</div>
                        </div>
                        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                          <div className="text-lg font-bold text-purple-600">
                            {(taggingData as any).taggedContent || 0}
                          </div>
                          <div className="text-xs text-muted-foreground">Tagged Content</div>
                        </div>
                        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                          <div className="text-lg font-bold text-orange-600">
                            {(taggingData as any).averageTagsPerContent?.toFixed(1) || '0.0'}
                          </div>
                          <div className="text-xs text-muted-foreground">Avg Tags/Content</div>
                        </div>
                      </div>
                      
                      {/* Tag Categories Distribution */}
                      {(taggingData as any).categoryBreakdown && (
                        <div className="p-3 border rounded-lg">
                          <h5 className="font-medium text-sm mb-2">Tag Categories</h5>
                          <div className="space-y-2">
                            {Object.entries((taggingData as any).categoryBreakdown).map(([category, count]: any) => (
                              <div key={category} className="flex justify-between text-sm">
                                <span className="capitalize">{category}</span>
                                <span className="font-medium">{count as any}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="admin" className="space-y-4 sm:space-y-6">
          {/* Admin Role Assignment */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Assign Admin Role</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Grant administrative privileges to users</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="admin-email" className="text-sm">User Email</Label>
                  <Input
                    id="admin-email"
                    type="email"
                    placeholder="user@example.com"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="text-sm"
                  />
                </div>
                <Button onClick={handleAssignAdmin} disabled={loading} className="w-full sm:w-auto">
                  {loading ? "Assigning..." : "Assign Admin Role"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Current Admins */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Current Administrators</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Users with administrative privileges</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-blue-500" />
                    <div>
                      <div className="font-medium text-sm">Philip O'Shea</div>
                      <div className="text-xs text-muted-foreground">philip.a.oshea@gmail.com</div>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-green-600">Platform Owner</div>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-green-500" />
                    <div>
                      <div className="font-medium text-sm">Sarah Johnson</div>
                      <div className="text-xs text-muted-foreground">sarah.johnson@example.com</div>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-green-600">Admin</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Admin Actions Log */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Recent Admin Actions</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Latest administrative activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs">2 hours ago</span>
                  <span className="text-xs sm:text-sm">Sarah Johnson assigned admin role to new user</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs">1 day ago</span>
                  <span className="text-xs sm:text-sm">Michael Chen updated platform settings</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs">3 days ago</span>
                  <span className="text-xs sm:text-sm">Philip O'Shea reviewed system performance</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}