import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { 
  Plus, 
  X, 
  GripVertical,
  BarChart3,
  Table,
  FileText,
  PieChart,
  LineChart,
  AreaChart,
  Settings,
  Save,
  Eye,
  Download
} from 'lucide-react';

interface ReportComponent {
  id: string;
  type: 'chart' | 'table' | 'metric' | 'text';
  title: string;
  dataSource: string;
  configuration: any;
  position: { row: number; col: number; width: number; height: number };
}

interface CustomReportBuilderProps {
  onSave?: (report: any) => void;
  onPreview?: (report: any) => void;
  initialData?: any;
}

const AVAILABLE_COMPONENTS = [
  { type: 'chart', icon: BarChart3, label: 'Bar Chart', description: 'Compare values across categories' },
  { type: 'chart', icon: LineChart, label: 'Line Chart', description: 'Show trends over time' },
  { type: 'chart', icon: PieChart, label: 'Pie Chart', description: 'Show proportions and percentages' },
  { type: 'chart', icon: AreaChart, label: 'Area Chart', description: 'Display cumulative values' },
  { type: 'table', icon: Table, label: 'Data Table', description: 'Display detailed tabular data' },
  { type: 'metric', icon: BarChart3, label: 'Key Metric', description: 'Highlight important numbers' },
  { type: 'text', icon: FileText, label: 'Text Block', description: 'Add descriptions and notes' },
];

const DATA_SOURCES = [
  { value: 'user-analytics', label: 'User Analytics', description: 'Reading habits, preferences, activity' },
  { value: 'book-analytics', label: 'Book Analytics', description: 'Performance, ratings, engagement' },
  { value: 'revenue-analytics', label: 'Revenue Analytics', description: 'Sales, subscriptions, payments' },
  { value: 'platform-analytics', label: 'Platform Analytics', description: 'Overall platform metrics' },
  { value: 'community-analytics', label: 'Community Analytics', description: 'Forums, clubs, collaboration' },
  { value: 'content-analytics', label: 'Content Analytics', description: 'Books, quotes, photos' },
];

