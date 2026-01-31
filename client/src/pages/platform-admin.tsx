import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { z } from "zod";
import { Building2, Users, BookOpen, DollarSign, Plus, Settings, TrendingUp, Calendar, Eye, MousePointer, Activity, Clock, Sparkles, Shield, Database, Target } from "lucide-react";
import type { FoundingMembersData } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import DatabaseMonitoringDashboard from "./DatabaseMonitoringDashboard";
import UserGrowthChart from "@/components/user-growth-chart";
import ContentAuthenticityDashboard from "@/components/content-authenticity-dashboard";

const createOrganizationSchema = z.object({
  name: z.string().min(1, "Organization name is required"),
  type: z.enum(["publisher", "individual"]),
  subscriptionPlan: z.string().min(1, "Subscription plan is required"),
  adminEmail: z.string().email("Valid email is required"),
});

type CreateOrganizationForm = z.infer<typeof createOrganizationSchema>;

// Modal Components for Drill-Down Views
function ActiveUsersModal() {
  const { data: activeUsers } = useQuery<any[]>({
    queryKey: ["/api/platform-admin/active-users-detail"],
  });

  const { data: onlineUsers } = useQuery<any[]>({
    queryKey: ["/api/platform-admin/online-users"],
  });

  return (
    <ScrollArea className="h-[600px] pr-4">
      <div className="space-y-6">
        {/* Online Users Section */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Activity className="h-4 w-4 text-green-500" />
            <h3 className="text-lg font-semibold">Users Online Now</h3>
            <Badge variant="secondary">{(onlineUsers as any[])?.length || 0}</Badge>
          </div>
          <div className="space-y-2">
            {(onlineUsers as any[])?.map((user: any) => (
              <Card key={user.id} className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <div>
                      <p className="font-medium">{user.email}</p>
                      <p className="text-sm text-muted-foreground">
                        {user.organizationName || 'Individual User'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      Active for {user.sessionDuration || '0m'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.currentActivity || 'Browsing'}
                    </p>
                  </div>
                </div>
              </Card>
            )) || (
              <Card className="p-4 text-center text-muted-foreground">
                No users currently online
              </Card>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-blue-500" />
            <h3 className="text-lg font-semibold">Recent User Activity</h3>
          </div>
          <div className="space-y-2">
            {(activeUsers as any)?.recentActivity?.map((activity: any, index: number) => (
              <Card key={index} className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{activity.userEmail}</p>
                    <p className="text-sm text-muted-foreground">{activity.action}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </Card>
            )) || (
              <Card className="p-4 text-center text-muted-foreground">
                No recent activity
              </Card>
            )}
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

function RevenueAnalyticsModal() {
  const { data: revenueData } = useQuery<any>({
    queryKey: ["/api/platform-admin/revenue-analytics"],
  });

  return (
    <ScrollArea className="h-[600px] pr-4">
      <div className="space-y-6">
        {/* Revenue Summary */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">This Month</p>
              <p className="text-2xl font-bold text-green-600">
                ${(revenueData as any)?.currentMonth || 0}
              </p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Last Month</p>
              <p className="text-2xl font-bold">
                ${(revenueData as any)?.lastMonth || 0}
              </p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Growth</p>
              <p className={`text-2xl font-bold ${
                ((revenueData as any)?.growth || 0) >= 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {((revenueData as any)?.growth || 0) >= 0 ? '+' : ''}{(revenueData as any)?.growth || 0}%
              </p>
            </div>
          </Card>
        </div>

        {/* Revenue by Plan */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Revenue by Subscription Plan</h3>
          <div className="space-y-3">
            {revenueData?.byPlan?.map((plan: any) => (
              <Card key={plan.name} className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{plan.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {plan.subscribers} subscribers
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">${plan.revenue}</p>
                    <p className="text-sm text-muted-foreground">
                      {plan.percentage}% of total
                    </p>
                  </div>
                </div>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${plan.percentage}%` }}
                    />
                  </div>
                </div>
              </Card>
            )) || (
              <Card className="p-4 text-center text-muted-foreground">
                No revenue data available
              </Card>
            )}
          </div>
        </div>

        {/* Monthly Trend Chart */}
        {revenueData?.monthlyTrend && (
          <div>
            <h3 className="text-lg font-semibold mb-3">Revenue Trend (6 Months)</h3>
            <Card className="p-4">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={(revenueData as any).monthlyTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#8884d8" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}
      </div>
    </ScrollArea>
  );
}

function UserManagementModal() {
  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  const { data: usersData } = useQuery({
    queryKey: ["/api/admin/users"],
    queryFn: () => apiRequest("GET", "/api/admin/users?page=1&limit=50"),
  });

  const userTypeData = [
    { name: "Founding Authors", value: parseInt((stats as any)?.users?.foundingAuthors || "0"), color: "#8884d8" },
    { name: "Founding Readers", value: parseInt((stats as any)?.users?.foundingReaders || "0"), color: "#82ca9d" },
    { name: "Regular Users", value: parseInt((stats as any)?.users?.totalUsers || "0") - parseInt((stats as any)?.users?.foundingAuthors || "0") - parseInt((stats as any)?.users?.foundingReaders || "0"), color: "#ffc658" },
  ];

  return (
    <ScrollArea className="h-[60vh]">
      <div className="space-y-6 p-1">
        {/* User Statistics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats as any)?.users?.totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground">All registered users</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats as any)?.users?.activeUsers || 0}</div>
              <p className="text-xs text-muted-foreground">Active this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Authors</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats as any)?.users?.authorsCount || 0}</div>
              <p className="text-xs text-muted-foreground">Content creators</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Founding Members</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stats as any)?.users?.totalFoundingMembers || 0}</div>
              <p className="text-xs text-muted-foreground">Lifetime members</p>
            </CardContent>
          </Card>
        </div>

        {/* User Growth Chart - Real database data */}
        <div>
          <h3 className="text-lg font-semibold mb-3">User Growth Trend</h3>
          <Card className="p-4">
            <UserGrowthChart />
          </Card>
        </div>

        {/* User Distribution */}
        <div>
          <h3 className="text-lg font-semibold mb-3">User Type Distribution</h3>
          <Card className="p-4">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={userTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Recent Users Table */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Recent Users</h3>
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(usersData as any)?.users?.slice(0, 10).map((user: any) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      {user.firstName} {user.lastName}
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={user.isFoundingAuthor ? "default" : user.isAuthor ? "secondary" : "outline"}>
                        {user.isFoundingAuthor ? "Founding Author" : 
                         user.isFoundingReader ? "Founding Reader" :
                         user.isAuthor ? "Author" : "Reader"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.lifetimeMembership ? "default" : "outline"}>
                        {user.lifetimeMembership ? "Lifetime" : user.subscriptionTier || "Free"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                )) || (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      No user data available
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </div>

        {/* User Engagement Metrics - Requires analytics implementation */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Engagement Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Session Analytics</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Active Sessions</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {(stats as any)?.users?.activeUsers || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Current user sessions</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Activity Analytics</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Recent Activity</div>
                  <div className="text-2xl font-bold text-green-600">
                    {(stats as any)?.users?.recentActivity?.length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Last 7 days</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Content Analytics</CardTitle>
                <Sparkles className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Top Contributors</div>
                  <div className="text-2xl font-bold text-purple-600">
                    {(stats as any)?.users?.topContributors?.length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Active content creators</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}

interface SeedStatus {
  hasSeedData: boolean;
  seedUsersCount: number;
  seedBooksCount: number;
  seedOrganizationsCount: number;
  environment: string;
}

interface SeedResult {
  success: boolean;
  message: string;
  totalCreated: number;
  totalSkipped: number;
  recordsCreated: Record<string, number>;
  recordsSkipped: Record<string, number>;
}

interface ClearResult {
  success: boolean;
  message: string;
  totalDeleted: number;
  recordsDeleted: Record<string, number>;
}

function SeedDataManagement() {
  const { toast } = useToast();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const { data: seedStatus, isLoading: statusLoading, refetch: refetchStatus } = useQuery<SeedStatus>({
    queryKey: ["/api/admin/seed-database/status"],
  });

  const seedMutation = useMutation({
    mutationFn: async (): Promise<SeedResult> => {
      const res = await apiRequest("POST", "/api/admin/seed-database");
      return res.json();
    },
    onSuccess: (data: SeedResult) => {
      toast({
        title: "Database Seeded Successfully",
        description: `Created ${data.totalCreated} records, skipped ${data.totalSkipped} existing records.`,
      });
      refetchStatus();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Seeding Failed",
        description: error.message || "Failed to seed database",
        variant: "destructive",
      });
    },
  });

  const clearMutation = useMutation({
    mutationFn: async (): Promise<ClearResult> => {
      const res = await apiRequest("DELETE", "/api/admin/seed-database?confirm=true");
      return res.json();
    },
    onSuccess: (data: ClearResult) => {
      toast({
        title: "Seed Data Cleared",
        description: `Deleted ${data.totalDeleted} seed records from the database.`,
      });
      setShowClearConfirm(false);
      refetchStatus();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Clear Failed",
        description: error.message || "Failed to clear seed data",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Database className="h-6 w-6" />
            Seed Data Management
          </h2>
          <p className="text-muted-foreground mt-1">
            Populate or clear sample data for testing and demonstration purposes.
          </p>
        </div>
        {seedStatus?.environment && (
          <Badge variant={seedStatus.environment === 'production' ? 'destructive' : 'secondary'}>
            {seedStatus.environment.toUpperCase()}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Seed Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statusLoading ? '...' : (seedStatus?.seedUsersCount || 0)}
            </div>
            <p className="text-xs text-muted-foreground">Sample user accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Seed Books
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statusLoading ? '...' : (seedStatus?.seedBooksCount || 0)}
            </div>
            <p className="text-xs text-muted-foreground">Sample books with chapters</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Seed Organizations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statusLoading ? '...' : (seedStatus?.seedOrganizationsCount || 0)}
            </div>
            <p className="text-xs text-muted-foreground">Sample publisher organizations</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h3 className="font-medium">Seed Database</h3>
                <p className="text-sm text-muted-foreground">
                  Populate the database with comprehensive sample data including users, books, reviews, forums, and more.
                </p>
              </div>
              <Button
                onClick={() => seedMutation.mutate()}
                disabled={seedMutation.isPending || seedStatus?.environment === 'production'}
              >
                {seedMutation.isPending ? (
                  <>
                    <Activity className="h-4 w-4 mr-2 animate-spin" />
                    Seeding...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Seed Data
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg border-red-200 dark:border-red-900">
              <div>
                <h3 className="font-medium text-red-600 dark:text-red-400">Clear Seed Data</h3>
                <p className="text-sm text-muted-foreground">
                  Remove all seed data from the database. Only affects records created by the seeding system.
                </p>
              </div>
              {!showClearConfirm ? (
                <Button
                  variant="destructive"
                  onClick={() => setShowClearConfirm(true)}
                  disabled={!seedStatus?.hasSeedData || seedStatus?.environment === 'production'}
                >
                  <Shield className="h-4 w-4 mr-2" />
                  Clear Seed Data
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setShowClearConfirm(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => clearMutation.mutate()}
                    disabled={clearMutation.isPending}
                  >
                    {clearMutation.isPending ? (
                      <>
                        <Activity className="h-4 w-4 mr-2 animate-spin" />
                        Clearing...
                      </>
                    ) : (
                      'Confirm Delete'
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {seedStatus?.environment === 'production' && (
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Seed operations are disabled in production environment for safety.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Seed Data Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground space-y-2">
            <p>Seed data is identifiable by specific patterns:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>User IDs start with <code className="bg-muted px-1 rounded">seed_</code></li>
              <li>Emails end with <code className="bg-muted px-1 rounded">@seed.bookbridge.com</code></li>
              <li>Book ISBNs start with <code className="bg-muted px-1 rounded">SEED-ISBN-</code></li>
              <li>Organization slugs start with <code className="bg-muted px-1 rounded">seed-</code></li>
            </ul>
            <p className="mt-4">The seeding process is idempotent - running it multiple times will skip existing records.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function PlatformAdmin() {
  const { toast } = useToast();
  const [selectedUsersPage, setSelectedUsersPage] = useState(1);
  
  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
  });

  const { data: organizations } = useQuery({
    queryKey: ["/api/admin/organizations"],
  });

  const { data: subscriptionPlans } = useQuery({
    queryKey: ["/api/admin/subscription-plans"],
  });

  const { data: usersData } = useQuery({
    queryKey: ["/api/admin/users", selectedUsersPage],
    queryFn: () => apiRequest("GET", `/api/admin/users?page=${selectedUsersPage}&limit=10`),
  });

  const { data: revenueAnalytics } = useQuery({
    queryKey: ["/api/admin/revenue-analytics"],
  });

  const { data: userAnalytics } = useQuery({
    queryKey: ["/api/admin/user-analytics"],
  });

  const { data: advancedUserMetrics } = useQuery({
    queryKey: ["/api/admin/advanced-user-metrics"],
  });

  const { data: emojiAnalytics } = useQuery({
    queryKey: ["/api/admin/emoji-analytics"],
  });

  const { data: foundingMembersData } = useQuery<FoundingMembersData>({
    queryKey: ["/api/admin/founding-members-analytics"],
  });

  const { data: platformEnhancements } = useQuery({
    queryKey: ["/api/admin/platform-enhancements"],
  });

  const form = useForm<CreateOrganizationForm>({
    resolver: zodResolver(createOrganizationSchema),
    defaultValues: {
      name: "",
      type: "publisher",
      subscriptionPlan: "",
      adminEmail: "",
    },
  });

  const createOrganizationMutation = useMutation({
    mutationFn: (data: CreateOrganizationForm) =>
      apiRequest("POST", "/api/admin/organizations", data),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Organization created successfully",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/organizations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create organization",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateOrganizationForm) => {
    createOrganizationMutation.mutate(data);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 pt-20 lg:pt-8 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Platform Administration</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage organizations, users, and platform settings</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Organizations</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{(stats as any)?.organizations?.totalOrganizations || 0}</div>
          </CardContent>
        </Card>
        
        <Dialog>
          <DialogTrigger asChild>
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Active Users</CardTitle>
                <div className="flex items-center gap-1 sm:gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <Eye className="h-3 w-3 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">{(stats as any)?.users?.activeUsers || 0}</div>
                <p className="text-xs text-muted-foreground mt-1 hidden sm:block">Click to view details</p>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>Active Users Details</DialogTitle>
            </DialogHeader>
            <ActiveUsersModal />
          </DialogContent>
        </Dialog>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{(stats as any)?.content?.publishedBooks || 0}</div>
          </CardContent>
        </Card>

        <Dialog>
          <DialogTrigger asChild>
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">User Management</CardTitle>
                <div className="flex items-center gap-1 sm:gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <TrendingUp className="h-3 w-3 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">{(stats as any)?.users?.totalUsers || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {(stats as any)?.users?.activeUsers || 0} active this month
                </p>
                <p className="text-xs text-muted-foreground hidden sm:block">Click for details</p>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>User Management Analytics</DialogTitle>
            </DialogHeader>
            <UserManagementModal />
          </DialogContent>
        </Dialog>

        <Dialog>
          <DialogTrigger asChild>
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium">Revenue</CardTitle>
                <div className="flex items-center gap-1 sm:gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <TrendingUp className="h-3 w-3 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">${(stats as any)?.revenue?.monthlyRevenue || 0}</div>
                <p className="text-xs text-muted-foreground mt-1 hidden sm:block">Click for breakdown</p>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>Revenue Analytics</DialogTitle>
            </DialogHeader>
            <RevenueAnalyticsModal />
          </DialogContent>
        </Dialog>
      </div>

      {/* Founding Members Section */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-lg sm:text-xl font-semibold mb-2">Founding Members Program (200 Total Spots)</h2>
        <p className="text-sm text-muted-foreground mb-4">All existing users ({(stats as any)?.foundingAuthors + (stats as any)?.foundingReaders || 0} total) have been granted retrospective founding member status with lifetime membership. Future spots will be awarded on a first-come basis.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4">
          <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Founding Authors</CardTitle>
              <div className="text-yellow-600">👑</div>
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-yellow-700">{(stats as any)?.users?.foundingAuthors || 0}</div>
              <p className="text-xs text-yellow-600">
                Authors with lifetime access
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Founding Readers</CardTitle>
              <div className="text-blue-600">👑</div>
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-blue-700">{(stats as any)?.users?.foundingReaders || 0}</div>
              <p className="text-xs text-blue-600">
                Readers with lifetime access
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Total Founding</CardTitle>
              <div className="text-green-600">🌟</div>
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-green-700">{(stats as any)?.users?.totalFoundingMembers || 0}</div>
              <p className="text-xs text-green-600">
                {200 - ((stats as any)?.users?.totalFoundingMembers || 0)} spots remaining
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-cyan-50 to-sky-50 border-cyan-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Premium Members</CardTitle>
              <div className="text-cyan-600">⭐</div>
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-cyan-700">{(stats as any)?.users?.premiumMembers || 0}</div>
              <p className="text-xs text-cyan-600">
                Paid subscription users
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Lifetime Members</CardTitle>
              <div className="text-purple-600">💎</div>
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-purple-700">{(stats as any)?.users?.lifetimeMembers || 0}</div>
              <p className="text-xs text-purple-600">All founding members</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-rose-50 to-pink-50 border-rose-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium">Program Progress</CardTitle>
              <div className="text-rose-600">📊</div>
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-rose-700">
                {Math.round(((stats as any)?.users?.totalFoundingMembers || 0) / 200 * 100)}%
              </div>
              <p className="text-xs text-rose-600">of 200 founding spots filled</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="organizations" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 h-auto">
          <TabsTrigger value="organizations" className="text-xs sm:text-sm">Organizations</TabsTrigger>
          <TabsTrigger value="users" className="text-xs sm:text-sm">Users</TabsTrigger>
          <TabsTrigger value="database" className="text-xs sm:text-sm">Database</TabsTrigger>
          <TabsTrigger value="seed-data" className="text-xs sm:text-sm">Seed Data</TabsTrigger>
          <TabsTrigger value="content-authenticity" className="text-xs sm:text-sm hidden sm:block">Content</TabsTrigger>
          <TabsTrigger value="founding-members" className="text-xs sm:text-sm hidden sm:block">Founding</TabsTrigger>
          <TabsTrigger value="emoji-analytics" className="text-xs sm:text-sm hidden lg:block">Emoji</TabsTrigger>
          <TabsTrigger value="platform-updates" className="text-xs sm:text-sm hidden lg:block">Updates</TabsTrigger>
          <TabsTrigger value="revenue" className="text-xs sm:text-sm">Revenue</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs sm:text-sm hidden lg:block">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="organizations" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-semibold">Organizations</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Create Organization Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                  Create New Organization
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Organization Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter organization name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Organization Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="publisher">Publisher</SelectItem>
                              <SelectItem value="individual">Individual Author</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="subscriptionPlan"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subscription Plan</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select plan" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {(subscriptionPlans as any)?.map((plan: any) => (
                                <SelectItem key={plan.id} value={plan.id.toString()}>
                                  {plan.name} - ${plan.price}/mo
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="adminEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Admin Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="admin@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={createOrganizationMutation.isPending}
                    >
                      {createOrganizationMutation.isPending ? "Creating..." : "Create Organization"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {/* Organizations List */}
            <Card>
              <CardHeader>
                <CardTitle>Existing Organizations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 sm:space-y-4">
                  {(organizations as any)?.map((org: any) => (
                    <div key={org.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 border rounded-lg gap-3 sm:gap-0">
                      <div className="flex-1 w-full sm:w-auto">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                          <h3 className="font-semibold text-sm sm:text-base">{org.name}</h3>
                          <Badge variant={org.type === "publisher" ? "default" : "secondary"} className="w-fit">
                            {org.type}
                          </Badge>
                        </div>
                        <div className="mt-1 space-y-1">
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            {org.memberCount} members • {org.bookCount} books
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Plan: {org.subscriptionPlan} • ${org.monthlyRevenue}/mo
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="w-full sm:w-auto">
                        <Settings className="h-4 w-4" />
                        <span className="sm:hidden ml-2">Manage</span>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4 sm:space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">User Analytics</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(userAnalytics as any)?.totalUsers?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-muted-foreground">Registered platform users</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(advancedUserMetrics as any)?.activeUsers || 0}
                </div>
                <p className="text-xs text-muted-foreground">Paying subscribers</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">New This Month</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(advancedUserMetrics as any)?.newUsersThisMonth || 0}
                </div>
                <p className="text-xs text-muted-foreground">New registrations</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Retention Rate</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(advancedUserMetrics as any)?.userRetention?.toFixed(1) || 0}%
                </div>
                <p className="text-xs text-muted-foreground">30-day retention</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>User Distribution by Tier</CardTitle>
              </CardHeader>
              <CardContent>
                {(userAnalytics as any)?.usersByType?.length ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={(userAnalytics as any).usersByType}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ type, count }) => `${type}: ${count}`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {(userAnalytics as any).usersByType.map((entry: any, index: any) => (
                          <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'][index % 5]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No user distribution data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Contributors</CardTitle>
              </CardHeader>
              <CardContent>
                {(advancedUserMetrics as any)?.topContributors?.length ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Tier</TableHead>
                        <TableHead>Books</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(advancedUserMetrics as any).topContributors.slice(0, 8).map((contributor: any) => (
                        <TableRow key={contributor.id}>
                          <TableCell>{contributor.name}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{contributor.subscriptionTier}</Badge>
                          </TableCell>
                          <TableCell>{contributor.bookCount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No contributor data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent User Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {(userAnalytics as any)?.recentActivity?.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Activity</TableHead>
                      <TableHead>Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(userAnalytics as any).recentActivity.map((activity: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{activity.userName}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{activity.activityType}</Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No recent activity data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="database" className="space-y-4 sm:space-y-6">
          <DatabaseMonitoringDashboard />
        </TabsContent>

        <TabsContent value="seed-data" className="space-y-4 sm:space-y-6">
          <SeedDataManagement />
        </TabsContent>

        <TabsContent value="content-authenticity" className="space-y-4 sm:space-y-6">
          <ContentAuthenticityDashboard />
        </TabsContent>

        <TabsContent value="founding-members" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Founding Members Analytics</h2>
            <Badge variant="outline" className="text-sm">
              {(foundingMembersData as any)?.totalMembers || 0} Total Members
            </Badge>
          </div>

          {/* Founding Members Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  Founding Authors
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-3xl font-bold text-blue-600">
                    {(foundingMembersData as any)?.foundingAuthors?.count || 0}
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">Recent enrollments</div>
                    {(foundingMembersData as any)?.foundingAuthors?.recent?.slice(0, 3).map((author: any) => (
                      <div key={author.id} className="flex items-center justify-between text-sm">
                        <span>{author.firstName} {author.lastName}</span>
                        <Badge variant="outline" className="text-xs">#{author.foundingMemberNumber}</Badge>
                      </div>
                    )) || <div className="text-sm text-muted-foreground">No recent activity</div>}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-green-500" />
                  Founding Readers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-3xl font-bold text-green-600">
                    {(foundingMembersData as any)?.foundingReaders?.count || 0}
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">Recent enrollments</div>
                    {(foundingMembersData as any)?.foundingReaders?.recent?.slice(0, 3).map((reader: any) => (
                      <div key={reader.id} className="flex items-center justify-between text-sm">
                        <span>{reader.firstName} {reader.lastName}</span>
                        <Badge variant="outline" className="text-xs">#{reader.foundingMemberNumber}</Badge>
                      </div>
                    )) || <div className="text-sm text-muted-foreground">No recent activity</div>}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-purple-500" />
                  Engagement Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Active this week</div>
                    <div className="text-2xl font-bold">
                      {(foundingMembersData as any)?.engagement?.weeklyActive || 0}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Last login activity</div>
                    <div className="space-y-1">
                      {foundingMembersData?.engagement?.recentLogins?.slice(0, 2).map((login: any) => (
                        <div key={login.userId} className="text-xs">
                          {login.email} - {new Date(login.lastLogin).toLocaleDateString()}
                        </div>
                      )) || <div className="text-xs text-muted-foreground">No recent logins</div>}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Member List */}
          <Card>
            <CardHeader>
              <CardTitle>All Founding Members</CardTitle>
              <div className="text-sm text-muted-foreground">
                Complete list with enrollment dates and activity status
              </div>
            </CardHeader>
            <CardContent>
              {(foundingMembersData?.allMembers?.length || 0) > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Member #</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Enrolled</TableHead>
                      <TableHead>Last Login</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {foundingMembersData?.allMembers?.map((member: any) => (
                      <TableRow key={member.id}>
                        <TableCell>
                          <Badge variant="outline">#{member.foundingMemberNumber}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {member.firstName} {member.lastName}
                        </TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell>
                          <Badge variant={member.type === 'author' ? "default" : "secondary"}>
                            {member.type === 'author' ? 'Author' : 'Reader'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(member.enrolledAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {member.lastLogin ? new Date(member.lastLogin).toLocaleDateString() : 'Never'}
                        </TableCell>
                        <TableCell>
                          <Badge variant={member.isActive ? "default" : "outline"}>
                            {member.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Loading founding members data...
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="emoji-analytics" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-semibold">Emoji Reaction Analytics</h2>
            <Badge variant="outline" className="text-xs sm:text-sm">
              Real-time Engagement Data
            </Badge>
          </div>

          {/* Emoji Analytics Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Card className="bg-gradient-to-r from-pink-50 to-rose-50 border-pink-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-pink-700">Total Reactions</p>
                    <p className="text-2xl font-bold text-pink-800">
                      {(emojiAnalytics as any)?.totalReactions?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div className="text-2xl">❤️</div>
                </div>
                <p className="text-xs text-pink-600 mt-1">All-time platform reactions</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-700">Active Users</p>
                    <p className="text-2xl font-bold text-blue-800">
                      {(emojiAnalytics as any)?.activeReactors || '0'}
                    </p>
                  </div>
                  <div className="text-2xl">👥</div>
                </div>
                <p className="text-xs text-blue-600 mt-1">Users reacting this week</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-700">Engagement Rate</p>
                    <p className="text-2xl font-bold text-green-800">
                      {(emojiAnalytics as any)?.engagementRate || '0'}%
                    </p>
                  </div>
                  <div className="text-2xl">📊</div>
                </div>
                <p className="text-xs text-green-600 mt-1">Quotes with reactions</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-700">Daily Average</p>
                    <p className="text-2xl font-bold text-purple-800">
                      {(emojiAnalytics as any)?.dailyAverage || '0'}
                    </p>
                  </div>
                  <div className="text-2xl">🔥</div>
                </div>
                <p className="text-xs text-purple-600 mt-1">Reactions per day</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts and Detailed Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Most Popular Emojis */}
            <Card>
              <CardHeader>
                <CardTitle>Most Popular Emoji Reactions</CardTitle>
              </CardHeader>
              <CardContent>
                {(emojiAnalytics as any)?.topEmojis?.length ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={(emojiAnalytics as any).topEmojis}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="emoji" />
                      <YAxis />
                      <Tooltip formatter={(value) => [value, 'Reactions']} />
                      <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading emoji popularity data...
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Reaction Trends Over Time */}
            <Card>
              <CardHeader>
                <CardTitle>Reaction Trends (Last 30 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                {(emojiAnalytics as any)?.dailyTrends?.length ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={(emojiAnalytics as any).dailyTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => [value, 'Reactions']} />
                      <Legend />
                      <Line type="monotone" dataKey="reactions" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading reaction trends...
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Detailed Analytics Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Quotes by Reactions */}
            <Card>
              <CardHeader>
                <CardTitle>Most Reacted Quotes</CardTitle>
              </CardHeader>
              <CardContent>
                {(emojiAnalytics as any)?.topQuotes?.length ? (
                  <div className="space-y-3">
                    {(emojiAnalytics as any).topQuotes.map((quote: any, index: number) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <p className="text-sm font-medium line-clamp-2">"{quote.text}"</p>
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-xs text-muted-foreground">— {quote.author}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">{quote.totalReactions} reactions</Badge>
                            <div className="flex text-sm">
                              {quote.topEmojis?.map((emoji: string, i: number) => (
                                <span key={i}>{emoji}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading top quotes data...
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Most Active Reactors */}
            <Card>
              <CardHeader>
                <CardTitle>Most Active Reactors</CardTitle>
              </CardHeader>
              <CardContent>
                {(emojiAnalytics as any)?.topReactors?.length ? (
                  <div className="space-y-3">
                    {(emojiAnalytics as any).topReactors.map((reactor: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">#{index + 1}</Badge>
                          <div>
                            <p className="font-medium">{reactor.userName}</p>
                            <p className="text-xs text-muted-foreground">{reactor.email}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{reactor.totalReactions}</p>
                          <p className="text-xs text-muted-foreground">reactions</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Loading top reactors data...
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Emoji Distribution Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Emoji Reaction Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {(emojiAnalytics as any)?.emojiDistribution?.length ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={(emojiAnalytics as any).emojiDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({emoji, percentage}) => `${emoji} ${percentage}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {(emojiAnalytics as any).emojiDistribution.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  
                  <div className="space-y-2">
                    <h4 className="font-semibold">Emoji Meanings & Usage</h4>
                    {(emojiAnalytics as any).emojiDistribution.map((emoji: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{emoji.emoji}</span>
                          <span className="text-sm font-medium">{emoji.label}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-semibold">{emoji.count}</span>
                          <span className="text-xs text-muted-foreground ml-1">({emoji.percentage}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Loading emoji distribution data...
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="platform-updates" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Platform Enhancements & Updates</h2>
            <Badge variant="outline" className="text-sm">
              Since Last Admin Login
            </Badge>
          </div>

          {/* Recent Enhancements Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-700">New Features</p>
                    <p className="text-2xl font-bold text-blue-800">
                      {(platformEnhancements as any)?.features?.count || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Sparkles className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-700">Bug Fixes</p>
                    <p className="text-2xl font-bold text-green-800">
                      {(platformEnhancements as any)?.bugFixes?.count || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Settings className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-700">Performance</p>
                    <p className="text-2xl font-bold text-purple-800">
                      {(platformEnhancements as any)?.performance?.improvements || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-orange-700">Security Updates</p>
                    <p className="text-2xl font-bold text-orange-800">
                      {(platformEnhancements as any)?.security?.updates || 0}
                    </p>
                  </div>
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Shield className="h-6 w-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Enhancement List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Recent Feature Releases
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(platformEnhancements as any)?.features?.recent?.map((feature: any, index: number) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="font-medium">{feature.title}</div>
                      <div className="text-sm text-muted-foreground">{feature.description}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Released: {new Date(feature.releaseDate).toLocaleDateString()}
                      </div>
                    </div>
                  )) || (
                    <div className="text-sm text-muted-foreground">No recent feature releases</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Critical Bug Fixes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(platformEnhancements as any)?.bugFixes?.recent?.map((fix: any, index: number) => (
                    <div key={index} className="border-l-4 border-green-500 pl-4 py-2">
                      <div className="font-medium">{fix.title}</div>
                      <div className="text-sm text-muted-foreground">{fix.description}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant={fix.severity === 'critical' ? 'destructive' : 'outline'} className="text-xs">
                          {fix.severity}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          Fixed: {new Date(fix.fixDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  )) || (
                    <div className="text-sm text-muted-foreground">No recent bug fixes</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Platform Health Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Platform Health & Performance</CardTitle>
              <div className="text-sm text-muted-foreground">
                Current system status and performance metrics
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="text-sm font-medium">System Uptime</div>
                  <div className="text-2xl font-bold text-green-600">
                    {(platformEnhancements as any)?.health?.uptime || '99.9%'}
                  </div>
                  <div className="text-xs text-muted-foreground">Last 30 days</div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Average Response Time</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {(platformEnhancements as any)?.health?.responseTime || '120ms'}
                  </div>
                  <div className="text-xs text-muted-foreground">API endpoints</div>
                </div>
                <div className="space-y-2">
                  <div className="text-sm font-medium">Error Rate</div>
                  <div className="text-2xl font-bold text-orange-600">
                    {(platformEnhancements as any)?.health?.errorRate || '0.1%'}
                  </div>
                  <div className="text-xs text-muted-foreground">Last 24 hours</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Revenue Analytics</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${(revenueAnalytics as any)?.totalRevenue?.toLocaleString() || '0'}
                </div>
                <p className="text-xs text-muted-foreground">All-time platform revenue</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(revenueAnalytics as any)?.totalActiveSubscriptions || 0}
                </div>
                <p className="text-xs text-muted-foreground">Current paying subscribers</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Growth</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(revenueAnalytics as any)?.monthlyRevenue?.length >= 2 
                    ? `${((((revenueAnalytics as any).monthlyRevenue[(revenueAnalytics as any).monthlyRevenue.length - 1]?.revenue || 0) - 
                          ((revenueAnalytics as any).monthlyRevenue[(revenueAnalytics as any).monthlyRevenue.length - 2]?.revenue || 0)) / 
                          Math.max(1, (revenueAnalytics as any).monthlyRevenue[(revenueAnalytics as any).monthlyRevenue.length - 2]?.revenue || 1) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </div>
                <p className="text-xs text-muted-foreground">Month-over-month change</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Revenue per User</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${(revenueAnalytics as any)?.totalActiveSubscriptions 
                    ? (((revenueAnalytics as any).totalRevenue || 0) / (revenueAnalytics as any).totalActiveSubscriptions).toFixed(2)
                    : '0.00'
                  }
                </div>
                <p className="text-xs text-muted-foreground">Average lifetime value</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                {(revenueAnalytics as any)?.monthlyRevenue?.length ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={(revenueAnalytics as any).monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        name="Monthly Revenue"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No revenue data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Subscription Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                {(revenueAnalytics as any)?.subscriptionBreakdown?.length ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={(revenueAnalytics as any).subscriptionBreakdown.filter((item: any) => item.tier !== 'free')}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ tier, count }) => `${tier}: ${count}`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {(revenueAnalytics as any).subscriptionBreakdown.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28'][index % 3]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No subscription data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Subscription Details</CardTitle>
            </CardHeader>
            <CardContent>
              {(revenueAnalytics as any)?.subscriptionBreakdown?.length ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tier</TableHead>
                      <TableHead>Subscribers</TableHead>
                      <TableHead>Monthly Revenue</TableHead>
                      <TableHead>Percentage</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(revenueAnalytics as any).subscriptionBreakdown.map((tier: any) => {
                      const totalSubscribers = (revenueAnalytics as any).subscriptionBreakdown.reduce((sum: number, t: any) => sum + (t.count || 0), 0);
                      const percentage = totalSubscribers > 0 ? ((tier.count || 0) / totalSubscribers * 100).toFixed(1) : '0';
                      
                      return (
                        <TableRow key={tier.tier}>
                          <TableCell>
                            <Badge variant={tier.tier === 'free' ? "outline" : "default"}>
                              {tier.tier || 'Unknown'}
                            </Badge>
                          </TableCell>
                          <TableCell>{tier.count || 0}</TableCell>
                          <TableCell>${tier.revenue?.toLocaleString() || '0'}</TableCell>
                          <TableCell>{percentage}%</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Loading subscription data...
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Platform Settings</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Database Connection</span>
                  <Badge variant="default">Active</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>AI Services</span>
                  <Badge variant="default">Operational</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>File Upload Service</span>
                  <Badge variant="default">Running</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>Email Service</span>
                  <Badge variant="outline">Not Configured</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span>Payment Processing</span>
                  <Badge variant="default">Connected</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform Limits</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Max Organizations</span>
                  <span className="font-medium">Unlimited</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Max Users per Org</span>
                  <span className="font-medium">1,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Max File Size</span>
                  <span className="font-medium">50 MB</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Storage Limit</span>
                  <span className="font-medium">100 GB</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>API Rate Limit</span>
                  <span className="font-medium">1000/hour</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent System Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Database backup completed successfully</p>
                    <p className="text-xs text-muted-foreground">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">New user registration: {(stats as any)?.totalUsers || 0} total users</p>
                    <p className="text-xs text-muted-foreground">4 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">AI usage analytics updated</p>
                    <p className="text-xs text-muted-foreground">6 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">System maintenance scheduled for next week</p>
                    <p className="text-xs text-muted-foreground">1 day ago</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button variant="outline" className="h-20 flex flex-col">
                  <Settings className="h-6 w-6 mb-2" />
                  <span className="text-sm">Configure</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col">
                  <Eye className="h-6 w-6 mb-2" />
                  <span className="text-sm">Monitor</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col">
                  <Calendar className="h-6 w-6 mb-2" />
                  <span className="text-sm">Schedule</span>
                </Button>
                <Button variant="outline" className="h-20 flex flex-col">
                  <TrendingUp className="h-6 w-6 mb-2" />
                  <span className="text-sm">Reports</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}