import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DashboardWidgetRenderer } from '@/components/dashboard-widget-renderer';
import { 
  BarChart3, 
  LineChart as LineChartIcon, 
  PieChart as PieChartIcon, 
  Users, 
  TrendingUp, 
  Calendar, 
  Settings, 
  Save, 
  Share2, 
  Download, 
  Plus, 
  Trash2, 
  Edit, 
  Eye,
  Palette,
  Layout,
  Filter,
  Database,
  Layers,
  Target,
  Globe,
  Building2,
  Crown,
  RefreshCw
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart as RechartsLineChart, Line, PieChart as RechartsPieChart, Cell, AreaChart, Area, RadialBarChart, RadialBar, ScatterChart, Scatter } from 'recharts';

interface DashboardWidget {
  id: string;
  type: 'bar' | 'line' | 'pie' | 'area' | 'radial' | 'scatter' | 'metric' | 'table';
  title: string;
  dataSource: string;
  configuration: {
    xAxis?: string;
    yAxis?: string;
    groupBy?: string;
    aggregation?: 'sum' | 'avg' | 'count' | 'max' | 'min';
    timeRange?: string;
    filters?: Record<string, any>;
    colors?: string[];
    size?: 'small' | 'medium' | 'large';
    /** allow configuration override */
    dataSource?: string;
  };
  position: { x: number; y: number; width: number; height: number };
}

interface CustomDashboard {
  id: string;
  name: string;
  description: string;
  widgets: DashboardWidget[];
  isShared: boolean;
  isPublic: boolean;
  brandingConfig?: {
    logo?: string;
    primaryColor?: string;
    secondaryColor?: string;
    fontFamily?: string;
  };
  collaborators: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

const DATA_SOURCES = [
  { value: 'platform_analytics', label: 'Platform Analytics' },
  { value: 'user_engagement', label: 'User Engagement' },
  { value: 'revenue_metrics', label: 'Revenue Metrics' },
  { value: 'content_performance', label: 'Content Performance' },
  { value: 'author_analytics', label: 'Author Analytics' },
  { value: 'reader_analytics', label: 'Reader Analytics' },
  { value: 'subscription_data', label: 'Subscription Data' },
  { value: 'real_time_metrics', label: 'Real-Time Metrics' }
];

const WIDGET_TYPES = [
  { value: 'bar', label: 'Bar Chart', icon: BarChart3 },
  { value: 'line', label: 'Line Chart', icon: LineChartIcon },
  { value: 'pie', label: 'Pie Chart', icon: PieChartIcon },
  { value: 'area', label: 'Area Chart', icon: TrendingUp },
  { value: 'radial', label: 'Radial Chart', icon: Target },
  { value: 'scatter', label: 'Scatter Plot', icon: Database },
  { value: 'metric', label: 'Metric Card', icon: Users },
  { value: 'table', label: 'Data Table', icon: Layout }
];

const TIME_RANGES = [
  { value: '1d', label: 'Last 24 Hours' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: '6m', label: 'Last 6 Months' },
  { value: '1y', label: 'Last Year' }
];

// Default color palette for charts
const CHART_COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#06B6D4', '#84CC16', '#F43F5E', '#A855F7', '#0EA5E9'
];