export function CustomReportBuilder({ onSave, onPreview, initialData }: CustomReportBuilderProps) {
  const [reportName, setReportName] = useState(initialData?.name || '');
  const [reportDescription, setReportDescription] = useState(initialData?.description || '');
  const [components, setComponents] = useState<ReportComponent[]>(initialData?.components || []);
  const [selectedComponent, setSelectedComponent] = useState<ReportComponent | null>(null);
  const [draggedComponent, setDraggedComponent] = useState<string | null>(null);

  const addComponent = useCallback((type: string) => {
    const newComponent: ReportComponent = {
      id: `component_${Date.now()}`,
      type: type as any,
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
      dataSource: '',
      configuration: {},
      position: { row: 0, col: 0, width: 6, height: 4 }
    };
    setComponents(prev => [...prev, newComponent]);
    setSelectedComponent(newComponent);
  }, []);

  const updateComponent = useCallback((id: string, updates: Partial<ReportComponent>) => {
    setComponents(prev => 
      prev.map(comp => comp.id === id ? { ...comp, ...updates } : comp)
    );
    if (selectedComponent?.id === id) {
      setSelectedComponent(prev => prev ? { ...prev, ...updates } : null);
    }
  }, [selectedComponent]);

  const removeComponent = useCallback((id: string) => {
    setComponents(prev => prev.filter(comp => comp.id !== id));
    if (selectedComponent?.id === id) {
      setSelectedComponent(null);
    }
  }, [selectedComponent]);

  const handleSave = () => {
    const reportData = {
      name: reportName,
      description: reportDescription,
      components: components,
      templateType: 'custom',
      configuration: {
        layout: 'grid',
        responsive: true
      },
      outputFormats: ['pdf', 'excel', 'csv']
    };
    onSave?.(reportData);
  };

  const handlePreview = () => {
    const reportData = {
      name: reportName,
      description: reportDescription,
      components: components
    };
    onPreview?.(reportData);
  };

  const getComponentIcon = (type: string) => {
    switch (type) {
      case 'chart': return BarChart3;
      case 'table': return Table;
      case 'metric': return BarChart3;
      case 'text': return FileText;
      default: return BarChart3;
    }
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6">
      {/* Left Panel - Component Library & Settings */}
      <div className="w-full lg:w-80 space-y-6">
        {/* Report Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Report Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reportName">Report Name</Label>
              <Input
                id="reportName"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                placeholder="My Custom Report"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reportDescription">Description</Label>
              <Textarea
                id="reportDescription"
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Describe what this report shows..."
                className="resize-none"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Component Library */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Components</CardTitle>
            <CardDescription>Drag components to build your report</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-80">
              <div className="space-y-2">
                {AVAILABLE_COMPONENTS.map((comp, index) => {
                  const Icon = comp.icon;
                  return (
                    <div
                      key={index}
                      className="p-3 border rounded-lg cursor-pointer hover:border-primary/50 transition-colors"
                      onClick={() => addComponent(comp.type)}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-5 h-5 text-primary" />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm">{comp.label}</h4>
                          <p className="text-xs text-muted-foreground truncate">
                            {comp.description}
                          </p>
                        </div>
                        <Plus className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Component Configuration */}
        {selectedComponent && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                Component Settings
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => removeComponent(selectedComponent.id)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={selectedComponent.title}
                  onChange={(e) => updateComponent(selectedComponent.id, { title: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Data Source</Label>
                <Select
                  value={selectedComponent.dataSource}
                  onValueChange={(value) => updateComponent(selectedComponent.id, { dataSource: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select data source" />
                  </SelectTrigger>
                  <SelectContent>
                    {DATA_SOURCES.map((source) => (
                      <SelectItem key={source.value} value={source.value}>
                        <div>
                          <div className="font-medium">{source.label}</div>
                          <div className="text-xs text-muted-foreground">
                            {source.description}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedComponent.type === 'chart' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Chart Type</Label>
                    <Select
                      value={selectedComponent.configuration.chartType || 'bar'}
                      onValueChange={(value) => 
                        updateComponent(selectedComponent.id, {
                          configuration: { ...selectedComponent.configuration, chartType: value }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bar">Bar Chart</SelectItem>
                        <SelectItem value="line">Line Chart</SelectItem>
                        <SelectItem value="pie">Pie Chart</SelectItem>
                        <SelectItem value="area">Area Chart</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="showLegend"
                      checked={selectedComponent.configuration.showLegend !== false}
                      onCheckedChange={(checked) =>
                        updateComponent(selectedComponent.id, {
                          configuration: { ...selectedComponent.configuration, showLegend: checked }
                        })
                      }
                    />
                    <Label htmlFor="showLegend">Show Legend</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="showGrid"
                      checked={selectedComponent.configuration.showGrid !== false}
                      onCheckedChange={(checked) =>
                        updateComponent(selectedComponent.id, {
                          configuration: { ...selectedComponent.configuration, showGrid: checked }
                        })
                      }
                    />
                    <Label htmlFor="showGrid">Show Grid</Label>
                  </div>
                </div>
              )}

              {selectedComponent.type === 'table' && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="showPagination"
                      checked={selectedComponent.configuration.pagination !== false}
                      onCheckedChange={(checked) =>
                        updateComponent(selectedComponent.id, {
                          configuration: { ...selectedComponent.configuration, pagination: checked }
                        })
                      }
                    />
                    <Label htmlFor="showPagination">Show Pagination</Label>
                  </div>

                  <div className="space-y-2">
                    <Label>Rows Per Page</Label>
                    <Select
                      value={selectedComponent.configuration.rowsPerPage || '10'}
                      onValueChange={(value) =>
                        updateComponent(selectedComponent.id, {
                          configuration: { ...selectedComponent.configuration, rowsPerPage: value }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 rows</SelectItem>
                        <SelectItem value="10">10 rows</SelectItem>
                        <SelectItem value="25">25 rows</SelectItem>
                        <SelectItem value="50">50 rows</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {selectedComponent.type === 'metric' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Display Style</Label>
                    <Select
                      value={selectedComponent.configuration.style || 'card'}
                      onValueChange={(value) =>
                        updateComponent(selectedComponent.id, {
                          configuration: { ...selectedComponent.configuration, style: value }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="card">Card Style</SelectItem>
                        <SelectItem value="simple">Simple Number</SelectItem>
                        <SelectItem value="trend">With Trend Indicator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Number Format</Label>
                    <Select
                      value={selectedComponent.configuration.format || 'number'}
                      onValueChange={(value) =>
                        updateComponent(selectedComponent.id, {
                          configuration: { ...selectedComponent.configuration, format: value }
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="number">Number</SelectItem>
                        <SelectItem value="currency">Currency</SelectItem>
                        <SelectItem value="percentage">Percentage</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right Panel - Report Canvas */}
      <div className="flex-1 space-y-6">
        {/* Canvas Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Report Canvas</h3>
            <p className="text-sm text-muted-foreground">
              {components.length} component{components.length !== 1 ? 's' : ''} added
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePreview} disabled={!reportName || components.length === 0}>
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <Button onClick={handleSave} disabled={!reportName || components.length === 0}>
              <Save className="w-4 h-4 mr-2" />
              Save Report
            </Button>
          </div>
        </div>

        {/* Canvas Area */}
        <Card className="min-h-[600px]">
          <CardContent className="p-6">
            {components.length === 0 ? (
              <div className="h-[500px] flex items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg">
                <div className="text-center space-y-3">
                  <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground/50" />
                  <div>
                    <h4 className="font-medium text-muted-foreground">Empty Canvas</h4>
                    <p className="text-sm text-muted-foreground/75">
                      Add components from the left panel to start building your report
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {components.map((component) => {
                  const Icon = getComponentIcon(component.type);
                  return (
                    <div
                      key={component.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedComponent?.id === component.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedComponent(component)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <GripVertical className="w-4 h-4 text-muted-foreground" />
                          <Icon className="w-5 h-5 text-primary" />
                          <div>
                            <h4 className="font-medium">{component.title}</h4>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {component.type}
                              </Badge>
                              {component.dataSource && (
                                <Badge variant="secondary" className="text-xs">
                                  {DATA_SOURCES.find(s => s.value === component.dataSource)?.label}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeComponent(component.id);
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Component Preview */}
                      <div className="mt-4 p-4 bg-muted/30 rounded border-2 border-dashed border-muted-foreground/25">
                        <div className="text-center text-sm text-muted-foreground">
                          {component.type === 'chart' && 'Chart visualization will appear here'}
                          {component.type === 'table' && 'Data table will appear here'}
                          {component.type === 'metric' && 'Key metric will appear here'}
                          {component.type === 'text' && 'Text content will appear here'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}