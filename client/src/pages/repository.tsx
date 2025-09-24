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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  Download, 
  FileText, 
  Calendar, 
  Settings, 
  Mail, 
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  Plus,
  Trash2,
  Share2,
  Copy,
  BookOpen,
  Archive,
  RefreshCw
} from 'lucide-react';

interface FamilyQuoteExport {
  id: number;
  name: string;
  description: string;
  format: 'pdf' | 'excel' | 'csv';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  filePath?: string;
  fileSize?: number;
  totalQuotes: number;
  dateRange?: string;
  errorMessage?: string;
  createdAt: string;
  processingCompleted?: string;
}

interface EmailDelivery {
  id: number;
  exportId: number;
  recipient: string;
  subject: string;
  status: 'pending' | 'sent' | 'failed';
  sentAt?: string;
  errorMessage?: string;
}

interface FamilyBookStats {
  totalQuotes: number;
  contributors: number;
  thisWeek: number;
}

export default function Repository() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [selectedExport, setSelectedExport] = useState<FamilyQuoteExport | null>(null);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel' | 'csv'>('pdf');
  const [exportName, setExportName] = useState('');
  const [exportDescription, setExportDescription] = useState('');
  const [emailRecipient, setEmailRecipient] = useState('');
  const [emailSubject, setEmailSubject] = useState('Family Book of Quotes Export');
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [previewData, setPreviewData] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch family quote exports
  const { data: exports = [], isLoading: exportsLoading, refetch: refetchExports } = useQuery<FamilyQuoteExport[]>({
    queryKey: ['/api/repository/family-quote-exports'],
    enabled: isAuthenticated,
    refetchInterval: 5000, // Refresh every 5 seconds to update status
  });

  // Fetch email deliveries
  const { data: emailDeliveries = [], isLoading: emailsLoading } = useQuery<EmailDelivery[]>({
    queryKey: ['/api/repository/email-deliveries'],
    enabled: isAuthenticated,
  });

  // Fetch family book stats
  const { data: familyBookStats } = useQuery<FamilyBookStats>({
    queryKey: ['/api/repository/family-book-stats'],
    enabled: isAuthenticated,
  });

  // Create family quote export mutation
  const createExportMutation = useMutation({
    mutationFn: async (exportData: any) => {
      return await apiRequest('POST', '/api/repository/family-quote-exports', exportData);
    },
    onSuccess: () => {
      toast({
        title: "Export Started",
        description: "Your family quote export has been queued for processing.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/repository/family-quote-exports'] });
      setExportName('');
      setExportDescription('');
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: "Failed to start family quote export. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Email export mutation
  const emailExportMutation = useMutation({
    mutationFn: async (emailData: any) => {
      return await apiRequest('POST', '/api/repository/email-export', emailData);
    },
    onSuccess: () => {
      toast({
        title: "Email Sent",
        description: "The export has been emailed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/repository/email-deliveries'] });
      setShowEmailDialog(false);
      setEmailRecipient('');
    },
    onError: (error) => {
      toast({
        title: "Email Failed",
        description: "Failed to send email. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Preview export mutation
  const previewExportMutation = useMutation({
    mutationFn: async (exportId: number) => {
      return await apiRequest('GET', `/api/repository/family-quote-exports/${exportId}/preview`);
    },
    onSuccess: (data) => {
      setPreviewData(data);
      setShowPreviewDialog(true);
    },
    onError: (error) => {
      toast({
        title: "Preview Failed",
        description: "Failed to generate export preview.",
        variant: "destructive",
      });
    },
  });

  const handleCreateExport = async () => {
    if (!exportName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a name for your export.",
        variant: "destructive",
      });
      return;
    }

    createExportMutation.mutate({
      name: exportName,
      description: exportDescription,
      format: exportFormat,
    });
  };

  const handleDownload = async (exportItem: FamilyQuoteExport) => {
    try {
      const response = await fetch(`/api/repository/family-quote-exports/${exportItem.id}/download`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${exportItem.name}.${exportItem.format}`;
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

  const handleEmailExport = (exportItem: FamilyQuoteExport) => {
    setSelectedExport(exportItem);
    setEmailSubject(`Family Book of Quotes - ${exportItem.name}`);
    setShowEmailDialog(true);
  };

  const handleSendEmail = () => {
    if (!emailRecipient.trim()) {
      toast({
        title: "Email Required",
        description: "Please enter an email recipient.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedExport) return;

    emailExportMutation.mutate({
      exportId: selectedExport.id,
      recipient: emailRecipient,
      subject: emailSubject,
    });
  };

  const handlePreview = (exportItem: FamilyQuoteExport) => {
    previewExportMutation.mutate(exportItem.id);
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
        return <FileText className="w-4 h-4 text-green-500" />;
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
            <CardDescription>Please log in to access the Repository</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Repository</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Export, view, download, and email your family book quotes
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => refetchExports()}
            className="w-full sm:w-auto"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Family Book Stats */}
      {familyBookStats && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Family Book Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{familyBookStats.totalQuotes || 0}</div>
                <div className="text-sm text-muted-foreground">Total Quotes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{familyBookStats.contributors || 0}</div>
                <div className="text-sm text-muted-foreground">Contributors</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{familyBookStats.thisWeek || 0}</div>
                <div className="text-sm text-muted-foreground">This Week</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{exports.filter(e => e.status === 'completed').length}</div>
                <div className="text-sm text-muted-foreground">Exports Ready</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="create-export" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-3 h-auto">
          <TabsTrigger value="create-export" className="text-xs sm:text-sm p-2 sm:p-3">
            <span className="hidden sm:inline">Create Export</span>
            <span className="sm:hidden">Create</span>
          </TabsTrigger>
          <TabsTrigger value="export-history" className="text-xs sm:text-sm p-2 sm:p-3">
            <span className="hidden sm:inline">Export History</span>
            <span className="sm:hidden">History</span>
          </TabsTrigger>
          <TabsTrigger value="email-log" className="text-xs sm:text-sm p-2 sm:p-3">
            <span className="hidden sm:inline">Email Log</span>
            <span className="sm:hidden">Emails</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="create-export" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Create Family Quote Export</CardTitle>
              <CardDescription className="text-sm">
                Export all quotes from the Family Book of Quotes into your preferred format
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="exportName">Export Name</Label>
                  <Input
                    id="exportName"
                    value={exportName}
                    onChange={(e) => setExportName(e.target.value)}
                    placeholder="e.g., Family Quotes 2025"
                    data-testid="input-export-name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="format">Export Format</Label>
                  <Select value={exportFormat} onValueChange={(value: any) => setExportFormat(value)}>
                    <SelectTrigger data-testid="select-export-format">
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
                          <FileText className="w-4 h-4 text-green-500" />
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="exportDescription">Description (Optional)</Label>
                <Textarea
                  id="exportDescription"
                  value={exportDescription}
                  onChange={(e) => setExportDescription(e.target.value)}
                  placeholder="Add a description for this export..."
                  rows={3}
                  data-testid="textarea-export-description"
                />
              </div>

              <Separator />

              <Button 
                onClick={handleCreateExport}
                disabled={createExportMutation.isPending}
                className="w-full"
                data-testid="button-create-export"
              >
                {createExportMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4 mr-2" />
                )}
                Create Export
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export-history" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Export History</CardTitle>
              <CardDescription className="text-sm">
                View, download, and email your family quote exports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-4 pr-2">
                  {exports.map((exportItem) => (
                    <div key={exportItem.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 border rounded-lg gap-4">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="flex-shrink-0 flex items-center gap-2">
                          {getStatusIcon(exportItem.status)}
                          {getFormatIcon(exportItem.format)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-medium text-base truncate" data-testid={`text-export-name-${exportItem.id}`}>
                            {exportItem.name}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {exportItem.totalQuotes} quotes • Created {new Date(exportItem.createdAt).toLocaleDateString()}
                            {exportItem.fileSize && ` • ${formatFileSize(exportItem.fileSize)}`}
                          </p>
                          {exportItem.description && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {exportItem.description}
                            </p>
                          )}
                          {exportItem.errorMessage && (
                            <p className="text-sm text-red-500 mt-1">
                              Error: {exportItem.errorMessage}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant={
                          exportItem.status === 'completed' ? 'default' : 
                          exportItem.status === 'failed' ? 'destructive' :
                          exportItem.status === 'processing' ? 'default' : 'secondary'
                        } className="text-xs">
                          {exportItem.status}
                        </Badge>
                        {exportItem.status === 'completed' && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePreview(exportItem)}
                              data-testid={`button-preview-${exportItem.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              <span className="hidden sm:inline">Preview</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDownload(exportItem)}
                              data-testid={`button-download-${exportItem.id}`}
                            >
                              <Download className="w-4 h-4 mr-1" />
                              <span className="hidden sm:inline">Download</span>
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleEmailExport(exportItem)}
                              data-testid={`button-email-${exportItem.id}`}
                            >
                              <Mail className="w-4 h-4 mr-1" />
                              <span className="hidden sm:inline">Email</span>
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}

                  {exports.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Archive className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No exports found. Create your first family quote export above.</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email-log" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Email Delivery Log</CardTitle>
              <CardDescription className="text-sm">
                Track all emailed family quote exports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-3 pr-2">
                  {emailDeliveries.map((delivery) => (
                    <div key={delivery.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          <span className="font-medium">{delivery.subject}</span>
                        </div>
                        <Badge variant={
                          delivery.status === 'sent' ? 'default' :
                          delivery.status === 'failed' ? 'destructive' : 'secondary'
                        }>
                          {delivery.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        To: {delivery.recipient}
                        {delivery.sentAt && ` • Sent ${new Date(delivery.sentAt).toLocaleString()}`}
                      </p>
                      {delivery.errorMessage && (
                        <p className="text-sm text-red-500 mt-1">
                          Error: {delivery.errorMessage}
                        </p>
                      )}
                    </div>
                  ))}

                  {emailDeliveries.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No emails sent yet.</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email Export</DialogTitle>
            <DialogDescription>
              Send the family quote export to an email address
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="emailRecipient">Email Address</Label>
              <Input
                id="emailRecipient"
                type="email"
                value={emailRecipient}
                onChange={(e) => setEmailRecipient(e.target.value)}
                placeholder="recipient@example.com"
                data-testid="input-email-recipient"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="emailSubject">Subject</Label>
              <Input
                id="emailSubject"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                data-testid="input-email-subject"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowEmailDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleSendEmail}
                disabled={emailExportMutation.isPending}
                data-testid="button-send-email"
              >
                {emailExportMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Mail className="w-4 h-4 mr-2" />
                )}
                Send Email
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Export Preview</DialogTitle>
            <DialogDescription>
              Preview of your family quote export
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            {previewData && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Total Quotes:</strong> {previewData.totalQuotes || 0}
                  </div>
                  <div>
                    <strong>Format:</strong> {previewData.format?.toUpperCase()}
                  </div>
                </div>
                <Separator />
                <div className="space-y-3">
                  {previewData.sampleQuotes?.map((quote: any, index: number) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <blockquote className="text-sm italic">"{quote.text}"</blockquote>
                      {quote.author && (
                        <cite className="text-xs text-muted-foreground mt-1 block">— {quote.author}</cite>
                      )}
                      {quote.contributor && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Added by {quote.contributor}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}