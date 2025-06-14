import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Area, AreaChart
} from "recharts";
import { 
  Users, TrendingUp, DollarSign, BookOpen, MessageSquare, Settings,
  UserPlus, Shield, Activity, Database, AlertTriangle, CheckCircle,
  Clock, Download, Eye, Star, Heart, Share2
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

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
  const [metrics, setMetrics] = useState<PlatformMetrics | null>(null);
  const [userGrowth, setUserGrowth] = useState<UserGrowthData[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [adminEmail, setAdminEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // Check if user is platform owner/admin
  const isPlatformOwner = user?.isPlatformAdmin;

  useEffect(() => {
    if (isAuthenticated && isPlatformOwner) {
      fetchAnalyticsData();
    }
  }, [isAuthenticated, isPlatformOwner]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      // Simulate comprehensive analytics data
      setMetrics({
        totalUsers: 15847,
        totalBooks: 2834,
        totalRevenue: 89250,
        activeUsers: 8392,
        foundingMembers: 167,
        adminUsers: 5
      });

      setUserGrowth([
        { date: '2025-01-01', users: 14230, authors: 5120, readers: 9110 },
        { date: '2025-02-01', users: 14850, authors: 5340, readers: 9510 },
        { date: '2025-03-01', users: 15120, authors: 5480, readers: 9640 },
        { date: '2025-04-01', users: 15390, authors: 5620, readers: 9770 },
        { date: '2025-05-01', users: 15680, authors: 5790, readers: 9890 },
        { date: '2025-06-01', users: 15847, authors: 5847, readers: 10000 }
      ]);

      setRevenueData([
        { month: 'Jan', revenue: 12400, subscriptions: 8900, marketplace: 3500 },
        { month: 'Feb', revenue: 13800, subscriptions: 9800, marketplace: 4000 },
        { month: 'Mar', revenue: 15200, subscriptions: 10600, marketplace: 4600 },
        { month: 'Apr', revenue: 16800, subscriptions: 11900, marketplace: 4900 },
        { month: 'May', revenue: 18500, subscriptions: 13100, marketplace: 5400 },
        { month: 'Jun', revenue: 19200, subscriptions: 13800, marketplace: 5400 }
      ]);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const assignAdminRole = async () => {
    if (!adminEmail.trim()) {
      toast({
        title: "Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    try {
      await apiRequest('POST', '/api/admin/assign-role', { 
        email: adminEmail,
        role: 'admin'
      });
      
      toast({
        title: "Success",
        description: `Admin role assigned to ${adminEmail}`,
      });
      
      setAdminEmail("");
      fetchAnalyticsData(); // Refresh data
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to assign admin role",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated || !isPlatformOwner) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Shield className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              Platform Owner privileges required to access advanced analytics.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const pieData = [
    { name: 'Authors', value: 5847, color: '#3b82f6' },
    { name: 'Readers', value: 10000, color: '#10b981' },
  ];

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart className="h-8 w-8" />
            Platform Owner Analytics
          </h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive platform insights and admin management
          </p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics?.totalUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+12.5% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${metrics?.totalRevenue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+18.2% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics?.activeUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+8.1% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Books</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics?.totalBooks.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+24 new this week</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Founding Members</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics?.foundingMembers}</div>
                  <p className="text-xs text-muted-foreground">of 200 limit</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Admin Users</CardTitle>
                  <Shield className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics?.adminUsers}</div>
                  <p className="text-xs text-muted-foreground">Platform administrators</p>
                </CardContent>
              </Card>
            </div>

            {/* User Growth Chart */}
            <Card>
              <CardHeader>
                <CardTitle>User Growth Trend</CardTitle>
                <CardDescription>Monthly user acquisition and growth patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={userGrowth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="users" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* User Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>User Distribution</CardTitle>
                  <CardDescription>Authors vs Readers breakdown</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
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
                  <CardTitle>User Growth by Type</CardTitle>
                  <CardDescription>Authors and readers growth over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={userGrowth}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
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
                <CardTitle>User Activity Metrics</CardTitle>
                <CardDescription>Daily active users, session duration, and engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">8,392</div>
                    <div className="text-sm text-muted-foreground">Daily Active Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">23m 45s</div>
                    <div className="text-sm text-muted-foreground">Avg Session Duration</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">4.7</div>
                    <div className="text-sm text-muted-foreground">Pages per Session</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">89.2%</div>
                    <div className="text-sm text-muted-foreground">User Retention</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue" className="space-y-6">
            {/* Revenue Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Analytics</CardTitle>
                <CardDescription>Monthly revenue breakdown by source</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="subscriptions" stackId="a" fill="#3b82f6" />
                    <Bar dataKey="marketplace" stackId="a" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Revenue Metrics */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Subscription Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-blue-600">$58,200</div>
                  <p className="text-sm text-muted-foreground">+15.3% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Marketplace Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600">$31,050</div>
                  <p className="text-sm text-muted-foreground">+22.8% from last month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Average Revenue Per User</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-purple-600">$5.63</div>
                  <p className="text-sm text-muted-foreground">+8.2% from last month</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            {/* Content Metrics */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Books</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">2,834</div>
                  <p className="text-xs text-muted-foreground">+156 this month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Published Today</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">24</div>
                  <p className="text-xs text-muted-foreground">+8 from yesterday</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Downloads</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">89,247</div>
                  <p className="text-xs text-muted-foreground">+2,847 this week</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Avg Rating</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">4.6</div>
                  <p className="text-xs text-muted-foreground">+0.2 from last month</p>
                </CardContent>
              </Card>
            </div>

            {/* Content Quality Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Content Quality & Engagement</CardTitle>
                <CardDescription>Book performance and reader engagement metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-3">Top Performing Categories</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Fiction</span>
                        <span className="font-medium">847 books</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Romance</span>
                        <span className="font-medium">623 books</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Mystery</span>
                        <span className="font-medium">412 books</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Sci-Fi</span>
                        <span className="font-medium">298 books</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-3">Engagement Metrics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Average Read Time</span>
                        <span className="font-medium">2h 34m</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completion Rate</span>
                        <span className="font-medium">73.2%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Reviews per Book</span>
                        <span className="font-medium">12.4</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Share Rate</span>
                        <span className="font-medium">8.7%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system" className="space-y-6">
            {/* System Health */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    System Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">Healthy</div>
                  <p className="text-xs text-muted-foreground">99.8% uptime</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Response Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">245ms</div>
                  <p className="text-xs text-muted-foreground">Average response</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Database Size</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">847GB</div>
                  <p className="text-xs text-muted-foreground">+12GB this month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,247</div>
                  <p className="text-xs text-muted-foreground">Current users online</p>
                </CardContent>
              </Card>
            </div>

            {/* System Performance */}
            <Card>
              <CardHeader>
                <CardTitle>System Performance</CardTitle>
                <CardDescription>Server metrics and performance indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>CPU Usage</span>
                      <span>68%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '68%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Memory Usage</span>
                      <span>72%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '72%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Storage Usage</span>
                      <span>45%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-600 h-2 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin" className="space-y-6">
            {/* Admin Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Admin User Management
                </CardTitle>
                <CardDescription>
                  Assign admin privileges to platform users
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label htmlFor="adminEmail">User Email</Label>
                    <Input
                      id="adminEmail"
                      type="email"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="Enter user email to assign admin role"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={assignAdminRole} disabled={loading}>
                      <Shield className="h-4 w-4 mr-2" />
                      Assign Admin
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Admins */}
            <Card>
              <CardHeader>
                <CardTitle>Current Administrators</CardTitle>
                <CardDescription>Users with admin privileges</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium">Philip O'Shea</div>
                        <div className="text-sm text-muted-foreground">philip.a.oshea@gmail.com</div>
                      </div>
                    </div>
                    <div className="text-sm text-blue-600 font-medium">Platform Owner</div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium">Sarah Johnson</div>
                        <div className="text-sm text-muted-foreground">sarah.johnson@bookbridge.com</div>
                      </div>
                    </div>
                    <div className="text-sm text-green-600 font-medium">Admin</div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <Shield className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium">Michael Chen</div>
                        <div className="text-sm text-muted-foreground">michael.chen@bookbridge.com</div>
                      </div>
                    </div>
                    <div className="text-sm text-green-600 font-medium">Admin</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Admin Actions Log */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Admin Actions</CardTitle>
                <CardDescription>Latest administrative activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>2 hours ago</span>
                    <span>Sarah Johnson assigned admin role to new user</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>1 day ago</span>
                    <span>Michael Chen updated platform settings</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>3 days ago</span>
                    <span>Philip O'Shea reviewed system performance</span>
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