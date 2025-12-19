import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft,
  BarChart3, 
  TrendingUp,
  DollarSign,
  Target,
  Users,
  MousePointer,
  Eye,
  Download,
  Calendar as CalendarIcon,
  RefreshCw,
  Smartphone,
  Monitor,
  Tablet,
  HelpCircle,
  ShoppingCart,
  CreditCard,
  BookOpen,
  MessageSquare,
  Coins
} from "lucide-react";
import { format, subDays } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
  FunnelChart,
  Funnel,
  LabelList,
} from "recharts";

interface AdvancedAnalytics {
  overview: {
    totalSent: number;
    totalOpened: number;
    totalClicked: number;
    totalConversions: number;
    totalRevenue: number;
    avgOpenRate: number;
    avgClickRate: number;
    avgConversionRate: number;
  };
  funnel: { stage: string; count: number; rate: number }[];
  deviceBreakdown: { device: string; count: number; percentage: number }[];
  performanceByType: { type: string; sent: number; openRate: number; clickRate: number; conversions: number }[];
  timeline: { date: string; sent: number; opened: number; clicked: number; conversions: number }[];
}

interface Campaign {
  id: number;
  name: string;
  campaignType: string;
  status: string;
}

interface ComparisonData {
  id: number;
  name: string;
  type: string;
  sent: number;
  openRate: number;
  clickRate: number;
  conversions: number;
  revenue: number;
  roi: number;
}

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
const FUNNEL_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444'];

const deviceIcons: Record<string, any> = {
  desktop: Monitor,
  mobile: Smartphone,
  tablet: Tablet,
  unknown: HelpCircle
};

