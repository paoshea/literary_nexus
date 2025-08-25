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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { CustomReportBuilder } from '@/components/custom-report-builder';
import { 
  Download, 
  FileText, 
  Calendar, 
  Settings, 
  BarChart3, 
  FileSpreadsheet, 
  FileImage,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Plus,
  Trash2,
  Eye,
  Share2,
  Copy,
  TrendingUp,
  TrendingDown,
  Table,
  Target
} from 'lucide-react';

interface ExportTemplate {
  id: number;
  name: string;
  description: string;
  templateType: string;
  dataSource: string;
  configuration: any;
  outputFormats: string[];
  isPublic: boolean;
  createdAt: string;
}

interface ExportJob {
  id: number;
  templateId?: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  format: string;
  parameters: any;
  filePath?: string;
  fileSize?: number;
  errorMessage?: string;
  createdAt: string;
  processingCompleted?: string;
}

interface ScheduledReport {
  id: number;
  templateId: number;
  name: string;
  frequency: string;
  timeOfDay: string;
  emailRecipients: string[];
  isActive: boolean;
  nextRun: string;
  lastRun?: string;
}

interface TemplatesResponse {
  userTemplates: ExportTemplate[];
  publicTemplates: ExportTemplate[];
}

export default function DataExportCenter() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate | null>(null);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [timeRange, setTimeRange] = useState('30d');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch export templates
  const { data: templatesData = { userTemplates: [], publicTemplates: [] }, isLoading: templatesLoading } = useQuery<TemplatesResponse>({
    queryKey: ['/api/export/templates'],
    enabled: isAuthenticated,
  });

  // Fetch export jobs
  const { data: exportJobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ['/api/export/jobs'],
    enabled: isAuthenticated,
    refetchInterval: 5000, // Refresh every 5 seconds to update job status
  });

  // Fetch scheduled reports
  const { data: scheduledReports = [], isLoading: reportsLoading } = useQuery({
    queryKey: ['/api/export/scheduled-reports'],
    enabled: isAuthenticated,
  });

  // Create export job mutation
  const createExportMutation = useMutation({
    mutationFn: async (exportData: any) => {
      return await apiRequest('POST', '/api/export/jobs', exportData);
    },
    onSuccess: () => {
      toast({
        title: "Export Started",
        description: "Your export job has been queued for processing.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/export/jobs'] });
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: "Failed to start export job. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Create scheduled report mutation
  const scheduleReportMutation = useMutation({
    mutationFn: async (reportData: any) => {
      return await apiRequest('POST', '/api/export/scheduled-reports', reportData);
    },
    onSuccess: () => {
      toast({
        title: "Report Scheduled",
        description: "Your automated report has been scheduled successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/export/scheduled-reports'] });
    },
    onError: (error) => {
      toast({
        title: "Scheduling Failed",
        description: "Failed to schedule report. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Fetch custom reports
  const { data: customReports = [], isLoading: customReportsLoading } = useQuery({
    queryKey: ['/api/export/custom-reports'],
    enabled: isAuthenticated,
  });

  // Save custom report mutation
  const saveCustomReportMutation = useMutation({
    mutationFn: async (reportData: any) => {
      return await apiRequest('POST', '/api/export/custom-reports', {
        name: reportData.name,
        description: reportData.description || 'Custom report created with drag-and-drop builder',
        reportConfig: {
          name: reportData.name,
          widgets: reportData.widgets
        },
        isShared: false,
        accessLevel: 'private'
      });
    },
    onSuccess: () => {
      toast({
        title: "Report Saved",
        description: "Your custom report has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/export/custom-reports'] });
    },
    onError: (error) => {
      toast({
        title: "Save Failed",
        description: "Failed to save custom report. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Preview custom report mutation
  const previewCustomReportMutation = useMutation({
    mutationFn: async (reportData: any) => {
      return await apiRequest('POST', '/api/export/custom-reports/preview', reportData);
    },
    onSuccess: (data) => {
      console.log('Preview data:', data);
      setPreviewData(data);
      setShowPreviewModal(true);
      toast({
        title: "Report Preview Generated",
        description: "Your custom report preview is ready.",
      });
    },
    onError: (error) => {
      toast({
        title: "Preview Failed",
        description: "Failed to generate report preview. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handlers for custom report builder
  const handleSaveCustomReport = (reportData: any) => {
    if (!reportData.name) {
      toast({
        title: "Name Required",
        description: "Please enter a name for your custom report.",
        variant: "destructive",
      });
      return;
    }
    saveCustomReportMutation.mutate(reportData);
  };

  const handlePreviewCustomReport = (reportData: any) => {
    if (!reportData.widgets || reportData.widgets.length === 0) {
      toast({
        title: "No Widgets",
        description: "Please add some widgets to your report before previewing.",
        variant: "destructive",
      });
      return;
    }
    previewCustomReportMutation.mutate(reportData);
  };

  const handleQuickExport = async () => {
    if (!selectedTemplate) {
      toast({
        title: "No Template Selected",
        description: "Please select an export template first.",
        variant: "destructive",
      });
      return;
    }

    createExportMutation.mutate({
      templateId: selectedTemplate.id,
      format: exportFormat,
      parameters: {
        timeRange,
        filters: {}
      }
    });
  };

  const handleDownload = async (job: ExportJob) => {
    try {
      const response = await fetch(`/api/export/jobs/${job.id}/download`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `export-${job.id}.${job.format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        throw new Error('Download failed');
      }
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Failed to download export file.",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'processing':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'pdf':
        return <FileText className="w-4 h-4 text-red-500" />;
      case 'excel':
        return <FileSpreadsheet className="w-4 h-4 text-green-500" />;
      case 'csv':
        return <FileText className="w-4 h-4 text-blue-500" />;
      default:
        return <FileText className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to access the Data Export Center</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Data Export Center</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Export analytics data in multiple formats with automated scheduling
          </p>
        </div>
        <Button className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          <span className="hidden sm:inline">Create Custom Report</span>
          <span className="sm:hidden">Create Report</span>
        </Button>
      </div>

      <Tabs defaultValue="quick-export" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
          <TabsTrigger value="quick-export" className="text-xs sm:text-sm p-2 sm:p-3">
            <span className="hidden sm:inline">Quick Export</span>
            <span className="sm:hidden">Export</span>
          </TabsTrigger>
          <TabsTrigger value="scheduled-reports" className="text-xs sm:text-sm p-2 sm:p-3">
            <span className="hidden sm:inline">Scheduled Reports</span>
            <span className="sm:hidden">Reports</span>
          </TabsTrigger>
          <TabsTrigger value="export-history" className="text-xs sm:text-sm p-2 sm:p-3">
            <span className="hidden sm:inline">Export History</span>
            <span className="sm:hidden">History</span>
          </TabsTrigger>
          <TabsTrigger value="custom-builder" className="text-xs sm:text-sm p-2 sm:p-3">
            <span className="hidden sm:inline">Custom Builder</span>
            <span className="sm:hidden">Builder</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quick-export" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Template Selection */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">Select Export Template</CardTitle>
                <CardDescription className="text-sm">
                  Choose from pre-built templates or your custom reports
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <ScrollArea className="h-[250px] sm:h-[300px]">
                  <div className="space-y-2 pr-2">
                    {(templatesData?.userTemplates || []).map((template: ExportTemplate) => (
                      <div
                        key={template.id}
                        className={`p-3 sm:p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedTemplate?.id === template.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedTemplate(template)}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm sm:text-base truncate">{template.name}</h4>
                            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                              {template.description}
                            </p>
                          </div>
                          <Badge variant="outline" className="self-start sm:self-center text-xs">{template.dataSource}</Badge>
                        </div>
                      </div>
                    ))}
                    
                    {(templatesData?.publicTemplates || []).map((template: ExportTemplate) => (
                      <div
                        key={template.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedTemplate?.id === template.id
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => setSelectedTemplate(template)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{template.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {template.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">Public</Badge>
                            <Badge variant="outline">{template.dataSource}</Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Export Configuration */}
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">Export Configuration</CardTitle>
                <CardDescription className="text-sm">
                  Configure your export parameters and format
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="format">Export Format</Label>
                  <Select value={exportFormat} onValueChange={(value: any) => setExportFormat(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-red-500" />
                          PDF Document
                        </div>
                      </SelectItem>
                      <SelectItem value="excel">
                        <div className="flex items-center gap-2">
                          <FileSpreadsheet className="w-4 h-4 text-green-500" />
                          Excel Spreadsheet
                        </div>
                      </SelectItem>
                      <SelectItem value="csv">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-500" />
                          CSV File
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timeRange">Time Range</Label>
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select time range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7d">Last 7 days</SelectItem>
                      <SelectItem value="30d">Last 30 days</SelectItem>
                      <SelectItem value="90d">Last 90 days</SelectItem>
                      <SelectItem value="1y">Last year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {selectedTemplate && (
                  <div className="space-y-2">
                    <Label>Selected Template</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      <h4 className="font-medium">{selectedTemplate.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedTemplate.description}
                      </p>
                      <div className="flex gap-2 mt-2">
                        {selectedTemplate.outputFormats.map((format) => (
                          <Badge key={format} variant="outline">
                            {format.toUpperCase()}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <Separator />

                <Button 
                  onClick={handleQuickExport}
                  disabled={!selectedTemplate || createExportMutation.isPending}
                  className="w-full"
                >
                  {createExportMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  Start Export
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="export-history" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-lg sm:text-xl">Recent Exports</CardTitle>
              <CardDescription className="text-sm">
                View and download your recent export jobs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px] sm:h-[500px]">
                <div className="space-y-3 sm:space-y-4 pr-2">
                  {(exportJobs || []).map((job: ExportJob) => (
                    <div key={job.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border rounded-lg gap-3 sm:gap-4">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                        <div className="flex-shrink-0 flex items-center gap-1 sm:gap-2">
                          {getStatusIcon(job.status)}
                          {getFormatIcon(job.format)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-medium text-sm sm:text-base truncate">
                            Export #{job.id} - {job.format.toUpperCase()}
                          </h4>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Created {new Date(job.createdAt).toLocaleDateString()}
                            {job.fileSize && ` • ${formatFileSize(job.fileSize)}`}
                          </p>
                          {job.errorMessage && (
                            <p className="text-xs sm:text-sm text-red-500 mt-1 line-clamp-2">
                              Error: {job.errorMessage}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0">
                        <Badge variant={
                          job.status === 'completed' ? 'default' : 
                          job.status === 'failed' ? 'destructive' :
                          job.status === 'processing' ? 'default' : 'secondary'
                        } className="text-xs">
                          {job.status}
                        </Badge>
                        {job.status === 'completed' && (
                          <Button
                            size="sm"
                            onClick={() => handleDownload(job)}
                            className="text-xs sm:text-sm h-8 sm:h-9"
                          >
                            <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                            <span className="hidden sm:inline">Download</span>
                            <span className="sm:hidden">Get</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {(exportJobs || []).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No export jobs found. Create your first export above.
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scheduled-reports" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-lg sm:text-xl">Automated Report Scheduling</CardTitle>
              <CardDescription className="text-sm">
                Set up recurring exports with email delivery
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Create Scheduled Report Form */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-base sm:text-lg font-medium">Schedule New Report</h3>
                  
                  <div className="space-y-3 sm:space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="reportName" className="text-sm">Report Name</Label>
                      <Input placeholder="Monthly Analytics Report" className="h-9 sm:h-10" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="frequency" className="text-sm">Frequency</Label>
                      <Select>
                        <SelectTrigger className="h-9 sm:h-10">
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="quarterly">Quarterly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="timeOfDay" className="text-sm">Time of Day</Label>
                      <Input type="time" defaultValue="09:00" className="h-9 sm:h-10" />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="recipients" className="text-sm">Email Recipients</Label>
                      <Textarea 
                        placeholder="Enter email addresses, separated by commas"
                        className="resize-none min-h-[80px] sm:min-h-[100px] text-sm"
                      />
                    </div>

                    <Button className="w-full h-9 sm:h-10 text-sm">
                      <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                      Schedule Report
                    </Button>
                  </div>
                </div>

                {/* Existing Scheduled Reports */}
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-base sm:text-lg font-medium">Active Schedules</h3>
                  
                  <ScrollArea className="h-[350px] sm:h-[400px]">
                    <div className="space-y-3 pr-2">
                      {(scheduledReports || []).map((report: ScheduledReport) => (
                        <div key={report.id} className="p-3 sm:p-4 border rounded-lg">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-medium text-sm sm:text-base truncate">{report.name}</h4>
                              <p className="text-xs sm:text-sm text-muted-foreground">
                                {report.frequency} at {report.timeOfDay}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Next run: {new Date(report.nextRun).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0">
                              <Badge variant={report.isActive ? 'default' : 'secondary'} className="text-xs">
                                {report.isActive ? 'Active' : 'Paused'}
                              </Badge>
                              <Button size="sm" variant="outline" className="h-8 w-8 p-0">
                                <Settings className="w-3 h-3 sm:w-4 sm:h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {(scheduledReports || []).length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          No scheduled reports yet.
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="custom-builder" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-lg sm:text-xl">Custom Report Builder</CardTitle>
              <CardDescription className="text-sm">
                Create personalized reports with drag-and-drop components
              </CardDescription>
            </CardHeader>
            <CardContent className="p-2 sm:p-4 lg:p-0">
              <CustomReportBuilder
                onSave={handleSaveCustomReport}
                onPreview={handlePreviewCustomReport}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Preview Modal */}
      <Dialog open={showPreviewModal} onOpenChange={setShowPreviewModal}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Custom Report Preview</DialogTitle>
            <DialogDescription>
              {previewData?.title} - Generated at {new Date(previewData?.generatedAt).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          
          {previewData && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {previewData.widgets?.map((widget: any) => (
                  <Card key={widget.id} className="p-4">
                    <div className="flex items-center gap-2 mb-4">
                      {widget.type === 'chart' && <BarChart3 className="w-4 h-4" />}
                      {widget.type === 'metric' && <Target className="w-4 h-4" />}
                      {widget.type === 'table' && <Table className="w-4 h-4" />}
                      {widget.type === 'text' && <FileText className="w-4 h-4" />}
                      <h3 className="font-medium">{widget.title}</h3>
                    </div>
                    
                    {/* Chart Widget Preview */}
                    {widget.type === 'chart' && widget.chartData && (
                      <div className="space-y-2">
                        <div className="h-32 bg-gray-50 rounded flex items-center justify-center">
                          <div className="text-center text-sm text-muted-foreground">
                            <BarChart3 className="w-8 h-8 mx-auto mb-2" />
                            Chart: {widget.chartData.datasets[0]?.label}
                            <div className="text-xs mt-1">
                              {widget.chartData.labels?.length} data points
                            </div>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Data Source: {widget.dataSource}
                        </div>
                      </div>
                    )}
                    
                    {/* Metric Widget Preview */}
                    {widget.type === 'metric' && widget.metricData && (
                      <div className="text-center space-y-2">
                        <div className="text-2xl font-bold">{widget.metricData.value}</div>
                        <div className={`flex items-center justify-center gap-1 text-sm ${
                          widget.metricData.trend === 'up' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {widget.metricData.trend === 'up' ? 
                            <TrendingUp className="w-4 h-4" /> : 
                            <TrendingDown className="w-4 h-4" />
                          }
                          {widget.metricData.change}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {widget.metricData.label}
                        </div>
                      </div>
                    )}
                    
                    {/* Table Widget Preview */}
                    {widget.type === 'table' && widget.tableData && (
                      <div className="space-y-2">
                        <div className="text-xs text-muted-foreground mb-2">
                          {widget.tableData.rows?.length} rows × {widget.tableData.headers?.length} columns
                        </div>
                        <div className="max-h-32 overflow-y-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b">
                                {widget.tableData.headers?.slice(0, 3).map((header: string, i: number) => (
                                  <th key={i} className="text-left p-1 font-medium">{header}</th>
                                ))}
                                {widget.tableData.headers?.length > 3 && <th className="text-left p-1 font-medium">...</th>}
                              </tr>
                            </thead>
                            <tbody>
                              {widget.tableData.rows?.slice(0, 3).map((row: any[], i: number) => (
                                <tr key={i} className="border-b">
                                  {row.slice(0, 3).map((cell: any, j: number) => (
                                    <td key={j} className="p-1">{cell}</td>
                                  ))}
                                  {row.length > 3 && <td className="p-1">...</td>}
                                </tr>
                              ))}
                              {widget.tableData.rows?.length > 3 && (
                                <tr><td colSpan={4} className="p-1 text-center">...</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                    
                    {/* Text Widget Preview */}
                    {widget.type === 'text' && (
                      <div className="space-y-2">
                        <div className="p-3 bg-gray-50 rounded text-sm">
                          {widget.textContent}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Text Block
                        </div>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowPreviewModal(false)}>
                  Close Preview
                </Button>
                <Button>
                  <Download className="w-4 h-4 mr-2" />
                  Export Report
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}