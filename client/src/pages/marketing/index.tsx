import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Mail, 
  Send, 
  Plus, 
  BarChart3, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle,
  Pause,
  Calendar,
  TrendingUp,
  Eye,
  MousePointer,
  Trash2,
  Edit,
  MoreHorizontal
} from "lucide-react";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CampaignMetrics {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  unsubscribed: number;
}

interface Campaign {
  id: number;
  name: string;
  campaignType: string;
  status: string;
  subject: string | null;
  recipientCount: number;
  scheduledAt: string | null;
  sentAt: string | null;
  metrics: CampaignMetrics;
  createdAt: string;
}

interface DashboardStats {
  totalCampaigns: number;
  sentThisMonth: number;
  avgOpenRate: number;
  avgClickRate: number;
  recentCampaigns: Campaign[];
}

const statusColors: Record<string, string> = {
  draft: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
  scheduled: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  sending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  sent: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  paused: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
};

const campaignTypeLabels: Record<string, string> = {
  book_launch: "Book Launch",
  newsletter: "Newsletter",
  promotion: "Promotion",
  event: "Event",
  chapter_alert: "Chapter Alert",
  review_request: "Review Request",
  custom: "Custom"
};

function StatCard({ icon: Icon, label, value, subtext }: { icon: any; label: string; value: string | number; subtext?: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MarketingDashboard() {
  const [, setLocation] = useLocation();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  const { data: dashboardStats, isLoading: isLoadingStats } = useQuery<DashboardStats>({
    queryKey: ["/api/marketing/dashboard"]
  });

  const { data: campaignsData, isLoading: isLoadingCampaigns } = useQuery<{ campaigns: Campaign[]; total: number }>({
    queryKey: ["/api/marketing/campaigns", statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      const response = await fetch(`/api/marketing/campaigns?${params.toString()}`, {
        credentials: "include"
      });
      if (!response.ok) throw new Error("Failed to fetch campaigns");
      return response.json();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (campaignId: number) => {
      return apiRequest("DELETE", `/api/marketing/campaigns/${campaignId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketing/campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["/api/marketing/dashboard"] });
      toast({ title: "Campaign deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete campaign", description: error.message, variant: "destructive" });
    }
  });

  const sendMutation = useMutation({
    mutationFn: async (campaignId: number) => {
      return apiRequest("POST", `/api/marketing/campaigns/${campaignId}/send`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketing/campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["/api/marketing/dashboard"] });
      toast({ title: "Campaign sent!", description: `Sent to ${data.sent} recipients` });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to send campaign", description: error.message, variant: "destructive" });
    }
  });

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Marketing Automation</h1>
          <p className="text-muted-foreground">Create and manage email campaigns to engage your readers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setLocation("/marketing/analytics")} data-testid="button-view-analytics">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
          <Button onClick={() => setLocation("/marketing/campaigns/new")} data-testid="button-create-campaign">
            <Plus className="h-4 w-4 mr-2" />
            Create Campaign
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoadingStats ? (
          <>
            <Skeleton className="h-[120px]" />
            <Skeleton className="h-[120px]" />
            <Skeleton className="h-[120px]" />
            <Skeleton className="h-[120px]" />
          </>
        ) : (
          <>
            <StatCard 
              icon={Mail} 
              label="Total Campaigns" 
              value={dashboardStats?.totalCampaigns || 0} 
            />
            <StatCard 
              icon={Send} 
              label="Sent This Month" 
              value={dashboardStats?.sentThisMonth || 0} 
            />
            <StatCard 
              icon={Eye} 
              label="Avg Open Rate" 
              value={`${dashboardStats?.avgOpenRate || 0}%`} 
              subtext="Industry avg: 20-25%"
            />
            <StatCard 
              icon={MousePointer} 
              label="Avg Click Rate" 
              value={`${dashboardStats?.avgClickRate || 0}%`} 
              subtext="Industry avg: 2-5%"
            />
          </>
        )}
      </div>

      <Tabs defaultValue="campaigns" className="space-y-4">
        <TabsList>
          <TabsTrigger value="campaigns" data-testid="tab-campaigns">
            <Mail className="h-4 w-4 mr-2" />
            Campaigns
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            <BarChart3 className="h-4 w-4 mr-2" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="audiences" data-testid="tab-audiences">
            <Users className="h-4 w-4 mr-2" />
            Audiences
          </TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Your Campaigns</CardTitle>
                  <CardDescription>Manage your email marketing campaigns</CardDescription>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Campaigns</SelectItem>
                    <SelectItem value="draft">Drafts</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {isLoadingCampaigns ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : campaignsData?.campaigns.length === 0 ? (
                <div className="text-center py-12">
                  <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No campaigns yet</h3>
                  <p className="text-muted-foreground mb-4">Create your first email campaign to engage your readers</p>
                  <Button onClick={() => setLocation("/marketing/campaigns/new")} data-testid="button-create-first-campaign">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Campaign
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Campaign</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Recipients</TableHead>
                      <TableHead>Performance</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {campaignsData?.campaigns.map((campaign) => (
                      <TableRow key={campaign.id} data-testid={`row-campaign-${campaign.id}`}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{campaign.name}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                              {campaign.subject || "No subject"}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {campaignTypeLabels[campaign.campaignType] || campaign.campaignType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[campaign.status]}>
                            {campaign.status === "draft" && <Edit className="h-3 w-3 mr-1" />}
                            {campaign.status === "scheduled" && <Calendar className="h-3 w-3 mr-1" />}
                            {campaign.status === "sending" && <Clock className="h-3 w-3 mr-1" />}
                            {campaign.status === "sent" && <CheckCircle className="h-3 w-3 mr-1" />}
                            {campaign.status === "paused" && <Pause className="h-3 w-3 mr-1" />}
                            {campaign.status === "cancelled" && <XCircle className="h-3 w-3 mr-1" />}
                            {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>{campaign.recipientCount || 0}</TableCell>
                        <TableCell>
                          {campaign.status === "sent" && campaign.metrics ? (
                            <div className="text-sm">
                              <span className="text-green-600">{((campaign.metrics.opened / (campaign.metrics.sent || 1)) * 100).toFixed(1)}% open</span>
                              <span className="mx-1">•</span>
                              <span className="text-blue-600">{((campaign.metrics.clicked / (campaign.metrics.sent || 1)) * 100).toFixed(1)}% click</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {campaign.sentAt 
                            ? format(new Date(campaign.sentAt), "MMM d, yyyy")
                            : campaign.scheduledAt 
                              ? format(new Date(campaign.scheduledAt), "MMM d, yyyy")
                              : format(new Date(campaign.createdAt), "MMM d, yyyy")
                          }
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-campaign-menu-${campaign.id}`}>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setLocation(`/marketing/campaigns/${campaign.id}`)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              {campaign.status === "draft" && (
                                <>
                                  <DropdownMenuItem onClick={() => setLocation(`/marketing/campaigns/${campaign.id}/edit`)}>
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => sendMutation.mutate(campaign.id)}>
                                    <Send className="h-4 w-4 mr-2" />
                                    Send Now
                                  </DropdownMenuItem>
                                </>
                              )}
                              {campaign.status !== "sending" && (
                                <DropdownMenuItem 
                                  onClick={() => deleteMutation.mutate(campaign.id)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <TemplatesTab />
        </TabsContent>

        <TabsContent value="audiences" className="space-y-4">
          <AudiencesTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TemplatesTab() {
  const { data: templates, isLoading } = useQuery<any[]>({
    queryKey: ["/api/marketing/templates"]
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Skeleton className="h-[200px]" />
        <Skeleton className="h-[200px]" />
        <Skeleton className="h-[200px]" />
      </div>
    );
  }

  if (!templates || templates.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No templates available</h3>
          <p className="text-muted-foreground">Templates will be added by administrators</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((template: any) => (
        <Card key={template.id} className="hover:shadow-lg transition-shadow" data-testid={`card-template-${template.id}`}>
          <CardHeader>
            <CardTitle className="text-lg">{template.name}</CardTitle>
            <CardDescription>{template.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <Badge variant="outline">{campaignTypeLabels[template.category] || template.category}</Badge>
              {template.isAccessible ? (
                <Badge className="bg-green-100 text-green-800">Available</Badge>
              ) : (
                <Badge variant="secondary">Upgrade Required</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AudiencesTab() {
  const { data: audiences, isLoading } = useQuery<any[]>({
    queryKey: ["/api/marketing/audiences"]
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Audience Segments</CardTitle>
            <CardDescription>Create targeted segments for your campaigns</CardDescription>
          </div>
          <Button variant="outline" data-testid="button-create-audience">
            <Plus className="h-4 w-4 mr-2" />
            Create Segment
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {!audiences || audiences.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No audience segments</h3>
            <p className="text-muted-foreground">Create segments to target specific reader groups</p>
          </div>
        ) : (
          <div className="space-y-3">
            {audiences.map((audience: any) => (
              <div key={audience.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`row-audience-${audience.id}`}>
                <div>
                  <p className="font-medium">{audience.name}</p>
                  <p className="text-sm text-muted-foreground">{audience.description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant="secondary">{audience.memberCount} members</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
