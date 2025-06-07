import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  FileText, 
  Save, 
  Download, 
  Upload,
  Eye,
  Edit,
  Share2,
  GitBranch,
  History,
  Users,
  MessageSquare,
  Settings,
  Plus,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  MoreHorizontal,
  Copy,
  Trash2,
  Archive,
  Star,
  Tag,
  Calendar,
  User,
  Zap,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen
} from 'lucide-react';

interface Manuscript {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  status: 'draft' | 'in_review' | 'published' | 'archived';
  version: string;
  lastModified: string;
  authorId: string;
  authorName: string;
  collaborators: Collaborator[];
  tags: string[];
  genre: string;
  isLocked: boolean;
  lockedBy?: string;
  lockExpires?: string;
  chapters: Chapter[];
  metadata: ManuscriptMetadata;
  versionHistory: Version[];
  comments: Comment[];
}

interface Chapter {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  order: number;
  lastModified: string;
  status: 'draft' | 'complete' | 'needs_review';
  assignedTo?: string;
  comments: Comment[];
}

interface Collaborator {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'editor' | 'reviewer' | 'viewer';
  avatar?: string;
  isOnline: boolean;
  lastSeen: string;
  permissions: string[];
}

interface Version {
  id: string;
  version: string;
  timestamp: string;
  authorId: string;
  authorName: string;
  changes: string;
  wordCountDiff: number;
  type: 'major' | 'minor' | 'patch';
  tags: string[];
  isSnapshot: boolean;
}

interface Comment {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  timestamp: string;
  position: {
    start: number;
    end: number;
  };
  resolved: boolean;
  replies: Comment[];
  type: 'comment' | 'suggestion' | 'question';
}

interface ManuscriptMetadata {
  genre: string;
  targetAudience: string;
  language: string;
  estimatedPages: number;
  readingTime: number;
  complexity: string;
  keywords: string[];
  synopsis: string;
  publishingGoals: string[];
}

interface DocumentStats {
  totalWords: number;
  totalPages: number;
  readingTime: number;
  charactersWithSpaces: number;
  paragraphs: number;
  sentences: number;
  averageWordsPerSentence: number;
  fleschScore: number;
  gradeLevel: string;
}

