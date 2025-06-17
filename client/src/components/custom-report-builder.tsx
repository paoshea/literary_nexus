import { useState, useEffect, DragEvent } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  TrendingUp, 
  Users, 
  Calendar, 
  Settings, 
  Save, 
  Eye, 
  Download,
  Trash2,
  GripVertical,
  Plus,
  Filter,
  Palette,
  Database,
  Target,
  Layout,
  Type,
  Table,
  Activity,
  Copy
} from 'lucide-react';

interface Widget {
  id: string;
  type: 'chart' | 'metric' | 'table' | 'text';
  chartType?: 'bar' | 'line' | 'pie' | 'area' | 'radial' | 'scatter';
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
    showLegend?: boolean;
    showGrid?: boolean;
    animationEnabled?: boolean;
  };
  styling: {
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
    fontSize?: number;
    fontWeight?: 'normal' | 'bold';
    borderRadius?: number;
    padding?: number;
  };
  position: { x: number; y: number; width: number; height: number };
}

interface CustomReportBuilderProps {
  dashboard?: {
    id: string;
    name: string;
    widgets: Widget[];
  };
  onSave?: (dashboard: any) => void;
  onPreview?: (dashboard: any) => void;
}

const WIDGET_TYPES = [
  { 
    id: 'chart-bar', 
    type: 'chart', 
    chartType: 'bar', 
    label: 'Bar Chart', 
    icon: BarChart3,
    description: 'Compare values across categories'
  },
  { 
    id: 'chart-line', 
    type: 'chart', 
    chartType: 'line', 
    label: 'Line Chart', 
    icon: LineChart,
    description: 'Show trends over time'
  },
  { 
    id: 'chart-pie', 
    type: 'chart', 
    chartType: 'pie', 
    label: 'Pie Chart', 
    icon: PieChart,
    description: 'Display proportions'
  },
  { 
    id: 'chart-area', 
    type: 'chart', 
    chartType: 'area', 
    label: 'Area Chart', 
    icon: TrendingUp,
    description: 'Show cumulative values'
  },
  { 
    id: 'metric', 
    type: 'metric', 
    label: 'Metric Card', 
    icon: Target,
    description: 'Display key numbers'
  },
  { 
    id: 'table', 
    type: 'table', 
    label: 'Data Table', 
    icon: Table,
    description: 'Show detailed data'
  },
  { 
    id: 'text', 
    type: 'text', 
    label: 'Text Block', 
    icon: Type,
    description: 'Add descriptions or notes'
  }
];

const DATA_SOURCES = [
  { value: 'platform_analytics', label: 'Platform Analytics', description: 'Overall platform metrics' },
  { value: 'user_engagement', label: 'User Engagement', description: 'User activity and interaction data' },
  { value: 'revenue_metrics', label: 'Revenue Metrics', description: 'Financial performance data' },
  { value: 'content_performance', label: 'Content Performance', description: 'Book and content analytics' },
  { value: 'author_analytics', label: 'Author Analytics', description: 'Author-specific metrics' },
  { value: 'reader_analytics', label: 'Reader Analytics', description: 'Reader behavior and preferences' },
  { value: 'subscription_data', label: 'Subscription Data', description: 'Subscription and billing metrics' },
  { value: 'real_time_metrics', label: 'Real-Time Metrics', description: 'Live platform data' }
];

