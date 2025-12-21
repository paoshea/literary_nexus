import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { FileText, Download, Eye, Plus, Trash2, Edit, BookOpen, Award, Briefcase, GraduationCap, Sparkles, Lock, Crown } from 'lucide-react';

interface CVTemplate {
  id: number;
  templateKey: string;
  name: string;
  description: string;
  category: string;
  subscriptionTier: string;
  literaryFocus: boolean;
  thumbnailUrl: string;
}

interface CVDocument {
  id: number;
  templateId: number;
  title: string;
  contentData: any;
  status: string;
  pdfFilePath?: string;
  generationCount: number;
  createdAt: string;
  updatedAt: string;
}

interface CVData {
  personalInfo: {
    fullName: string;
    email: string;
    phone?: string;
    location?: string;
    website?: string;
    linkedin?: string;
  };
  summary?: string;
  publications: Array<{
    title: string;
    publisher?: string;
    publicationDate?: string;
    isbn?: string;
    genre?: string;
  }>;
  awards: Array<{
    name: string;
    description: string;
    dateEarned: string;
  }>;
  experience: Array<{
    title: string;
    organization?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    graduationDate?: string;
    field?: string;
  }>;
  skills: string[];
  platformAchievements?: {
    subscriptionTier?: string;
    totalBooks?: number;
    totalAchievements?: number;
  };
}