export default function ContentManagementPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('editor');
  const [selectedManuscript, setSelectedManuscript] = useState<Manuscript | null>(null);
  const [editorContent, setEditorContent] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [collaborativeMode, setCollaborativeMode] = useState(false);
  
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout>();

  // Fetch manuscripts
  const { data: manuscripts, isLoading: manuscriptsLoading } = useQuery<Manuscript[]>({
    queryKey: ['/api/content-management/manuscripts'],
  });

  // Fetch current manuscript details
  const { data: currentManuscript, isLoading: manuscriptLoading } = useQuery<Manuscript>({
    queryKey: ['/api/content-management/manuscripts', selectedManuscript?.id],
    enabled: !!selectedManuscript?.id,
  });

  // Fetch document statistics
  const { data: documentStats } = useQuery<DocumentStats>({
    queryKey: ['/api/content-management/manuscripts', selectedManuscript?.id, 'stats'],
    enabled: !!selectedManuscript?.id,
  });

  // Save manuscript mutation
  const saveManuscriptMutation = useMutation({
    mutationFn: async (data: { id: string; content: string; title?: string }) => {
      return apiRequest('PUT', `/api/content-management/manuscripts/${data.id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Manuscript Saved",
        description: "Your changes have been saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/content-management/manuscripts'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Save Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Create version mutation
  const createVersionMutation = useMutation({
    mutationFn: async (data: { manuscriptId: string; type: 'major' | 'minor' | 'patch'; changes: string }) => {
      return apiRequest('POST', `/api/content-management/manuscripts/${data.manuscriptId}/versions`, data);
    },
    onSuccess: () => {
      toast({
        title: "Version Created",
        description: "New version has been created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/content-management/manuscripts'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Version Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Add collaborator mutation
  const addCollaboratorMutation = useMutation({
    mutationFn: async (data: { manuscriptId: string; email: string; role: string }) => {
      return apiRequest('POST', `/api/content-management/manuscripts/${data.manuscriptId}/collaborators`, data);
    },
    onSuccess: () => {
      toast({
        title: "Collaborator Added",
        description: "Collaborator has been added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/content-management/manuscripts'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Add Collaborator",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (data: { manuscriptId: string; content: string; position?: { start: number; end: number }; type: string }) => {
      return apiRequest('POST', `/api/content-management/manuscripts/${data.manuscriptId}/comments`, data);
    },
    onSuccess: () => {
      toast({
        title: "Comment Added",
        description: "Your comment has been added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/content-management/manuscripts'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Add Comment",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Auto-save functionality
  useEffect(() => {
    if (!autoSaveEnabled || !selectedManuscript || editorContent === selectedManuscript.content) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(() => {
      saveManuscriptMutation.mutate({
        id: selectedManuscript.id,
        content: editorContent
      });
    }, 2000);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [editorContent, selectedManuscript, autoSaveEnabled]);

  // Initialize editor content when manuscript is selected
  useEffect(() => {
    if (currentManuscript) {
      setEditorContent(currentManuscript.content);
      setSelectedManuscript(currentManuscript);
    }
  }, [currentManuscript]);

  const handleManuscriptSelect = (manuscript: Manuscript) => {
    setSelectedManuscript(manuscript);
    setEditorContent(manuscript.content);
  };

  const handleSaveManuscript = () => {
    if (!selectedManuscript) return;
    
    saveManuscriptMutation.mutate({
      id: selectedManuscript.id,
      content: editorContent,
      title: selectedManuscript.title
    });
  };

  const handleCreateVersion = (type: 'major' | 'minor' | 'patch', changes: string) => {
    if (!selectedManuscript) return;
    
    createVersionMutation.mutate({
      manuscriptId: selectedManuscript.id,
      type,
      changes
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="outline" className="text-blue-600 border-blue-200">Draft</Badge>;
      case 'in_review':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-200">In Review</Badge>;
      case 'published':
        return <Badge variant="outline" className="text-green-600 border-green-200">Published</Badge>;
      case 'archived':
        return <Badge variant="outline" className="text-gray-600 border-gray-200">Archived</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getCollaboratorRoleBadge = (role: string) => {
    switch (role) {
      case 'owner':
        return <Badge className="bg-purple-100 text-purple-800">Owner</Badge>;
      case 'editor':
        return <Badge className="bg-blue-100 text-blue-800">Editor</Badge>;
      case 'reviewer':
        return <Badge className="bg-green-100 text-green-800">Reviewer</Badge>;
      case 'viewer':
        return <Badge className="bg-gray-100 text-gray-800">Viewer</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const formatWordCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  const filteredManuscripts = manuscripts?.filter(manuscript => {
    const matchesSearch = manuscript.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         manuscript.authorName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || manuscript.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="container mx-auto py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Content Management</h1>
          <p className="text-muted-foreground">
            Manage manuscripts, collaborate with teams, and track versions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Manuscript
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Manuscript List */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Manuscripts</CardTitle>
              <div className="space-y-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search manuscripts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="in_review">In Review</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[600px]">
                <div className="space-y-2 p-4">
                  {filteredManuscripts?.map((manuscript) => (
                    <Card 
                      key={manuscript.id}
                      className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                        selectedManuscript?.id === manuscript.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => handleManuscriptSelect(manuscript)}
                    >
                      <CardContent className="p-3">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <h4 className="font-medium text-sm leading-tight">{manuscript.title}</h4>
                            {manuscript.isLocked && (
                              <div className="text-orange-500">
                                <Clock className="h-3 w-3" />
                              </div>
                            )}
                          </div>
                          
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>{formatWordCount(manuscript.wordCount)} words</span>
                            {getStatusBadge(manuscript.status)}
                          </div>
                          
                          <div className="text-xs text-muted-foreground">
                            by {manuscript.authorName}
                          </div>
                          
                          <div className="flex items-center gap-1">
                            {manuscript.collaborators.slice(0, 3).map((collaborator) => (
                              <div key={collaborator.id} className="flex items-center">
                                <div className={`w-2 h-2 rounded-full ${collaborator.isOnline ? 'bg-green-500' : 'bg-gray-300'}`} />
                              </div>
                            ))}
                            {manuscript.collaborators.length > 3 && (
                              <span className="text-xs text-muted-foreground">
                                +{manuscript.collaborators.length - 3}
                              </span>
                            )}
                          </div>
                          
                          <div className="text-xs text-muted-foreground">
                            {new Date(manuscript.lastModified).toLocaleDateString()}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )) || (
                    manuscriptsLoading && (
                      <div className="text-center py-8">
                        <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Loading manuscripts...</p>
                      </div>
                    )
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-3">
          {selectedManuscript ? (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <div className="flex items-center justify-between">
                <TabsList>
                  <TabsTrigger value="editor" className="flex items-center gap-2">
                    <Edit className="h-4 w-4" />
                    Editor
                  </TabsTrigger>
                  <TabsTrigger value="chapters" className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Chapters
                  </TabsTrigger>
                  <TabsTrigger value="versions" className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4" />
                    Versions
                  </TabsTrigger>
                  <TabsTrigger value="collaborators" className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Team
                  </TabsTrigger>
                  <TabsTrigger value="analytics" className="flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Analytics
                  </TabsTrigger>
                </TabsList>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowComments(!showComments)}>
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Comments
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                  <Button size="sm" onClick={handleSaveManuscript} disabled={saveManuscriptMutation.isPending}>
                    <Save className="h-4 w-4 mr-2" />
                    {saveManuscriptMutation.isPending ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              </div>

              {/* Editor Tab */}
              <TabsContent value="editor" className="space-y-6">
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                  <div className="xl:col-span-3">
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle>{selectedManuscript.title}</CardTitle>
                            <CardDescription>
                              {formatWordCount(selectedManuscript.wordCount)} words • 
                              Version {selectedManuscript.version} • 
                              Last modified {new Date(selectedManuscript.lastModified).toLocaleDateString()}
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2">
                            {selectedManuscript.isLocked && (
                              <Badge variant="outline" className="text-orange-600 border-orange-200">
                                <Clock className="h-3 w-3 mr-1" />
                                Locked by {selectedManuscript.lockedBy}
                              </Badge>
                            )}
                            <div className="flex items-center gap-1">
                              <div className={`w-2 h-2 rounded-full ${autoSaveEnabled ? 'bg-green-500' : 'bg-gray-300'}`} />
                              <span className="text-xs text-muted-foreground">
                                {autoSaveEnabled ? 'Auto-save on' : 'Auto-save off'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <Textarea
                          ref={editorRef}
                          value={editorContent}
                          onChange={(e) => setEditorContent(e.target.value)}
                          placeholder="Start writing your manuscript..."
                          className="min-h-[600px] resize-none font-mono text-sm leading-relaxed"
                          disabled={selectedManuscript.isLocked && selectedManuscript.lockedBy !== user?.id}
                        />
                        
                        <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-4">
                            <span>Words: {editorContent.split(/\s+/).filter(Boolean).length}</span>
                            <span>Characters: {editorContent.length}</span>
                            <span>Lines: {editorContent.split('\n').length}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {saveManuscriptMutation.isPending && (
                              <div className="flex items-center gap-1">
                                <RefreshCw className="h-3 w-3 animate-spin" />
                                <span>Saving...</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Document Stats Sidebar */}
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Document Stats</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {documentStats ? (
                          <>
                            <div className="grid grid-cols-2 gap-3 text-sm">
                              <div>
                                <p className="text-muted-foreground">Words</p>
                                <p className="font-medium">{documentStats.totalWords.toLocaleString()}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Pages</p>
                                <p className="font-medium">{documentStats.totalPages}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Reading Time</p>
                                <p className="font-medium">{documentStats.readingTime}m</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Sentences</p>
                                <p className="font-medium">{documentStats.sentences}</p>
                              </div>
                            </div>
                            
                            <Separator />
                            
                            <div className="space-y-2 text-sm">
                              <div>
                                <p className="text-muted-foreground">Readability Score</p>
                                <p className="font-medium">{documentStats.fleschScore}/100</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Grade Level</p>
                                <p className="font-medium">{documentStats.gradeLevel}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Avg Words/Sentence</p>
                                <p className="font-medium">{documentStats.averageWordsPerSentence}</p>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="text-center py-4">
                            <RefreshCw className="h-4 w-4 animate-spin mx-auto mb-2" />
                            <p className="text-xs text-muted-foreground">Calculating stats...</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Quick Actions</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          <Download className="h-4 w-4 mr-2" />
                          Export PDF
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          <Download className="h-4 w-4 mr-2" />
                          Export DOCX
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          <History className="h-4 w-4 mr-2" />
                          View History
                        </Button>
                        <Button variant="outline" size="sm" className="w-full justify-start">
                          <Archive className="h-4 w-4 mr-2" />
                          Archive
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              {/* Chapters Tab */}
              <TabsContent value="chapters" className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Chapters ({selectedManuscript.chapters?.length || 0})</CardTitle>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Chapter
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {selectedManuscript.chapters?.map((chapter, index) => (
                        <Card key={chapter.id} className="border-l-4 border-l-blue-500">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium">{chapter.title}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {formatWordCount(chapter.wordCount)} words • 
                                  Last modified {new Date(chapter.lastModified).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                {chapter.status === 'complete' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                                {chapter.status === 'needs_review' && <AlertCircle className="h-4 w-4 text-yellow-500" />}
                                {chapter.status === 'draft' && <XCircle className="h-4 w-4 text-gray-500" />}
                                <Button variant="outline" size="sm">
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )) || (
                        <div className="text-center py-8">
                          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">No Chapters Yet</h3>
                          <p className="text-muted-foreground mb-4">
                            Start organizing your manuscript by adding chapters
                          </p>
                          <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add First Chapter
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Versions Tab */}
              <TabsContent value="versions" className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Version History</CardTitle>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm">
                            <GitBranch className="h-4 w-4 mr-2" />
                            Create Version
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Create New Version</DialogTitle>
                            <DialogDescription>
                              Create a new version snapshot of your manuscript
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="version-type">Version Type</Label>
                              <Select>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select version type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="major">Major (1.0.0)</SelectItem>
                                  <SelectItem value="minor">Minor (0.1.0)</SelectItem>
                                  <SelectItem value="patch">Patch (0.0.1)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="changes">Changes Description</Label>
                              <Textarea
                                id="changes"
                                placeholder="Describe what changed in this version..."
                                rows={3}
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button type="submit">Create Version</Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {selectedManuscript.versionHistory?.map((version) => (
                        <Card key={version.id}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge variant="outline">v{version.version}</Badge>
                                  <Badge variant={version.type === 'major' ? 'default' : 'secondary'}>
                                    {version.type}
                                  </Badge>
                                  {version.isSnapshot && (
                                    <Badge variant="outline" className="text-blue-600">
                                      <Star className="h-3 w-3 mr-1" />
                                      Snapshot
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm font-medium">{version.changes}</p>
                                <p className="text-xs text-muted-foreground">
                                  by {version.authorName} • {new Date(version.timestamp).toLocaleString()} •
                                  {version.wordCountDiff > 0 ? '+' : ''}{version.wordCountDiff} words
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm">
                                  <Eye className="h-4 w-4 mr-2" />
                                  View
                                </Button>
                                <Button variant="outline" size="sm">
                                  <RefreshCw className="h-4 w-4 mr-2" />
                                  Restore
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )) || (
                        <div className="text-center py-8">
                          <GitBranch className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">No Versions Yet</h3>
                          <p className="text-muted-foreground mb-4">
                            Create version snapshots to track changes over time
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Collaborators Tab */}
              <TabsContent value="collaborators" className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Team Members ({selectedManuscript.collaborators?.length || 0})</CardTitle>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="sm">
                            <Plus className="h-4 w-4 mr-2" />
                            Add Collaborator
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Add Collaborator</DialogTitle>
                            <DialogDescription>
                              Invite someone to collaborate on this manuscript
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label htmlFor="email">Email Address</Label>
                              <Input
                                id="email"
                                type="email"
                                placeholder="colleague@example.com"
                              />
                            </div>
                            <div>
                              <Label htmlFor="role">Role</Label>
                              <Select>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select role" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="editor">Editor - Can edit content</SelectItem>
                                  <SelectItem value="reviewer">Reviewer - Can comment and suggest</SelectItem>
                                  <SelectItem value="viewer">Viewer - Can only view</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button type="submit">Send Invitation</Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {selectedManuscript.collaborators?.map((collaborator) => (
                        <Card key={collaborator.id}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="relative">
                                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium">
                                    {collaborator.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                                    collaborator.isOnline ? 'bg-green-500' : 'bg-gray-400'
                                  }`} />
                                </div>
                                <div>
                                  <p className="font-medium">{collaborator.name}</p>
                                  <p className="text-sm text-muted-foreground">{collaborator.email}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {collaborator.isOnline ? 'Online now' : `Last seen ${new Date(collaborator.lastSeen).toLocaleDateString()}`}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {getCollaboratorRoleBadge(collaborator.role)}
                                <Button variant="outline" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )) || (
                        <div className="text-center py-8">
                          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                          <h3 className="text-lg font-semibold mb-2">No Collaborators Yet</h3>
                          <p className="text-muted-foreground mb-4">
                            Invite team members to collaborate on this manuscript
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Analytics Tab */}
              <TabsContent value="analytics" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Total Words</p>
                          <p className="text-2xl font-bold">{formatWordCount(selectedManuscript.wordCount)}</p>
                        </div>
                        <FileText className="h-8 w-8 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Collaborators</p>
                          <p className="text-2xl font-bold">{selectedManuscript.collaborators?.length || 0}</p>
                        </div>
                        <Users className="h-8 w-8 text-green-500" />
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Comments</p>
                          <p className="text-2xl font-bold">{selectedManuscript.comments?.length || 0}</p>
                        </div>
                        <MessageSquare className="h-8 w-8 text-purple-500" />
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Versions</p>
                          <p className="text-2xl font-bold">{selectedManuscript.versionHistory?.length || 0}</p>
                        </div>
                        <GitBranch className="h-8 w-8 text-orange-500" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Manuscript Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Overall Progress</span>
                          <span>75%</span>
                        </div>
                        <Progress value={75} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Editing Complete</span>
                          <span>60%</span>
                        </div>
                        <Progress value={60} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Review Complete</span>
                          <span>40%</span>
                        </div>
                        <Progress value={40} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          ) : (
            <Card className="h-[600px] flex items-center justify-center">
              <CardContent className="text-center">
                <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Select a Manuscript</h3>
                <p className="text-muted-foreground mb-6">
                  Choose a manuscript from the sidebar to start editing
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Manuscript
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}