const COLOR_PRESETS = [
  { name: 'Default', colors: ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'] },
  { name: 'Ocean', colors: ['#0EA5E9', '#06B6D4', '#0891B2', '#0E7490', '#155E75'] },
  { name: 'Forest', colors: ['#10B981', '#059669', '#047857', '#065F46', '#064E3B'] },
  { name: 'Sunset', colors: ['#F59E0B', '#F97316', '#EF4444', '#DC2626', '#B91C1C'] },
  { name: 'Purple', colors: ['#8B5CF6', '#7C3AED', '#6D28D9', '#5B21B6', '#4C1D95'] }
];

export function CustomReportBuilder({ dashboard, onSave, onPreview }: CustomReportBuilderProps) {
  const [widgets, setWidgets] = useState<Widget[]>(dashboard?.widgets || []);
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);
  const [dashboardName, setDashboardName] = useState(dashboard?.name || '');
  const [draggedWidget, setDraggedWidget] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 12, height: 8 });

  const generateId = () => `widget-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  const handleDragStart = (e: DragEvent, widgetTypeId: string) => {
    e.dataTransfer.setData('text/plain', widgetTypeId);
    setDraggedWidget(widgetTypeId);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    const widgetTypeId = e.dataTransfer.getData('text/plain');
    const widgetType = WIDGET_TYPES.find(w => w.id === widgetTypeId);
    
    if (!widgetType) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / (rect.width / canvasSize.width));
    const y = Math.floor((e.clientY - rect.top) / (rect.height / canvasSize.height));

    const newWidget: Widget = {
      id: generateId(),
      type: widgetType.type as any,
      chartType: widgetType.chartType as any,
      title: `New ${widgetType.label}`,
      dataSource: 'platform_analytics',
      configuration: {
        timeRange: '30d',
        aggregation: 'count',
        colors: COLOR_PRESETS[0].colors,
        size: 'medium',
        showLegend: true,
        showGrid: true,
        animationEnabled: true,
      },
      styling: {
        backgroundColor: '#ffffff',
        borderColor: '#e5e7eb',
        textColor: '#374151',
        fontSize: 14,
        fontWeight: 'normal',
        borderRadius: 8,
        padding: 16,
      },
      position: { x, y, width: 4, height: 3 },
    };

    setWidgets([...widgets, newWidget]);
    setSelectedWidget(newWidget);
    setDraggedWidget(null);
  };

  const updateWidget = (updatedWidget: Widget) => {
    setWidgets(widgets.map(w => w.id === updatedWidget.id ? updatedWidget : w));
    setSelectedWidget(updatedWidget);
  };

  const removeWidget = (widgetId: string) => {
    setWidgets(widgets.filter(w => w.id !== widgetId));
    if (selectedWidget?.id === widgetId) {
      setSelectedWidget(null);
    }
  };

  const duplicateWidget = (widget: Widget) => {
    const newWidget = {
      ...widget,
      id: generateId(),
      title: `${widget.title} (Copy)`,
      position: { ...widget.position, x: widget.position.x + 1, y: widget.position.y + 1 }
    };
    setWidgets([...widgets, newWidget]);
  };

  const handleSave = () => {
    const dashboardData = {
      id: dashboard?.id || generateId(),
      name: dashboardName,
      widgets,
    };
    onSave?.(dashboardData);
  };

  const handlePreview = () => {
    const dashboardData = {
      id: dashboard?.id || generateId(),
      name: dashboardName,
      widgets,
    };
    onPreview?.(dashboardData);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 h-screen max-h-[calc(100vh-8rem)]">
      {/* Widget Palette */}
      <Card className="lg:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Widget Palette</CardTitle>
          <CardDescription className="text-sm">
            Drag widgets to the canvas to build your report
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[calc(100vh-16rem)]">
            <div className="space-y-2">
              {WIDGET_TYPES.map((widgetType) => {
                const Icon = widgetType.icon;
                return (
                  <div
                    key={widgetType.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, widgetType.id)}
                    className="p-3 border rounded-lg cursor-move hover:border-primary hover:shadow-sm transition-all bg-card"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-primary" />
                      <div className="flex-1">
                        <div className="font-medium text-sm">{widgetType.label}</div>
                        <div className="text-xs text-muted-foreground">
                          {widgetType.description}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Canvas */}
      <Card className="lg:col-span-2">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Report Canvas</CardTitle>
              <CardDescription className="text-sm">
                {widgets.length} widgets • Grid: {canvasSize.width}x{canvasSize.height}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={handlePreview}>
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
              <Button size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Input
              placeholder="Dashboard name"
              value={dashboardName}
              onChange={(e) => setDashboardName(e.target.value)}
              className="font-medium"
            />
          </div>
          <div
            className="relative border-2 border-dashed border-gray-300 rounded-lg min-h-[500px] bg-gray-50/50"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            style={{
              backgroundImage: `
                linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
              `,
              backgroundSize: `${100/canvasSize.width}% ${100/canvasSize.height}%`
            }}
          >
            {widgets.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Layout className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">Drop widgets here</p>
                  <p className="text-sm">Drag from the palette to start building</p>
                </div>
              </div>
            )}
            
            {widgets.map((widget) => (
              <div
                key={widget.id}
                className={`absolute border-2 rounded-lg bg-white shadow-sm cursor-pointer transition-all ${
                  selectedWidget?.id === widget.id 
                    ? 'border-primary shadow-md' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                style={{
                  left: `${(widget.position.x / canvasSize.width) * 100}%`,
                  top: `${(widget.position.y / canvasSize.height) * 100}%`,
                  width: `${(widget.position.width / canvasSize.width) * 100}%`,
                  height: `${(widget.position.height / canvasSize.height) * 100}%`,
                  minHeight: '120px',
                  ...widget.styling
                }}
                onClick={() => setSelectedWidget(widget)}
              >
                <div className="p-3 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm truncate" style={{ color: widget.styling.textColor }}>
                      {widget.title}
                    </h4>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="w-6 h-6 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateWidget(widget);
                        }}
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="w-6 h-6 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeWidget(widget.id);
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex-1 flex items-center justify-center text-muted-foreground">
                    {widget.type === 'chart' && <BarChart3 className="w-8 h-8" />}
                    {widget.type === 'metric' && <Target className="w-8 h-8" />}
                    {widget.type === 'table' && <Table className="w-8 h-8" />}
                    {widget.type === 'text' && <Type className="w-8 h-8" />}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {widget.dataSource.replace('_', ' ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Properties Panel */}
      <Card className="lg:col-span-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Properties</CardTitle>
          <CardDescription className="text-sm">
            {selectedWidget ? 'Configure selected widget' : 'Select a widget to edit'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {selectedWidget ? (
            <ScrollArea className="h-[calc(100vh-16rem)]">
              <div className="space-y-4">
                {/* Basic Properties */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Basic Properties</h4>
                  <div className="space-y-2">
                    <Label htmlFor="widget-title">Title</Label>
                    <Input
                      id="widget-title"
                      value={selectedWidget.title}
                      onChange={(e) => updateWidget({
                        ...selectedWidget,
                        title: e.target.value
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="data-source">Data Source</Label>
                    <Select
                      value={selectedWidget.dataSource}
                      onValueChange={(value) => updateWidget({
                        ...selectedWidget,
                        dataSource: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DATA_SOURCES.map((source) => (
                          <SelectItem key={source.value} value={source.value}>
                            <div>
                              <div>{source.label}</div>
                              <div className="text-xs text-muted-foreground">
                                {source.description}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                {/* Chart Configuration */}
                {selectedWidget.type === 'chart' && (
                  <div className="space-y-3">
                    <h4 className="font-medium text-sm">Chart Configuration</h4>
                    <div className="space-y-2">
                      <Label>Time Range</Label>
                      <Select
                        value={selectedWidget.configuration.timeRange}
                        onValueChange={(value) => updateWidget({
                          ...selectedWidget,
                          configuration: { ...selectedWidget.configuration, timeRange: value }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7d">Last 7 days</SelectItem>
                          <SelectItem value="30d">Last 30 days</SelectItem>
                          <SelectItem value="90d">Last 90 days</SelectItem>
                          <SelectItem value="1y">Last year</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Aggregation</Label>
                      <Select
                        value={selectedWidget.configuration.aggregation}
                        onValueChange={(value: any) => updateWidget({
                          ...selectedWidget,
                          configuration: { ...selectedWidget.configuration, aggregation: value }
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="count">Count</SelectItem>
                          <SelectItem value="sum">Sum</SelectItem>
                          <SelectItem value="avg">Average</SelectItem>
                          <SelectItem value="max">Maximum</SelectItem>
                          <SelectItem value="min">Minimum</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="show-legend">Show Legend</Label>
                      <Switch
                        id="show-legend"
                        checked={selectedWidget.configuration.showLegend}
                        onCheckedChange={(checked) => updateWidget({
                          ...selectedWidget,
                          configuration: { ...selectedWidget.configuration, showLegend: checked }
                        })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="show-grid">Show Grid</Label>
                      <Switch
                        id="show-grid"
                        checked={selectedWidget.configuration.showGrid}
                        onCheckedChange={(checked) => updateWidget({
                          ...selectedWidget,
                          configuration: { ...selectedWidget.configuration, showGrid: checked }
                        })}
                      />
                    </div>
                  </div>
                )}

                <Separator />

                {/* Styling */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Styling</h4>
                  <div className="space-y-2">
                    <Label>Color Preset</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {COLOR_PRESETS.map((preset) => (
                        <Button
                          key={preset.name}
                          variant="outline"
                          size="sm"
                          className="h-auto p-2"
                          onClick={() => updateWidget({
                            ...selectedWidget,
                            configuration: { 
                              ...selectedWidget.configuration, 
                              colors: preset.colors 
                            }
                          })}
                        >
                          <div className="flex flex-col items-center gap-1">
                            <div className="flex gap-1">
                              {preset.colors.slice(0, 3).map((color, i) => (
                                <div
                                  key={i}
                                  className="w-3 h-3 rounded"
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                            </div>
                            <span className="text-xs">{preset.name}</span>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="bg-color">Background</Label>
                      <Input
                        id="bg-color"
                        type="color"
                        value={selectedWidget.styling.backgroundColor}
                        onChange={(e) => updateWidget({
                          ...selectedWidget,
                          styling: { ...selectedWidget.styling, backgroundColor: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="text-color">Text Color</Label>
                      <Input
                        id="text-color"
                        type="color"
                        value={selectedWidget.styling.textColor}
                        onChange={(e) => updateWidget({
                          ...selectedWidget,
                          styling: { ...selectedWidget.styling, textColor: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Position & Size */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Position & Size</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label>X Position</Label>
                      <Input
                        type="number"
                        value={selectedWidget.position.x}
                        onChange={(e) => updateWidget({
                          ...selectedWidget,
                          position: { ...selectedWidget.position, x: parseInt(e.target.value) || 0 }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Y Position</Label>
                      <Input
                        type="number"
                        value={selectedWidget.position.y}
                        onChange={(e) => updateWidget({
                          ...selectedWidget,
                          position: { ...selectedWidget.position, y: parseInt(e.target.value) || 0 }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Width</Label>
                      <Input
                        type="number"
                        value={selectedWidget.position.width}
                        onChange={(e) => updateWidget({
                          ...selectedWidget,
                          position: { ...selectedWidget.position, width: parseInt(e.target.value) || 1 }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Height</Label>
                      <Input
                        type="number"
                        value={selectedWidget.position.height}
                        onChange={(e) => updateWidget({
                          ...selectedWidget,
                          position: { ...selectedWidget.position, height: parseInt(e.target.value) || 1 }
                        })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Select a widget to configure its properties</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}