const conversionTypeLabels: Record<string, { label: string; icon: any }> = {
  book_purchase: { label: "Book Purchase", icon: BookOpen },
  subscription_upgrade: { label: "Subscription Upgrade", icon: CreditCard },
  book_club_join: { label: "Book Club Join", icon: Users },
  chapter_purchase: { label: "Chapter Purchase", icon: ShoppingCart },
  tip: { label: "Tip/Donation", icon: Coins },
  other: { label: "Other", icon: MessageSquare }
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

function StatCard({ icon: Icon, label, value, subtext, trend }: { 
  icon: any; 
  label: string; 
  value: string | number; 
  subtext?: string;
  trend?: "up" | "down" | "neutral";
}) {
  return (
    <Card data-testid={`stat-card-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-full bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold">{value}</p>
              {trend && trend !== "neutral" && (
                <TrendingUp className={`h-4 w-4 ${trend === "up" ? "text-green-500" : "text-red-500 rotate-180"}`} />
              )}
            </div>
            {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MarketingAnalytics() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: subDays(new Date(), 30),
    to: new Date()
  });
  const [selectedCampaigns, setSelectedCampaigns] = useState<number[]>([]);

  const { data: analytics, isLoading: isLoadingAnalytics, refetch: refetchAnalytics } = useQuery<AdvancedAnalytics>({
    queryKey: ["/api/marketing/analytics/advanced", dateRange.from.toISOString(), dateRange.to.toISOString()],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("startDate", dateRange.from.toISOString());
      params.set("endDate", dateRange.to.toISOString());
      const response = await fetch(`/api/marketing/analytics/advanced?${params.toString()}`, {
        credentials: "include"
      });
      if (!response.ok) throw new Error("Failed to fetch analytics");
      return response.json();
    }
  });

  const { data: campaignsData } = useQuery<{ campaigns: Campaign[] }>({
    queryKey: ["/api/marketing/campaigns"],
    queryFn: async () => {
      const response = await fetch("/api/marketing/campaigns", { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch campaigns");
      return response.json();
    }
  });

  const { data: comparisonData, isLoading: isLoadingComparison } = useQuery<ComparisonData[]>({
    queryKey: ["/api/marketing/analytics/compare", selectedCampaigns],
    queryFn: async () => {
      if (selectedCampaigns.length < 2) return [];
      const response = await fetch("/api/marketing/analytics/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ campaignIds: selectedCampaigns })
      });
      if (!response.ok) throw new Error("Failed to compare campaigns");
      return response.json();
    },
    enabled: selectedCampaigns.length >= 2
  });

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const params = new URLSearchParams();
      params.set("format", format);
      params.set("startDate", dateRange.from.toISOString());
      params.set("endDate", dateRange.to.toISOString());
      
      const response = await fetch(`/api/marketing/analytics/export?${params.toString()}`, {
        credentials: "include"
      });
      
      if (!response.ok) throw new Error("Failed to export analytics");
      
      const blob = await response.blob();
      const filename = `marketing-analytics-${format === 'csv' ? 'report.csv' : 'data.json'}`;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Export Complete",
        description: `Analytics exported as ${format.toUpperCase()}`
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export analytics data",
        variant: "destructive"
      });
    }
  };

  const toggleCampaignSelection = (campaignId: number) => {
    setSelectedCampaigns(prev => 
      prev.includes(campaignId) 
        ? prev.filter(id => id !== campaignId)
        : [...prev, campaignId]
    );
  };

  const formatRevenue = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setLocation("/marketing")}
            data-testid="button-back-to-marketing"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Marketing Analytics</h1>
            <p className="text-muted-foreground">Track campaign performance, ROI, and conversions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetchAnalytics()}
            data-testid="button-refresh-analytics"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleExport('csv')}
            data-testid="button-export-csv"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleExport('json')}
            data-testid="button-export-json"
          >
            <Download className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="justify-start text-left font-normal" data-testid="button-date-range">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {format(dateRange.from, "MMM d, yyyy")} - {format(dateRange.to, "MMM d, yyyy")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              selected={{ from: dateRange.from, to: dateRange.to }}
              onSelect={(range) => {
                if (range?.from && range?.to) {
                  setDateRange({ from: range.from, to: range.to });
                }
              }}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setDateRange({ from: subDays(new Date(), 7), to: new Date() })}
          data-testid="button-last-7-days"
        >
          Last 7 Days
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setDateRange({ from: subDays(new Date(), 30), to: new Date() })}
          data-testid="button-last-30-days"
        >
          Last 30 Days
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setDateRange({ from: subDays(new Date(), 90), to: new Date() })}
          data-testid="button-last-90-days"
        >
          Last 90 Days
        </Button>
      </div>

      {isLoadingAnalytics ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard 
              icon={Users} 
              label="Total Sent" 
              value={analytics?.overview.totalSent.toLocaleString() || "0"} 
              subtext="Emails delivered"
            />
            <StatCard 
              icon={Eye} 
              label="Open Rate" 
              value={`${analytics?.overview.avgOpenRate || 0}%`} 
              subtext={`${analytics?.overview.totalOpened.toLocaleString() || 0} opened`}
            />
            <StatCard 
              icon={MousePointer} 
              label="Click Rate" 
              value={`${analytics?.overview.avgClickRate || 0}%`} 
              subtext={`${analytics?.overview.totalClicked.toLocaleString() || 0} clicked`}
            />
            <StatCard 
              icon={Target} 
              label="Conversions" 
              value={analytics?.overview.totalConversions.toLocaleString() || "0"} 
              subtext={`${analytics?.overview.avgConversionRate || 0}% rate`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <StatCard 
              icon={DollarSign} 
              label="Total Revenue" 
              value={formatRevenue(analytics?.overview.totalRevenue || 0)} 
              subtext="From email campaigns"
            />
            <StatCard 
              icon={TrendingUp} 
              label="Revenue per Email" 
              value={analytics?.overview.totalSent ? formatRevenue(Math.round((analytics.overview.totalRevenue || 0) / analytics.overview.totalSent)) : "$0.00"} 
              subtext="Average per sent email"
            />
            <StatCard 
              icon={BarChart3} 
              label="Conversion Value" 
              value={analytics?.overview.totalConversions ? formatRevenue(Math.round((analytics.overview.totalRevenue || 0) / analytics.overview.totalConversions)) : "$0.00"} 
              subtext="Average per conversion"
            />
          </div>

          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList data-testid="analytics-tabs">
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="funnel" data-testid="tab-funnel">Conversion Funnel</TabsTrigger>
              <TabsTrigger value="devices" data-testid="tab-devices">Devices</TabsTrigger>
              <TabsTrigger value="performance" data-testid="tab-performance">By Campaign Type</TabsTrigger>
              <TabsTrigger value="compare" data-testid="tab-compare">Compare</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Timeline</CardTitle>
                  <CardDescription>Daily email engagement over the selected period</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics?.timeline || []}>
                        <defs>
                          <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorClicked" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorConversions" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(value) => format(new Date(value), "MMM d")}
                          className="text-xs"
                        />
                        <YAxis className="text-xs" />
                        <Tooltip 
                          labelFormatter={(value) => format(new Date(value), "MMM d, yyyy")}
                          contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                        />
                        <Legend />
                        <Area type="monotone" dataKey="sent" name="Sent" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSent)" />
                        <Area type="monotone" dataKey="opened" name="Opened" stroke="#22c55e" fillOpacity={1} fill="url(#colorOpened)" />
                        <Area type="monotone" dataKey="clicked" name="Clicked" stroke="#f59e0b" fillOpacity={1} fill="url(#colorClicked)" />
                        <Area type="monotone" dataKey="conversions" name="Conversions" stroke="#ef4444" fillOpacity={1} fill="url(#colorConversions)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="funnel">
              <Card>
                <CardHeader>
                  <CardTitle>Conversion Funnel</CardTitle>
                  <CardDescription>Track how users progress through your email campaigns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      {analytics?.funnel.map((stage, index) => (
                        <div key={stage.stage} className="relative">
                          <div 
                            className="h-16 rounded-lg flex items-center justify-between px-4"
                            style={{ 
                              backgroundColor: FUNNEL_COLORS[index],
                              width: `${Math.max(stage.rate, 20)}%`,
                              opacity: 0.8 + (index * 0.05)
                            }}
                          >
                            <span className="text-white font-medium">{stage.stage}</span>
                            <span className="text-white font-bold">{stage.count.toLocaleString()}</span>
                          </div>
                          <span className="absolute right-0 top-1/2 -translate-y-1/2 text-sm text-muted-foreground ml-2">
                            {stage.rate}%
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-4">
                      <h4 className="font-semibold">Funnel Insights</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        {analytics?.funnel && analytics.funnel.length >= 2 && (
                          <>
                            <p>
                              <strong>Open Rate Drop-off:</strong> {100 - (analytics.funnel[1]?.rate || 0)}% of emails are not opened
                            </p>
                            <p>
                              <strong>Click-to-Open Rate:</strong> {analytics.funnel[1]?.count ? Math.round((analytics.funnel[2]?.count || 0) / analytics.funnel[1].count * 100) : 0}% of openers click
                            </p>
                            <p>
                              <strong>Click-to-Conversion:</strong> {analytics.funnel[2]?.count ? Math.round((analytics.funnel[3]?.count || 0) / analytics.funnel[2].count * 100) : 0}% of clickers convert
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="devices">
              <Card>
                <CardHeader>
                  <CardTitle>Device Breakdown</CardTitle>
                  <CardDescription>How recipients access your emails</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics?.deviceBreakdown || []}
                            dataKey="count"
                            nameKey="device"
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            label={({ device, percentage }) => `${device}: ${percentage}%`}
                          >
                            {analytics?.deviceBreakdown.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-4">
                      {analytics?.deviceBreakdown.map((device, index) => {
                        const Icon = deviceIcons[device.device] || HelpCircle;
                        return (
                          <div key={device.device} className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                            <div 
                              className="p-3 rounded-full"
                              style={{ backgroundColor: COLORS[index % COLORS.length] + '20' }}
                            >
                              <Icon 
                                className="h-6 w-6" 
                                style={{ color: COLORS[index % COLORS.length] }}
                              />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium capitalize">{device.device}</p>
                              <p className="text-sm text-muted-foreground">{device.count.toLocaleString()} opens</p>
                            </div>
                            <span className="text-2xl font-bold">{device.percentage}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="performance">
              <Card>
                <CardHeader>
                  <CardTitle>Performance by Campaign Type</CardTitle>
                  <CardDescription>Compare how different campaign types perform</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.performanceByType || []}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="type" 
                          tickFormatter={(value) => campaignTypeLabels[value] || value}
                          className="text-xs"
                        />
                        <YAxis className="text-xs" />
                        <Tooltip 
                          labelFormatter={(value) => campaignTypeLabels[value] || value}
                          contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                        />
                        <Legend />
                        <Bar dataKey="openRate" name="Open Rate %" fill="#3b82f6" />
                        <Bar dataKey="clickRate" name="Click Rate %" fill="#22c55e" />
                        <Bar dataKey="conversions" name="Conversions" fill="#f59e0b" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2">Type</th>
                          <th className="text-right py-2">Sent</th>
                          <th className="text-right py-2">Open Rate</th>
                          <th className="text-right py-2">Click Rate</th>
                          <th className="text-right py-2">Conversions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analytics?.performanceByType.map(perf => (
                          <tr key={perf.type} className="border-b">
                            <td className="py-2">{campaignTypeLabels[perf.type] || perf.type}</td>
                            <td className="text-right py-2">{perf.sent.toLocaleString()}</td>
                            <td className="text-right py-2">{perf.openRate}%</td>
                            <td className="text-right py-2">{perf.clickRate}%</td>
                            <td className="text-right py-2">{perf.conversions}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="compare">
              <Card>
                <CardHeader>
                  <CardTitle>Campaign Comparison</CardTitle>
                  <CardDescription>Select 2 or more campaigns to compare their performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="col-span-1">
                      <h4 className="font-medium mb-2">Select Campaigns</h4>
                      <div className="space-y-2 max-h-[300px] overflow-y-auto border rounded-lg p-3">
                        {campaignsData?.campaigns.filter(c => c.status === 'sent').map(campaign => (
                          <div key={campaign.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`campaign-${campaign.id}`}
                              checked={selectedCampaigns.includes(campaign.id)}
                              onCheckedChange={() => toggleCampaignSelection(campaign.id)}
                              data-testid={`checkbox-campaign-${campaign.id}`}
                            />
                            <Label htmlFor={`campaign-${campaign.id}`} className="text-sm cursor-pointer">
                              {campaign.name}
                            </Label>
                          </div>
                        ))}
                        {!campaignsData?.campaigns.filter(c => c.status === 'sent').length && (
                          <p className="text-sm text-muted-foreground">No sent campaigns to compare</p>
                        )}
                      </div>
                    </div>
                    <div className="col-span-2">
                      {selectedCampaigns.length < 2 ? (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                          <p>Select at least 2 campaigns to compare</p>
                        </div>
                      ) : isLoadingComparison ? (
                        <Skeleton className="h-[300px]" />
                      ) : (
                        <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={comparisonData || []} layout="vertical">
                              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                              <XAxis type="number" className="text-xs" />
                              <YAxis 
                                type="category" 
                                dataKey="name" 
                                width={150}
                                className="text-xs"
                              />
                              <Tooltip 
                                contentStyle={{ backgroundColor: 'hsl(var(--background))', border: '1px solid hsl(var(--border))' }}
                              />
                              <Legend />
                              <Bar dataKey="openRate" name="Open Rate %" fill="#3b82f6" />
                              <Bar dataKey="clickRate" name="Click Rate %" fill="#22c55e" />
                              <Bar dataKey="roi" name="ROI %" fill="#f59e0b" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                  {comparisonData && comparisonData.length >= 2 && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2">Campaign</th>
                            <th className="text-right py-2">Sent</th>
                            <th className="text-right py-2">Open Rate</th>
                            <th className="text-right py-2">Click Rate</th>
                            <th className="text-right py-2">Conversions</th>
                            <th className="text-right py-2">Revenue</th>
                            <th className="text-right py-2">ROI</th>
                          </tr>
                        </thead>
                        <tbody>
                          {comparisonData.map(c => (
                            <tr key={c.id} className="border-b">
                              <td className="py-2">{c.name}</td>
                              <td className="text-right py-2">{c.sent.toLocaleString()}</td>
                              <td className="text-right py-2">{c.openRate}%</td>
                              <td className="text-right py-2">{c.clickRate}%</td>
                              <td className="text-right py-2">{c.conversions}</td>
                              <td className="text-right py-2">{formatRevenue(c.revenue)}</td>
                              <td className="text-right py-2 font-medium" style={{ color: c.roi > 0 ? '#22c55e' : c.roi < 0 ? '#ef4444' : undefined }}>
                                {c.roi > 0 ? '+' : ''}{c.roi}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
