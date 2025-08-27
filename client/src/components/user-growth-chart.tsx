import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from "recharts";
import { TrendingUp, Users, Activity, Server, BookOpen, MessageSquare, Clock, Zap } from "lucide-react";
import { format, parseISO } from "date-fns";

interface GrowthData {
  date: string;
  totalUsers: number;
  newUsers: number;
}

interface ContentMetrics {
  books: number;
  chapters: number;
  posts: number;
  comments: number;
}

interface EngagementMetrics {
  sessions: number;
  activeUsers: number;
  avgSessionTime: number;
}

interface PlatformHealth {
  uptime: number;
  responseTime: number;
  errorRate: number;
}

export default function UserGrowthChart() {
  const [timeRange, setTimeRange] = useState("30");
  
  const { data: growthData, isLoading: isLoadingGrowth } = useQuery<GrowthData[]>({
    queryKey: ['/api/analytics/user-growth', timeRange],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/user-growth?days=${timeRange}`);
      if (!response.ok) throw new Error('Failed to fetch growth data');
      return response.json();
    },
  });

  const { data: contentMetrics, isLoading: isLoadingContent } = useQuery<ContentMetrics>({
    queryKey: ['/api/analytics/content-metrics'],
  });

  const { data: engagementMetrics, isLoading: isLoadingEngagement } = useQuery<EngagementMetrics>({
    queryKey: ['/api/analytics/engagement-metrics'],
  });

  const { data: platformHealth, isLoading: isLoadingHealth } = useQuery<PlatformHealth>({
    queryKey: ['/api/analytics/platform-health'],
  });

  const formatChartData = (data: GrowthData[]) => {
    return data?.map(item => ({
      ...item,
      formattedDate: format(parseISO(item.date), 'MMM dd'),
      date: item.date
    })) || [];
  };

  const chartData = formatChartData(growthData || []);

  if (isLoadingGrowth) {
    return (
      <div className="flex items-center justify-center h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Platform Health Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Uptime</CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {isLoadingHealth ? "..." : `${platformHealth?.uptime || 99.0}%`}
            </div>
            <Badge variant="secondary" className="mt-1 bg-green-100 text-green-800">
              Excellent
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {isLoadingHealth ? "..." : `${platformHealth?.responseTime || 150}ms`}
            </div>
            <Badge variant="secondary" className="mt-1 bg-blue-100 text-blue-800">
              Fast
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {isLoadingHealth ? "..." : `${platformHealth?.errorRate || 1.0}%`}
            </div>
            <Badge variant="secondary" className="mt-1 bg-orange-100 text-orange-800">
              Low
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Content Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoadingContent ? "..." : contentMetrics?.books || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chapters</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoadingContent ? "..." : contentMetrics?.chapters || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Forum Posts</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoadingContent ? "..." : contentMetrics?.posts || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comments</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoadingContent ? "..." : contentMetrics?.comments || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* User Growth Charts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-lg font-semibold">User Growth Analytics</h4>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 days</SelectItem>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
              <SelectItem value="365">1 year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Tabs defaultValue="total" className="space-y-4">
          <TabsList>
            <TabsTrigger value="total">Total Users</TabsTrigger>
            <TabsTrigger value="new">New Registrations</TabsTrigger>
            <TabsTrigger value="engagement">Engagement</TabsTrigger>
          </TabsList>

          <TabsContent value="total">
            <Card className="p-4">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="formattedDate" 
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      labelFormatter={(label, payload) => {
                        const item = payload?.[0]?.payload;
                        return item ? format(parseISO(item.date), 'MMMM dd, yyyy') : label;
                      }}
                      formatter={(value: number, name: string) => [
                        value.toLocaleString(),
                        name === 'totalUsers' ? 'Total Users' : name
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="totalUsers"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.1}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="new">
            <Card className="p-4">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="formattedDate" 
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      labelFormatter={(label, payload) => {
                        const item = payload?.[0]?.payload;
                        return item ? format(parseISO(item.date), 'MMMM dd, yyyy') : label;
                      }}
                      formatter={(value: number, name: string) => [
                        value.toLocaleString(),
                        name === 'newUsers' ? 'New Users' : name
                      ]}
                    />
                    <Bar
                      dataKey="newUsers"
                      fill="#10b981"
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="engagement">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">
                    {isLoadingEngagement ? "..." : engagementMetrics?.sessions || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Current sessions</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-indigo-600">
                    {isLoadingEngagement ? "..." : engagementMetrics?.activeUsers || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Last 7 days</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Session Time</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-teal-600">
                    {isLoadingEngagement ? "..." : `${engagementMetrics?.avgSessionTime || 0}m`}
                  </div>
                  <p className="text-xs text-muted-foreground">Average duration</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}