import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Mail, FileText, Eye, Edit, Trash2, Plus, Download, Settings } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface EmailTemplate {
  id: number;
  templateName: string;
  description: string;
  subscriptionTier: string;
  templateType: string;
  subject: string;
  htmlContent: string;
  createdAt: string;
  isActive: boolean;
}

export default function EmailTemplates() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'preview'>('list');
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);

  // Check if user is Platform Admin - only Platform Admins can manage notification templates
  const hasAccess = user?.isPlatformAdmin;

  useEffect(() => {
    if (isAuthenticated && hasAccess) {
      loadTemplates();
    }
  }, [isAuthenticated, hasAccess]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/email-templates', {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setTemplates(data.templates || []);
      toast({
        title: "Templates Loaded",
        description: `${data.templates?.length || 0} email templates loaded successfully`,
      });
    } catch (error) {
      console.error('Error loading templates:', error);
      toast({
        title: "Error",
        description: "Failed to load email templates",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getTemplateTypeColor = (type: string) => {
    switch (type) {
      case 'milestone': return 'bg-green-100 text-green-800';
      case 'daily_goal': return 'bg-blue-100 text-blue-800';
      case 'weekly_summary': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const exportTemplate = (template: EmailTemplate) => {
    const exportData = {
      templateName: template.templateName,
      subject: template.subject,
      htmlContent: template.htmlContent,
      templateType: template.templateType,
      description: template.description
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.templateName.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Template Exported",
      description: `${template.templateName} has been exported successfully to Downloads folder`,
    });
  };

  const editTemplate = (template: EmailTemplate) => {
    setEditingTemplate({ ...template });
    setShowEditDialog(true);
  };

  const saveEditedTemplate = async () => {
    if (!editingTemplate) return;
    
    try {
      const response = await fetch(`/api/email-templates/${editingTemplate.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateName: editingTemplate.templateName,
          subject: editingTemplate.subject,
          htmlContent: editingTemplate.htmlContent,
          description: editingTemplate.description,
          templateType: editingTemplate.templateType,
          subscriptionTier: editingTemplate.subscriptionTier,
          isActive: editingTemplate.isActive
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      // Refresh templates list
      await loadTemplates();
      setShowEditDialog(false);
      setEditingTemplate(null);
      
      toast({
        title: "Template Updated",
        description: `${editingTemplate.templateName} has been updated successfully`,
      });
    } catch (error) {
      console.error('Error updating template:', error);
      toast({
        title: "Error",
        description: "Failed to update email template",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-4 sm:py-8 px-4">
        <div className="flex items-center justify-center h-32 sm:h-64">
          <div className="animate-spin w-6 h-6 sm:w-8 sm:h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please log in to access email templates.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardHeader>
            <CardTitle>Access Restricted</CardTitle>
            <CardDescription>
              Email template management is available for Author Tier ($9.99/month) and higher subscription plans.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto py-4 sm:py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white dark:bg-gray-900 shadow-sm border border-gray-200 dark:border-gray-700 rounded-lg">
            <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
                <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
                  <Settings className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="font-medium text-sm sm:text-base">Platform Admin Controls</span>
                </div>
                <p className="text-blue-700 dark:text-blue-300 text-xs sm:text-sm mt-1">
                  Customize notification templates sent to users across all subscription tiers
                </p>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <Mail className="h-6 w-6 sm:h-8 sm:w-8" />
                    <span>Notification Email Templates</span>
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-2 text-sm sm:text-base">
                    Manage base notification templates for all platform notification types
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6">
              <Tabs value={viewMode} onValueChange={(value: any) => setViewMode(value)} className="w-full">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-4 sm:mb-6">
                  <TabsList className="w-full sm:w-auto">
                    <TabsTrigger value="list" className="flex items-center gap-2 flex-1 sm:flex-initial">
                      <FileText className="h-4 w-4" />
                      <span className="hidden sm:inline">Template List</span>
                      <span className="sm:hidden">List</span>
                    </TabsTrigger>
                    <TabsTrigger value="preview" className="flex items-center gap-2 flex-1 sm:flex-initial">
                      <Eye className="h-4 w-4" />
                      <span className="hidden sm:inline">Preview</span>
                      <span className="sm:hidden">Preview</span>
                    </TabsTrigger>
                  </TabsList>
                  
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button 
                      onClick={loadTemplates} 
                      disabled={loading} 
                      variant="outline"
                      size="sm"
                      className="w-full sm:w-auto"
                    >
                      {loading ? (
                        <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                      ) : (
                        <Mail className="h-4 w-4" />
                      )}
                      <span className="ml-2">Reload</span>
                    </Button>
                    <Button 
                      variant="default" 
                      size="sm"
                      className="flex items-center gap-2 w-full sm:w-auto"
                    >
                      <Plus className="h-4 w-4" />
                      Create New
                    </Button>
                  </div>
                </div>

                <TabsContent value="list">
                  <div className="grid gap-4 sm:gap-6">
                    {templates.length === 0 ? (
                      <Card className="p-6 sm:p-8 text-center">
                        <Mail className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Templates Found</h3>
                        <p className="text-muted-foreground mb-4 text-sm sm:text-base">
                          No email templates are currently available. Click "Reload" to fetch default templates.
                        </p>
                      </Card>
                    ) : (
                      templates.map((template) => (
                        <Card key={template.id} className="hover:shadow-lg transition-shadow">
                          <CardHeader className="p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 sm:gap-4">
                              <div className="space-y-2 flex-1">
                                <CardTitle className="flex items-start gap-2 text-lg sm:text-xl">
                                  <Mail className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 mt-1" />
                                  <span className="break-words">{template.templateName}</span>
                                </CardTitle>
                                <CardDescription className="text-sm break-words">{template.description}</CardDescription>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                                <Badge className={`${getTemplateTypeColor(template.templateType)} text-xs`}>
                                  {template.templateType.replace('_', ' ').toUpperCase()}
                                </Badge>
                                {template.isActive && (
                                  <Badge variant="secondary" className="text-xs">Active</Badge>
                                )}
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 gap-3 text-sm">
                                <div>
                                  <span className="font-medium text-gray-900 dark:text-gray-100">Subject:</span>
                                  <p className="text-muted-foreground mt-1 break-words">{template.subject}</p>
                                </div>
                                <div>
                                  <span className="font-medium text-gray-900 dark:text-gray-100">Subscription Tier:</span>
                                  <p className="text-muted-foreground mt-1 capitalize">{template.subscriptionTier}</p>
                                </div>
                              </div>
                              
                              <div className="flex flex-col sm:flex-row gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => {
                                    setSelectedTemplate(template);
                                    setViewMode('preview');
                                  }}
                                  className="flex items-center justify-center gap-2 w-full sm:w-auto"
                                >
                                  <Eye className="h-4 w-4" />
                                  Preview
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => editTemplate(template)}
                                  className="flex items-center justify-center gap-2 w-full sm:w-auto"
                                >
                                  <Edit className="h-4 w-4" />
                                  Edit
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => exportTemplate(template)}
                                  className="flex items-center justify-center gap-2 w-full sm:w-auto"
                                >
                                  <Download className="h-4 w-4" />
                                  Export
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="preview">
                  {selectedTemplate ? (
                    <Card>
                      <CardHeader className="p-4 sm:p-6">
                        <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                          <Eye className="h-4 w-4 sm:h-5 sm:w-5" />
                          <span className="break-words">Template Preview: {selectedTemplate.templateName}</span>
                        </CardTitle>
                        <CardDescription className="text-sm">
                          Preview how this email template will appear to recipients
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4 sm:space-y-6">
                        <div className="border rounded-lg p-3 sm:p-4 bg-muted/20">
                          <div className="text-xs sm:text-sm text-muted-foreground mb-2">Email Subject:</div>
                          <div className="font-medium text-base sm:text-lg break-words">{selectedTemplate.subject}</div>
                        </div>
                        
                        <div className="border rounded-lg p-4 sm:p-6 bg-white dark:bg-gray-900">
                          <div className="text-xs sm:text-sm text-muted-foreground mb-4">Email Content:</div>
                          <div 
                            className="prose dark:prose-invert max-w-none text-sm sm:text-base"
                            dangerouslySetInnerHTML={{ __html: selectedTemplate.htmlContent }}
                          />
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Type:</span>
                            <div className="break-words">{selectedTemplate.templateType}</div>
                          </div>
                          <div>
                            <span className="font-medium">Tier:</span>
                            <div className="capitalize">{selectedTemplate.subscriptionTier}</div>
                          </div>
                          <div>
                            <span className="font-medium">Status:</span>
                            <div>{selectedTemplate.isActive ? 'Active' : 'Inactive'}</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="p-6 sm:p-8 text-center">
                      <Eye className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Template Selected</h3>
                      <p className="text-muted-foreground text-sm sm:text-base">
                        Select a template from the list to preview its content.
                      </p>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Template Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Email Template</DialogTitle>
            <DialogDescription>
              Modify the email template content, subject, and settings
            </DialogDescription>
          </DialogHeader>
          
          {editingTemplate && (
            <div className="space-y-6 p-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="templateName">Template Name</Label>
                  <Input
                    id="templateName"
                    value={editingTemplate.templateName}
                    onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, templateName: e.target.value } : null)}
                    placeholder="Enter template name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="templateType">Template Type</Label>
                  <Input
                    id="templateType"
                    value={editingTemplate.templateType}
                    onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, templateType: e.target.value } : null)}
                    placeholder="e.g., milestone, daily_goal, weekly_summary"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subject">Email Subject</Label>
                <Input
                  id="subject"
                  value={editingTemplate.subject}
                  onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, subject: e.target.value } : null)}
                  placeholder="Enter email subject line"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={editingTemplate.description}
                  onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, description: e.target.value } : null)}
                  placeholder="Describe what this template is used for"
                  rows={2}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="htmlContent">HTML Content</Label>
                <Textarea
                  id="htmlContent"
                  value={editingTemplate.htmlContent}
                  onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, htmlContent: e.target.value } : null)}
                  placeholder="Enter HTML email content"
                  rows={12}
                  className="font-mono text-sm"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subscriptionTier">Subscription Tier</Label>
                  <Input
                    id="subscriptionTier"
                    value={editingTemplate.subscriptionTier}
                    onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, subscriptionTier: e.target.value } : null)}
                    placeholder="e.g., free, author, publisher"
                  />
                </div>
                <div className="flex items-center space-x-2 pt-8">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={editingTemplate.isActive}
                    onChange={(e) => setEditingTemplate(prev => prev ? { ...prev, isActive: e.target.checked } : null)}
                    className="rounded"
                  />
                  <Label htmlFor="isActive">Template is active</Label>
                </div>
              </div>
              
              <div className="flex justify-end gap-4 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setShowEditDialog(false)}
                >
                  Cancel
                </Button>
                <Button onClick={saveEditedTemplate}>
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}