export default function CustomReportingDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [selectedDashboard, setSelectedDashboard] = useState<CustomDashboard | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedWidget, setSelectedWidget] = useState<DashboardWidget | null>(null);
  const [showWidgetEditor, setShowWidgetEditor] = useState(false);
  const [showBrandingEditor, setShowBrandingEditor] = useState(false);
  const [showFiltersDialog, setShowFiltersDialog] = useState(false);
  const [dashboardName, setDashboardName] = useState('');
  const [dashboardDescription, setDashboardDescription] = useState('');
  const [globalTimeRange, setGlobalTimeRange] = useState('30d');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [widgetData, setWidgetData] = useState<Record<string, any>>({});
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user dashboards
  const { data: dashboards = [], isLoading: dashboardsLoading } = useQuery<CustomDashboard[]>({
    queryKey: ['/api/custom-dashboards'],
    enabled: isAuthenticated,
  });

  // Auto-refresh mechanism
  useEffect(() => {
    if (!autoRefresh || !selectedDashboard) return;

    const interval = setInterval(() => {
      refreshAllWidgets();
    }, refreshInterval * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, selectedDashboard]);

  // Load widget data when dashboard is selected
  useEffect(() => {
    if (selectedDashboard?.widgets) {
      loadAllWidgetData();
    }
  }, [selectedDashboard, globalTimeRange]);

  // Mutation for fetching widget data
  const fetchWidgetDataMutation = useMutation({
    mutationFn: async (params: { dataSource: string; timeRange: string; filters?: any }) => {
      // apiRequest signature: (url, method, body)
      return apiRequest('/api/dashboard/widget-data', 'POST', params);
    }
  });

  // Mutation for dashboard export
  const exportDashboardMutation = useMutation({
    mutationFn: async (params: { dashboardId: string; format: string }) => {
      const response = await fetch('/api/dashboard/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard-${params.dashboardId}.${params.format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      toast({ title: "Export completed", description: "Dashboard data has been exported successfully." });
    },
    onError: () => {
      toast({ title: "Export failed", description: "Failed to export dashboard data.", variant: "destructive" });
    }
  });

  // Load data for all widgets
  const loadAllWidgetData = async () => {
    if (!selectedDashboard?.widgets) return;

    const newWidgetData: Record<string, any> = {};

    for (const widget of selectedDashboard.widgets) {
      try {
        const response: any = await fetchWidgetDataMutation.mutateAsync({
          dataSource: widget.configuration?.dataSource || widget.dataSource || 'platform_analytics',
          timeRange: widget.configuration?.timeRange || globalTimeRange,
          filters: widget.configuration?.filters
        });

        // normalize possible shapes {data: ...} or raw array/object
        const payload = response && 'data' in (response as any) ? (response as any).data : response;
        newWidgetData[widget.id] = payload;
      } catch (error) {
        console.error(`Error loading data for widget ${widget.id}:`, error);
        newWidgetData[widget.id] = [];
      }
    }

    setWidgetData(newWidgetData);
    setLastRefresh(new Date());
  };

  // Refresh all widgets
  const refreshAllWidgets = () => {
    loadAllWidgetData();
    toast({ title: "Data refreshed", description: "All widget data has been updated." });
  };

  // Refresh single widget
  const refreshWidget = async (widget: DashboardWidget) => {
    try {
      const response: any = await fetchWidgetDataMutation.mutateAsync({
        dataSource: widget.configuration?.dataSource || widget.dataSource || 'platform_analytics',
        timeRange: widget.configuration?.timeRange || globalTimeRange,
        filters: widget.configuration?.filters
      });

      const payload = response && 'data' in (response as any) ? (response as any).data : response;

      setWidgetData(prev => ({
        ...prev,
        [widget.id]: payload
      }));

      toast({ title: "Widget refreshed", description: `${widget.title} data has been updated.` });
    } catch (error) {
      toast({ title: "Refresh failed", description: "Failed to refresh widget data.", variant: "destructive" });
    }
  };

  // Export dashboard
  const handleExport = (format: 'json' | 'csv' | 'pdf') => {
    if (!selectedDashboard) return;

    exportDashboardMutation.mutate({
      dashboardId: selectedDashboard.id,
      format
    });
  };

  // Fetch shared dashboards
  const { data: sharedDashboards = [], isLoading: sharedLoading } = useQuery<CustomDashboard[]>({
    queryKey: ['/api/custom-dashboards/shared'],
    enabled: isAuthenticated,
  });

  // Fetch dashboard data for preview
  const { data: dashboardData = {}, isLoading: dataLoading } = useQuery<Record<string, any[]>>({
    queryKey: ['/api/custom-dashboards/data', selectedDashboard?.id],
    enabled: !!selectedDashboard?.id,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Create dashboard mutation
  const createDashboardMutation = useMutation({
    mutationFn: async (data: Partial<CustomDashboard>) => {
      return await apiRequest('/api/custom-dashboards', 'POST', data);
    },
    onSuccess: () => {
      toast({
        title: "Dashboard Created",
        description: "Your custom dashboard has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/custom-dashboards'] });
      setDashboardName('');
      setDashboardDescription('');
    },
    onError: (error: any) => {
      toast({
        title: "Creation Failed",
        description: error.message || "Failed to create dashboard.",
        variant: "destructive",
      });
    },
  });

  // Update dashboard mutation
  const updateDashboardMutation = useMutation({
    mutationFn: async (data: CustomDashboard) => {
      return await apiRequest(`/api/custom-dashboards/${data.id}`, 'PUT', data);
    },
    onSuccess: () => {
      toast({
        title: "Dashboard Updated",
        description: "Your dashboard has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/custom-dashboards'] });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update dashboard.",
        variant: "destructive",
      });
    },
  });

  // Share dashboard mutation
  const shareDashboardMutation = useMutation({
    mutationFn: async ({ dashboardId, collaborators }: { dashboardId: string; collaborators: string[] }) => {
      return await apiRequest(`/api/custom-dashboards/${dashboardId}/share`, 'POST', { collaborators });
    },
    onSuccess: () => {
      toast({
        title: "Dashboard Shared",
        description: "Dashboard has been shared with collaborators.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/custom-dashboards'] });
    },
    onError: (error: any) => {
      toast({
        title: "Sharing Failed",
        description: error.message || "Failed to share dashboard.",
        variant: "destructive",
      });
    },
  });

  const handleCreateDashboard = () => {
    if (!dashboardName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a dashboard name.",
        variant: "destructive",
      });
      return;
    }

    const newDashboard: Partial<CustomDashboard> = {
      name: dashboardName,
      description: dashboardDescription,
      widgets: [],
      isShared: false,
      isPublic: false,
      collaborators: [],
    };

    createDashboardMutation.mutate(newDashboard);
  };

  const handleSaveDashboard = () => {
    if (selectedDashboard) {
      updateDashboardMutation.mutate(selectedDashboard);
    }
  };

  const addWidget = (widgetType: string) => {
    if (!selectedDashboard) return;

    const newWidget: DashboardWidget = {
      id: `widget-${Date.now()}`,
      type: widgetType as any,
      title: `New ${widgetType} Chart`,
      dataSource: 'platform_analytics',
      configuration: {
        timeRange: '30d',
        aggregation: 'count',
        colors: CHART_COLORS,
        size: 'medium',
      },
      position: { x: 0, y: 0, width: 6, height: 4 },
    };

    setSelectedDashboard({
      ...selectedDashboard,
      widgets: [...selectedDashboard.widgets, newWidget],
    });
    setSelectedWidget(newWidget);
    setShowWidgetEditor(true);
  };

  const updateWidget = (updatedWidget: DashboardWidget) => {
    if (!selectedDashboard) return;

    setSelectedDashboard({
      ...selectedDashboard,
      widgets: selectedDashboard.widgets.map(w => 
        w.id === updatedWidget.id ? updatedWidget : w
      ),
    });
  };

  const removeWidget = (widgetId: string) => {
    if (!selectedDashboard) return;

    setSelectedDashboard({
      ...selectedDashboard,
      widgets: selectedDashboard.widgets.filter(w => w.id !== widgetId),
    });
  };

  const renderWidget = (widget: DashboardWidget) => {
    const data = dashboardData[widget.id] || [];
    const colors = widget.configuration.colors || CHART_COLORS;

    switch (widget.type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={widget.configuration.xAxis || 'name'} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={widget.configuration.yAxis || 'value'} fill={colors[0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={widget.configuration.xAxis || 'name'} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey={widget.configuration.yAxis || 'value'} 
                stroke={colors[0]} 
                strokeWidth={2}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Tooltip />
              <Legend />
              {/* Cells will be provided by DashboardWidgetRenderer if needed */}
            </RechartsPieChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={widget.configuration.xAxis || 'name'} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area 
                type="monotone" 
                dataKey={widget.configuration.yAxis || 'value'} 
                stroke={colors[0]} 
                fill={colors[0]} 
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'metric':
        const metricValue = data && data.length > 0 ? (data[0]?.value ?? 0) : 0;
        return (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="text-3xl font-bold text-primary">{metricValue}</div>
            <div className="text-sm text-muted-foreground mt-2">{widget.title}</div>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            No visualization available
          </div>
        );
    }
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Custom Reporting Dashboard</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Build and customize analytics dashboards with advanced visualizations
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          {selectedDashboard && (
            <>
              <Select value={globalTimeRange} onValueChange={setGlobalTimeRange}>
                <SelectTrigger className="w-full sm:w-auto">
                  <Calendar className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Time Range" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_RANGES.map(range => (
                    <SelectItem key={range.value} value={range.value}>
                      {range.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button onClick={() => setShowFiltersDialog(true)} variant="outline">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>

              <Button onClick={refreshAllWidgets} variant="outline" disabled={fetchWidgetDataMutation.isPending}>
                <RefreshCw className={`w-4 h-4 mr-2 ${fetchWidgetDataMutation.isPending ? 'animate-spin' : ''}`} />
                Refresh
              </Button>

              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Export Dashboard</DialogTitle>
                    <DialogDescription>
                      Choose the format for exporting your dashboard data
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Button 
                      onClick={() => handleExport('json')} 
                      className="w-full"
                      disabled={exportDashboardMutation.isPending}
                    >
                      Export as JSON
                    </Button>
                    <Button 
                      onClick={() => handleExport('csv')} 
                      className="w-full"
                      disabled={exportDashboardMutation.isPending}
                    >
                      Export as CSV
                    </Button>
                    <Button 
                      onClick={() => handleExport('pdf')} 
                      className="w-full"
                      disabled={exportDashboardMutation.isPending}
                    >
                      Export as PDF
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}

          <Button 
            onClick={() => setShowBrandingEditor(true)}
            variant="outline"
            className="w-full sm:w-auto"
          >
            <Palette className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">White-Label Config</span>
            <span className="sm:hidden">Branding</span>
          </Button>
          <Button className="w-full sm:w-auto" onClick={handleCreateDashboard}>
            <Plus className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Create Dashboard</span>
            <span className="sm:hidden">Create</span>
          </Button>
        </div>
      </div>

      <Tabs defaultValue="my-dashboards" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-3 h-11 sm:h-10">
          <TabsTrigger value="my-dashboards" className="text-xs sm:text-sm">
            My Dashboards
          </TabsTrigger>
          <TabsTrigger value="shared" className="text-xs sm:text-sm">
            Shared
          </TabsTrigger>
          <TabsTrigger value="builder" className="text-xs sm:text-sm">
            Builder
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-dashboards" className="space-y-4 sm:space-y-6">
          <div className="grid gap-4 sm:gap-6">
            {/* Create New Dashboard */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">Create New Dashboard</CardTitle>
                <CardDescription className="text-sm">
                  Build a custom analytics dashboard with drag-and-drop widgets
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dashboard-name">Dashboard Name</Label>
                    <Input
                      id="dashboard-name"
                      placeholder="Enter dashboard name"
                      value={dashboardName}
                      onChange={(e) => setDashboardName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dashboard-description">Description</Label>
                    <Input
                      id="dashboard-description"
                      placeholder="Enter description"
                      value={dashboardDescription}
                      onChange={(e) => setDashboardDescription(e.target.value)}
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleCreateDashboard}
                  disabled={createDashboardMutation.isPending}
                  className="w-full sm:w-auto"
                >
                  {createDashboardMutation.isPending ? 'Creating...' : 'Create Dashboard'}
                </Button>
              </CardContent>
            </Card>

            {/* Existing Dashboards */}
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {dashboards.map((dashboard: CustomDashboard) => (
                <Card key={dashboard.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{dashboard.name}</CardTitle>
                      <div className="flex items-center gap-1">
                        {dashboard.isShared && (
                          <Badge variant="secondary" className="text-xs">
                            <Share2 className="w-3 h-3 mr-1" />
                            Shared
                          </Badge>
                        )}
                        {dashboard.isPublic && (
                          <Badge variant="outline" className="text-xs">
                            Public
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardDescription className="text-sm line-clamp-2">
                      {dashboard.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedDashboard(dashboard);
                          setIsEditing(true);
                        }}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedDashboard(dashboard)}
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </div>
                    <Separator className="my-3" />
                    <div className="text-xs text-muted-foreground">
                      {dashboard.widgets.length} widgets • Updated {new Date(dashboard.updatedAt).toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="shared" className="space-y-4 sm:space-y-6">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sharedDashboards.map((dashboard: CustomDashboard) => (
              <Card key={dashboard.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5 text-primary" />
                    {dashboard.name}
                  </CardTitle>
                  <CardDescription className="text-sm line-clamp-2">
                    {dashboard.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    size="sm"
                    onClick={() => setSelectedDashboard(dashboard)}
                    className="w-full"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Dashboard
                  </Button>
                  <Separator className="my-3" />
                  <div className="text-xs text-muted-foreground">
                    Shared by {dashboard.createdBy} • {dashboard.widgets.length} widgets
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="builder" className="space-y-4 sm:space-y-6">
          {selectedDashboard && isEditing ? (
            <div className="space-y-4 sm:space-y-6">
              {/* Dashboard Header */}
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                      <CardTitle className="text-xl">{selectedDashboard.name}</CardTitle>
                      <CardDescription>{selectedDashboard.description}</CardDescription>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button
                        onClick={handleSaveDashboard}
                        disabled={updateDashboardMutation.isPending}
                        className="w-full sm:w-auto"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        {updateDashboardMutation.isPending ? 'Saving...' : 'Save'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setIsEditing(false)}
                        className="w-full sm:w-auto"
                      >
                        Preview
                      </Button>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Widget Toolbar */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Add Widgets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                    {WIDGET_TYPES.map((widgetType) => {
                      const Icon = widgetType.icon;
                      return (
                        <Button
                          key={widgetType.value}
                          variant="outline"
                          size="sm"
                          onClick={() => addWidget(widgetType.value)}
                          className="flex flex-col h-auto p-3 sm:p-4"
                        >
                          <Icon className="w-5 h-5 mb-2" />
                          <span className="text-xs">{widgetType.label}</span>
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Dashboard Canvas */}
              <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                {selectedDashboard.widgets.map((widget) => (
                  <Card key={widget.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{widget.title}</CardTitle>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedWidget(widget);
                              setShowWidgetEditor(true);
                            }}
                          >
                            <Settings className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeWidget(widget.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <DashboardWidgetRenderer
                        widget={widget}
                        data={widgetData[widget.id] || []}
                        onRefresh={() => refreshWidget(widget)}
                        isRefreshing={fetchWidgetDataMutation.isPending}
                        lastUpdated={lastRefresh}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <BarChart3 className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Dashboard Selected</h3>
                <p className="text-muted-foreground mb-4">
                  Select a dashboard from "My Dashboards" to start building
                </p>
                <Button onClick={() => setIsEditing(true)}>
                  Start Building
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* White-Label Branding Editor */}
      {showBrandingEditor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="w-5 h-5" />
                White-Label Configuration
              </CardTitle>
              <CardDescription>
                Customize branding for enterprise clients and publishers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Color</Label>
                  <Input type="color" defaultValue="#3B82F6" />
                </div>
                <div className="space-y-2">
                  <Label>Secondary Color</Label>
                  <Input type="color" defaultValue="#EF4444" />
                </div>
                <div className="space-y-2">
                  <Label>Font Family</Label>
                  <Select defaultValue="inter">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="inter">Inter</SelectItem>
                      <SelectItem value="roboto">Roboto</SelectItem>
                      <SelectItem value="opensans">Open Sans</SelectItem>
                      <SelectItem value="arial">Arial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Logo URL</Label>
                  <Input placeholder="https://example.com/logo.png" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowBrandingEditor(false)}
                >
                  Cancel
                </Button>
                <Button onClick={() => setShowBrandingEditor(false)}>
                  Save Branding
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Advanced Filters Dialog */}
      <Dialog open={showFiltersDialog} onOpenChange={setShowFiltersDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Advanced Filters</DialogTitle>
            <DialogDescription>
              Configure advanced filtering options for your dashboard
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date Range</Label>
                <Select value={globalTimeRange} onValueChange={setGlobalTimeRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_RANGES.map(range => (
                      <SelectItem key={range.value} value={range.value}>
                        {range.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Data Source Filter</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="All sources" />
                  </SelectTrigger>
                  <SelectContent>
                    {DATA_SOURCES.map(source => (
                      <SelectItem key={source.value} value={source.value}>
                        {source.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>User Segment Filter</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {['Free', 'Reader', 'Author', 'Self-Publisher', 'Publisher'].map(tier => (
                  <div key={tier} className="flex items-center space-x-2">
                    <Switch id={`tier-${tier}`} />
                    <Label htmlFor={`tier-${tier}`} className="text-sm">{tier}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Content Type Filter</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {['Books', 'Chapters', 'Quote Books', 'Photo Stories'].map(type => (
                  <div key={type} className="flex items-center space-x-2">
                    <Switch id={`type-${type}`} />
                    <Label htmlFor={`type-${type}`} className="text-sm">{type}</Label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowFiltersDialog(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                setShowFiltersDialog(false);
                refreshAllWidgets();
              }}>
                Apply Filters
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