export default function CVBuilder() {
  const { toast } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<CVTemplate | null>(null);
  const [cvData, setCVData] = useState<CVData | null>(null);
  const [cvTitle, setCVTitle] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editingCVId, setEditingCVId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('create');

  const { data: templates = [], isLoading: templatesLoading } = useQuery<CVTemplate[]>({
    queryKey: ['/api/cv/templates/tier'],
  });

  const { data: cvDocuments = [], isLoading: documentsLoading } = useQuery<CVDocument[]>({
    queryKey: ['/api/cv/documents'],
  });

  const { data: autoPopulatedData, isLoading: autoPopulating } = useQuery({
    queryKey: ['/api/cv/auto-populate'],
    enabled: false,
  });

  const createCVMutation = useMutation({
    mutationFn: async (data: { templateId: number; title: string; contentData: CVData }) => {
      const response = await apiRequest('POST', '/api/cv/documents', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'CV created successfully! View it in the My CVs tab.' });
      queryClient.invalidateQueries({ queryKey: ['/api/cv/documents'] });
      resetForm();
      setActiveTab('manage');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to create CV';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    },
  });

  const generatePDFMutation = useMutation({
    mutationFn: async (cvId: number) => {
      const response = await apiRequest('POST', `/api/cv/documents/${cvId}/generate`);
      return await response.json();
    },
    onSuccess: (data: any) => {
      toast({ title: 'Success', description: 'PDF generated successfully!' });
      queryClient.invalidateQueries({ queryKey: ['/api/cv/documents'] });
      if (data?.pdfPath) {
        window.open(data.pdfPath, '_blank');
      }
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to generate PDF';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    },
  });

  const deleteCVMutation = useMutation({
    mutationFn: async (cvId: number) => {
      const response = await apiRequest('DELETE', `/api/cv/documents/${cvId}`);
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'CV deleted successfully!' });
      queryClient.invalidateQueries({ queryKey: ['/api/cv/documents'] });
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to delete CV';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    },
  });

  const handleAutoPopulate = async () => {
    const result = await queryClient.fetchQuery({
      queryKey: ['/api/cv/auto-populate'],
    });
    if (result) {
      setCVData(result as CVData);
      toast({ title: 'Success', description: 'CV data auto-populated from your profile!' });
    }
  };

  const handleCreateCV = () => {
    if (!selectedTemplate || !cvData || !cvTitle) {
      toast({ title: 'Error', description: 'Please select a template and fill in CV details', variant: 'destructive' });
      return;
    }

    createCVMutation.mutate({
      templateId: selectedTemplate.id,
      title: cvTitle,
      contentData: cvData,
    });
  };

  const handleGeneratePDF = (cvId: number) => {
    generatePDFMutation.mutate(cvId);
  };

  const handleDeleteCV = (cvId: number) => {
    if (confirm('Are you sure you want to delete this CV?')) {
      deleteCVMutation.mutate(cvId);
    }
  };

  const resetForm = () => {
    setSelectedTemplate(null);
    setCVData(null);
    setCVTitle('');
    setEditMode(false);
    setEditingCVId(null);
  };

  const addPublication = () => {
    if (!cvData) return;
    setCVData({
      ...cvData,
      publications: [
        ...cvData.publications,
        { title: '', publisher: '', publicationDate: '', isbn: '', genre: '' }
      ]
    });
  };

  const removePublication = (index: number) => {
    if (!cvData) return;
    setCVData({
      ...cvData,
      publications: cvData.publications.filter((_, i) => i !== index)
    });
  };

  const addAward = () => {
    if (!cvData) return;
    setCVData({
      ...cvData,
      awards: [
        ...cvData.awards,
        { name: '', description: '', dateEarned: '' }
      ]
    });
  };

  const removeAward = (index: number) => {
    if (!cvData) return;
    setCVData({
      ...cvData,
      awards: cvData.awards.filter((_, i) => i !== index)
    });
  };

  const getTierBadgeColor = (tier: string) => {
    const colors: Record<string, string> = {
      free: 'bg-gray-500',
      reader: 'bg-blue-500',
      author: 'bg-purple-500',
      self_publisher: 'bg-amber-500',
      publisher: 'bg-rose-500',
    };
    return colors[tier] || 'bg-gray-500';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'literary':
        return <BookOpen className="w-4 h-4" />;
      case 'academic':
        return <GraduationCap className="w-4 h-4" />;
      case 'business':
        return <Briefcase className="w-4 h-4" />;
      case 'creative':
        return <Sparkles className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-8 h-8 text-amber-600" />
            Professional CV Builder
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Create beautiful, literary-focused CVs powered by professional templates
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-auto">
            <TabsTrigger value="create" data-testid="tab-create-cv">
              <Plus className="w-4 h-4 mr-2" />
              Create New CV
            </TabsTrigger>
            <TabsTrigger value="manage" data-testid="tab-manage-cvs">
              <FileText className="w-4 h-4 mr-2" />
              My CVs ({cvDocuments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create" className="space-y-6">
            {/* Template Selection */}
            <Card data-testid="card-template-selection">
              <CardHeader>
                <CardTitle>Step 1: Select a Template</CardTitle>
                <CardDescription>Choose from our literary-focused professional CV templates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {templatesLoading ? (
                    <div className="col-span-full text-center py-8 text-gray-500">Loading templates...</div>
                  ) : (
                    templates.map((template: CVTemplate) => (
                      <div
                        key={template.id}
                        onClick={() => setSelectedTemplate(template)}
                        className={`cursor-pointer rounded-lg border-2 p-4 transition-all hover:shadow-md ${
                          selectedTemplate?.id === template.id
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-amber-300'
                        }`}
                        data-testid={`template-${template.templateKey}`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getCategoryIcon(template.category)}
                            <h3 className="font-semibold text-gray-900 dark:text-white">{template.name}</h3>
                          </div>
                          <Badge className={`${getTierBadgeColor(template.subscriptionTier)} text-white`}>
                            {template.subscriptionTier}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{template.description}</p>
                        <div className="flex items-center gap-2 text-xs">
                          {template.literaryFocus && (
                            <Badge variant="outline" className="text-amber-600 border-amber-600">
                              Literary Focus
                            </Badge>
                          )}
                          <Badge variant="outline" className="capitalize">
                            {template.category}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* CV Details */}
            {selectedTemplate && (
              <>
                <Card data-testid="card-cv-details">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Step 2: Fill in Your CV Details</CardTitle>
                      <CardDescription>Auto-populate from your profile or enter manually</CardDescription>
                    </div>
                    <Button 
                      onClick={handleAutoPopulate} 
                      variant="outline" 
                      disabled={autoPopulating}
                      data-testid="button-auto-populate"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Auto-Populate
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* CV Title */}
                    <div>
                      <Label htmlFor="cv-title">CV Title *</Label>
                      <Input
                        id="cv-title"
                        value={cvTitle}
                        onChange={(e) => setCVTitle(e.target.value)}
                        placeholder="e.g., Author Professional CV 2025"
                        data-testid="input-cv-title"
                      />
                    </div>

                    {/* Personal Information */}
                    {cvData && (
                      <>
                        <div>
                          <h3 className="text-lg font-semibold mb-3">Personal Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="full-name">Full Name *</Label>
                              <Input
                                id="full-name"
                                value={cvData.personalInfo.fullName}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, fullName: e.target.value }
                                })}
                                data-testid="input-full-name"
                              />
                            </div>
                            <div>
                              <Label htmlFor="email">Email *</Label>
                              <Input
                                id="email"
                                type="email"
                                value={cvData.personalInfo.email}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, email: e.target.value }
                                })}
                                data-testid="input-email"
                              />
                            </div>
                            <div>
                              <Label htmlFor="phone">Phone</Label>
                              <Input
                                id="phone"
                                value={cvData.personalInfo.phone || ''}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, phone: e.target.value }
                                })}
                                data-testid="input-phone"
                              />
                            </div>
                            <div>
                              <Label htmlFor="location">Location</Label>
                              <Input
                                id="location"
                                value={cvData.personalInfo.location || ''}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, location: e.target.value }
                                })}
                                data-testid="input-location"
                              />
                            </div>
                            <div>
                              <Label htmlFor="website">Website</Label>
                              <Input
                                id="website"
                                value={cvData.personalInfo.website || ''}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, website: e.target.value }
                                })}
                                data-testid="input-website"
                              />
                            </div>
                            <div>
                              <Label htmlFor="linkedin">LinkedIn</Label>
                              <Input
                                id="linkedin"
                                value={cvData.personalInfo.linkedin || ''}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, linkedin: e.target.value }
                                })}
                                data-testid="input-linkedin"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Professional Summary */}
                        <div>
                          <Label htmlFor="summary">Professional Summary</Label>
                          <Textarea
                            id="summary"
                            value={cvData.summary || ''}
                            onChange={(e) => setCVData({ ...cvData, summary: e.target.value })}
                            rows={4}
                            placeholder="Brief overview of your professional background and expertise..."
                            data-testid="textarea-summary"
                          />
                        </div>

                        {/* Publications */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                              <BookOpen className="w-5 h-5 text-amber-600" />
                              Published Works
                            </h3>
                            <Button onClick={addPublication} size="sm" variant="outline" data-testid="button-add-publication">
                              <Plus className="w-4 h-4 mr-1" />
                              Add Publication
                            </Button>
                          </div>
                          <div className="space-y-4">
                            {cvData.publications.map((pub, index) => (
                              <div key={index} className="border rounded-lg p-4 relative">
                                <Button
                                  onClick={() => removePublication(index)}
                                  size="sm"
                                  variant="ghost"
                                  className="absolute top-2 right-2"
                                  data-testid={`button-remove-publication-${index}`}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-12">
                                  <div className="md:col-span-2">
                                    <Label>Title *</Label>
                                    <Input
                                      value={pub.title}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].title = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-title-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>Publisher</Label>
                                    <Input
                                      value={pub.publisher || ''}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].publisher = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-publisher-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>Publication Date</Label>
                                    <Input
                                      value={pub.publicationDate || ''}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].publicationDate = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-date-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>ISBN</Label>
                                    <Input
                                      value={pub.isbn || ''}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].isbn = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-isbn-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>Genre</Label>
                                    <Input
                                      value={pub.genre || ''}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].genre = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-genre-${index}`}
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Awards */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                              <Award className="w-5 h-5 text-amber-600" />
                              Awards & Recognition
                            </h3>
                            <Button onClick={addAward} size="sm" variant="outline" data-testid="button-add-award">
                              <Plus className="w-4 h-4 mr-1" />
                              Add Award
                            </Button>
                          </div>
                          <div className="space-y-4">
                            {cvData.awards.map((award, index) => (
                              <div key={index} className="border rounded-lg p-4 relative">
                                <Button
                                  onClick={() => removeAward(index)}
                                  size="sm"
                                  variant="ghost"
                                  className="absolute top-2 right-2"
                                  data-testid={`button-remove-award-${index}`}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-12">
                                  <div className="md:col-span-2">
                                    <Label>Award Name *</Label>
                                    <Input
                                      value={award.name}
                                      onChange={(e) => {
                                        const newAwards = [...cvData.awards];
                                        newAwards[index].name = e.target.value;
                                        setCVData({ ...cvData, awards: newAwards });
                                      }}
                                      data-testid={`input-award-name-${index}`}
                                    />
                                  </div>
                                  <div className="md:col-span-2">
                                    <Label>Description</Label>
                                    <Textarea
                                      value={award.description}
                                      onChange={(e) => {
                                        const newAwards = [...cvData.awards];
                                        newAwards[index].description = e.target.value;
                                        setCVData({ ...cvData, awards: newAwards });
                                      }}
                                      rows={2}
                                      data-testid={`textarea-award-description-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>Date Earned</Label>
                                    <Input
                                      value={award.dateEarned}
                                      onChange={(e) => {
                                        const newAwards = [...cvData.awards];
                                        newAwards[index].dateEarned = e.target.value;
                                        setCVData({ ...cvData, awards: newAwards });
                                      }}
                                      data-testid={`input-award-date-${index}`}
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Separator />

                        <div className="flex gap-4">
                          <Button
                            onClick={handleCreateCV}
                            disabled={createCVMutation.isPending}
                            className="flex-1"
                            data-testid="button-create-cv"
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            {createCVMutation.isPending ? 'Creating...' : 'Create CV'}
                          </Button>
                          <Button onClick={resetForm} variant="outline" data-testid="button-cancel-create">
                            Cancel
                          </Button>
                        </div>
                      </>
                    )}

                    {!cvData && (
                      <div className="text-center py-8">
                        <Button onClick={handleAutoPopulate} size="lg" data-testid="button-start-auto-populate">
                          <Sparkles className="w-5 h-5 mr-2" />
                          Start with Auto-Populate
                        </Button>
                        <p className="mt-3 text-sm text-gray-500">
                          Or manually enter your CV details below after clicking above
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          <TabsContent value="manage" className="space-y-4">
            {documentsLoading ? (
              <Card>
                <CardContent className="py-8 text-center text-gray-500">
                  Loading your CVs...
                </CardContent>
              </Card>
            ) : cvDocuments.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No CVs yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Create your first professional CV to get started
                  </p>
                  <Button onClick={() => setActiveTab('create')} data-testid="button-create-first-cv">
                    <Plus className="w-4 h-4 mr-2" />
                    Create New CV
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cvDocuments.map((cv: CVDocument) => (
                  <Card key={cv.id} data-testid={`cv-card-${cv.id}`}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="truncate">{cv.title}</span>
                        <Badge variant={cv.status === 'completed' ? 'default' : 'outline'}>
                          {cv.status}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        Created {new Date(cv.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={() => handleGeneratePDF(cv.id)}
                          disabled={generatePDFMutation.isPending}
                          size="sm"
                          data-testid={`button-generate-pdf-${cv.id}`}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          {cv.status === 'completed' ? 'Re-generate' : 'Generate PDF'}
                        </Button>
                        {cv.pdfFilePath && (
                          <Button
                            onClick={() => window.open(cv.pdfFilePath, '_blank')}
                            size="sm"
                            variant="outline"
                            data-testid={`button-view-pdf-${cv.id}`}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        Generated {cv.generationCount} time{cv.generationCount !== 1 ? 's' : ''}
                      </div>
                      <Separator />
                      <Button
                        onClick={() => handleDeleteCV(cv.id)}
                        disabled={deleteCVMutation.isPending}
                        variant="outline"
                        size="sm"
                        className="w-full text-red-600 hover:text-red-700"
                        data-testid={`button-delete-cv-${cv.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
