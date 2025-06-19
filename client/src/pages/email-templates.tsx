import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Mail, FileText, Eye, Edit, Trash2, Plus, Download } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
      description: `${template.templateName} has been exported successfully`,
    });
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
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Mail className="h-8 w-8" />
            Email Templates
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage and customize notification email templates for different subscription tiers
          </p>
        </div>

        <Tabs value={viewMode} onValueChange={(value: any) => setViewMode(value)} className="w-full">
          <div className="flex justify-between items-center mb-6">
            <TabsList>
              <TabsTrigger value="list" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Template List
              </TabsTrigger>
              <TabsTrigger value="preview" className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Preview
              </TabsTrigger>
            </TabsList>
            
            <div className="flex gap-2">
              <Button onClick={loadTemplates} disabled={loading} variant="outline">
                {loading ? (
                  <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                Reload Templates
              </Button>
              <Button variant="default" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create New
              </Button>
            </div>
          </div>

          <TabsContent value="list">
            <div className="grid gap-4">
              {templates.length === 0 ? (
                <Card className="p-8 text-center">
                  <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Templates Found</h3>
                  <p className="text-muted-foreground mb-4">
                    No email templates are currently available. Click "Reload Templates" to fetch default templates.
                  </p>
                </Card>
              ) : (
                templates.map((template) => (
                  <Card key={template.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <CardTitle className="flex items-center gap-2">
                            <Mail className="h-5 w-5" />
                            {template.templateName}
                          </CardTitle>
                          <CardDescription>{template.description}</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getTemplateTypeColor(template.templateType)}>
                            {template.templateType.replace('_', ' ').toUpperCase()}
                          </Badge>
                          {template.isActive && (
                            <Badge variant="secondary">Active</Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Subject:</span>
                            <p className="text-muted-foreground">{template.subject}</p>
                          </div>
                          <div>
                            <span className="font-medium">Subscription Tier:</span>
                            <p className="text-muted-foreground">{template.subscriptionTier}</p>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedTemplate(template);
                              setViewMode('preview');
                            }}
                            className="flex items-center gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            Preview
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-2"
                          >
                            <Edit className="h-4 w-4" />
                            Edit
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => exportTemplate(template)}
                            className="flex items-center gap-2"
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
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Template Preview: {selectedTemplate.templateName}
                  </CardTitle>
                  <CardDescription>
                    Preview how this email template will appear to recipients
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="border rounded-lg p-4 bg-muted/20">
                    <div className="text-sm text-muted-foreground mb-2">Email Subject:</div>
                    <div className="font-medium text-lg">{selectedTemplate.subject}</div>
                  </div>
                  
                  <div className="border rounded-lg p-6 bg-white dark:bg-gray-900">
                    <div className="text-sm text-muted-foreground mb-4">Email Content:</div>
                    <div 
                      className="prose dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: selectedTemplate.htmlContent }}
                    />
                  </div>
                  
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">Type:</span> {selectedTemplate.templateType}
                    </div>
                    <div>
                      <span className="font-medium">Tier:</span> {selectedTemplate.subscriptionTier}
                    </div>
                    <div>
                      <span className="font-medium">Status:</span> {selectedTemplate.isActive ? 'Active' : 'Inactive'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="p-8 text-center">
                <Eye className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Template Selected</h3>
                <p className="text-muted-foreground">
                  Select a template from the list to preview its content.
                </p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}