import { useState, useEffect } from 'react';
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
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  BookOpen, 
  Wand2, 
  Download, 
  Save, 
  Eye,
  Settings,
  Sparkles,
  Clock,
  Users,
  Target,
  FileText,
  Edit,
  Copy,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  BookTemplate,
  Palette,
  Zap
} from 'lucide-react';

interface BookGenerationRequest {
  title?: string;
  prompt: string;
  genre: string;
  subgenre?: string;
  targetAudience: 'children' | 'young_adult' | 'adult' | 'general';
  writingStyle: 'formal' | 'casual' | 'literary' | 'commercial' | 'experimental' | 'comedic';
  perspective: 'first_person' | 'third_person_limited' | 'third_person_omniscient';
  tense: 'present' | 'past';
  tone: 'serious' | 'humorous' | 'dramatic' | 'light' | 'dark' | 'inspirational';
  chapterCount: number;
  wordsPerChapter: number;
  includeOutline: boolean;
  characterDevelopment: 'minimal' | 'moderate' | 'extensive';
  plotComplexity: 'simple' | 'moderate' | 'complex';
  thematicElements?: string[];
  settingDetails?: string;
  characterNotes?: string;
}

interface GeneratedBook {
  id: string;
  title: string;
  status: 'generating' | 'completed' | 'failed' | 'paused';
  progress: number;
  estimatedTimeRemaining: number;
  currentChapter: number;
  totalChapters: number;
  wordCount: number;
  targetWordCount: number;
  outline?: BookOutline;
  chapters: GeneratedChapter[];
  metadata: BookMetadata;
  generationStats: GenerationStats;
  createdAt: string;
  updatedAt: string;
}

interface BookOutline {
  summary: string;
  chapters: Array<{
    number: number;
    title: string;
    summary: string;
    keyEvents: string[];
    wordCount: number;
  }>;
  characters: Array<{
    name: string;
    role: string;
    description: string;
    arc: string;
  }>;
  themes: string[];
  plotPoints: Array<{
    type: 'inciting_incident' | 'plot_point_1' | 'midpoint' | 'plot_point_2' | 'climax' | 'resolution';
    chapter: number;
    description: string;
  }>;
}

interface GeneratedChapter {
  number: number;
  title: string;
  content: string;
  wordCount: number;
  status: 'pending' | 'generating' | 'completed' | 'editing';
  generatedAt: string;
  editCount: number;
}

interface BookMetadata {
  genre: string;
  targetAudience: string;
  writingStyle: string;
  estimatedReadingTime: number;
  complexity: string;
  aiModel: string;
  generationVersion: string;
}

interface GenerationStats {
  timeElapsed: number;
  tokensUsed: number;
  cost: number;
  averageChapterTime: number;
  qualityScore: number;
}

interface BookTemplate {
  id: string;
  name: string;
  description: string;
  genre: string;
  structure: {
    chapterCount: number;
    wordsPerChapter: number;
    plotStructure: string;
  };
  characterTypes: string[];
  commonThemes: string[];
  writingTips: string[];
  isPopular: boolean;
}

export default function BookGenerationPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('create');
  const [generationRequest, setGenerationRequest] = useState<BookGenerationRequest>({
    prompt: '',
    genre: 'fantasy',
    targetAudience: 'adult',
    writingStyle: 'commercial',
    perspective: 'third_person_limited',
    tense: 'past',
    tone: 'dramatic',
    chapterCount: 20,
    wordsPerChapter: 2500,
    includeOutline: true,
    characterDevelopment: 'moderate',
    plotComplexity: 'moderate'
  });
  const [selectedTemplate, setSelectedTemplate] = useState<BookTemplate | null>(null);
  const [customSettings, setCustomSettings] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  // Fetch book templates
  const { data: templates } = useQuery<BookTemplate[]>({
    queryKey: ['/api/book-generation/templates'],
  });

  // Fetch user's generated books
  const { data: generatedBooks, isLoading: booksLoading } = useQuery<GeneratedBook[]>({
    queryKey: ['/api/book-generation/my-books'],
  });

  // Fetch active generation status
  const { data: activeGeneration } = useQuery<GeneratedBook>({
    queryKey: ['/api/book-generation/active'],
    refetchInterval: 2000, // Poll every 2 seconds during generation
    enabled: !!generatedBooks?.some(book => book.status === 'generating'),
  });

  // Generate book mutation
  const generateBookMutation = useMutation({
    mutationFn: async (request: BookGenerationRequest) => {
      return apiRequest('POST', '/api/book-generation/generate', request);
    },
    onSuccess: (data) => {
      toast({
        title: "Book Generation Started",
        description: "Your book is being generated. This may take several minutes.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/book-generation/my-books'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Preview book mutation
  const previewBookMutation = useMutation({
    mutationFn: async (request: BookGenerationRequest) => {
      return apiRequest('POST', '/api/book-generation/preview', request);
    },
    onSuccess: (data) => {
      setPreviewMode(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Preview Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Pause generation mutation
  const pauseGenerationMutation = useMutation({
    mutationFn: async (bookId: string) => {
      return apiRequest('POST', `/api/book-generation/${bookId}/pause`);
    },
    onSuccess: () => {
      toast({
        title: "Generation Paused",
        description: "Book generation has been paused",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/book-generation/my-books'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Pause Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Resume generation mutation
  const resumeGenerationMutation = useMutation({
    mutationFn: async (bookId: string) => {
      return apiRequest('POST', `/api/book-generation/${bookId}/resume`);
    },
    onSuccess: () => {
      toast({
        title: "Generation Resumed",
        description: "Book generation has been resumed",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/book-generation/my-books'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Resume Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Delete book mutation
  const deleteBookMutation = useMutation({
    mutationFn: async (bookId: string) => {
      return apiRequest('DELETE', `/api/book-generation/${bookId}`);
    },
    onSuccess: () => {
      toast({
        title: "Book Deleted",
        description: "The generated book has been deleted",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/book-generation/my-books'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleGenerateBook = () => {
    if (!generationRequest.prompt.trim()) {
      toast({
        title: "Missing Prompt",
        description: "Please provide a prompt for your book",
        variant: "destructive",
      });
      return;
    }

    generateBookMutation.mutate(generationRequest);
  };

  const handlePreviewBook = () => {
    if (!generationRequest.prompt.trim()) {
      toast({
        title: "Missing Prompt",
        description: "Please provide a prompt for your book",
        variant: "destructive",
      });
      return;
    }

    previewBookMutation.mutate(generationRequest);
  };

  const handleTemplateSelect = (template: BookTemplate) => {
    setSelectedTemplate(template);
    setGenerationRequest({
      ...generationRequest,
      genre: template.genre,
      chapterCount: template.structure.chapterCount,
      wordsPerChapter: template.structure.wordsPerChapter,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'generating':
        return <Badge className="bg-blue-100 text-blue-800 animate-pulse">⚡ Generating</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">✓ Completed</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">❌ Failed</Badge>;
      case 'paused':
        return <Badge className="bg-yellow-100 text-yellow-800">⏸️ Paused</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatTimeRemaining = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const calculateEstimatedCost = () => {
    const baseTokensPerWord = 1.3;
    const totalWords = generationRequest.chapterCount * generationRequest.wordsPerChapter;
    const estimatedTokens = totalWords * baseTokensPerWord;
    const costPerToken = 0.00002; // Approximate GPT-4 pricing
    return (estimatedTokens * costPerToken).toFixed(2);
  };

  return (
    <div className="container mx-auto py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Book Generation</h1>
          <p className="text-muted-foreground">
            Create complete books with AI-powered writing assistance
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePreviewBook} disabled={previewBookMutation.isPending}>
            <Eye className="h-4 w-4 mr-2" />
            {previewBookMutation.isPending ? 'Previewing...' : 'Preview'}
          </Button>
          <Button onClick={handleGenerateBook} disabled={generateBookMutation.isPending}>
            <Wand2 className="h-4 w-4 mr-2" />
            {generateBookMutation.isPending ? 'Creating...' : 'Create New Book'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="create" className="flex items-center gap-2">
            <Wand2 className="h-4 w-4" />
            Create
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <BookTemplate className="h-4 w-4" />
            Templates
          </TabsTrigger>
          <TabsTrigger value="my-books" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            My Books
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Advanced
          </TabsTrigger>
        </TabsList>

        {/* Create Tab */}
        <TabsContent value="create" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Book Details</CardTitle>
                  <CardDescription>
                    Provide the basic information for your book
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="title">Book Title (Optional)</Label>
                    <Input
                      id="title"
                      placeholder="Leave blank for AI to generate a title"
                      value={generationRequest.title || ''}
                      onChange={(e) => setGenerationRequest({ ...generationRequest, title: e.target.value })}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="prompt">Book Prompt *</Label>
                    <Textarea
                      id="prompt"
                      placeholder="Describe your book idea, plot, characters, or theme. Be as detailed as possible for better results..."
                      value={generationRequest.prompt}
                      onChange={(e) => setGenerationRequest({ ...generationRequest, prompt: e.target.value })}
                      rows={6}
                      className="resize-none"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {generationRequest.prompt.length} characters
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="genre">Genre</Label>
                      <Select value={generationRequest.genre} onValueChange={(value) => setGenerationRequest({ ...generationRequest, genre: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fantasy">Fantasy</SelectItem>
                          <SelectItem value="science_fiction">Science Fiction</SelectItem>
                          <SelectItem value="mystery">Mystery</SelectItem>
                          <SelectItem value="romance">Romance</SelectItem>
                          <SelectItem value="thriller">Thriller</SelectItem>
                          <SelectItem value="literary_fiction">Literary Fiction</SelectItem>
                          <SelectItem value="historical_fiction">Historical Fiction</SelectItem>
                          <SelectItem value="contemporary">Contemporary</SelectItem>
                          <SelectItem value="young_adult">Young Adult</SelectItem>
                          <SelectItem value="childrens">Children's</SelectItem>
                          <SelectItem value="horror">Horror</SelectItem>
                          <SelectItem value="adventure">Adventure</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="audience">Target Audience</Label>
                      <Select value={generationRequest.targetAudience} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, targetAudience: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="children">Children (5-12)</SelectItem>
                          <SelectItem value="young_adult">Young Adult (13-17)</SelectItem>
                          <SelectItem value="adult">Adult (18+)</SelectItem>
                          <SelectItem value="general">General Audience</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="style">Writing Style</Label>
                      <Select value={generationRequest.writingStyle} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, writingStyle: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="commercial">Commercial</SelectItem>
                          <SelectItem value="literary">Literary</SelectItem>
                          <SelectItem value="casual">Casual</SelectItem>
                          <SelectItem value="formal">Formal</SelectItem>
                          <SelectItem value="experimental">Experimental</SelectItem>
                          <SelectItem value="comedic">Comedic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="tone">Tone</Label>
                      <Select value={generationRequest.tone} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, tone: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dramatic">Dramatic</SelectItem>
                          <SelectItem value="humorous">Humorous</SelectItem>
                          <SelectItem value="serious">Serious</SelectItem>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="inspirational">Inspirational</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="perspective">Perspective</Label>
                      <Select value={generationRequest.perspective} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, perspective: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="first_person">First Person</SelectItem>
                          <SelectItem value="third_person_limited">Third Person Limited</SelectItem>
                          <SelectItem value="third_person_omniscient">Third Person Omniscient</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="tense">Tense</Label>
                      <Select value={generationRequest.tense} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, tense: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="past">Past Tense</SelectItem>
                          <SelectItem value="present">Present Tense</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Book Structure</CardTitle>
                  <CardDescription>
                    Configure the length and structure of your book
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label htmlFor="chapters">Number of Chapters: {generationRequest.chapterCount}</Label>
                    <Slider
                      value={[generationRequest.chapterCount]}
                      onValueChange={(value) => setGenerationRequest({ ...generationRequest, chapterCount: value[0] })}
                      max={50}
                      min={5}
                      step={1}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>5 chapters</span>
                      <span>50 chapters</span>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="words">Words per Chapter: {generationRequest.wordsPerChapter.toLocaleString()}</Label>
                    <Slider
                      value={[generationRequest.wordsPerChapter]}
                      onValueChange={(value) => setGenerationRequest({ ...generationRequest, wordsPerChapter: value[0] })}
                      max={5000}
                      min={500}
                      step={100}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>500 words</span>
                      <span>5,000 words</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="character-dev">Character Development</Label>
                      <Select value={generationRequest.characterDevelopment} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, characterDevelopment: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal</SelectItem>
                          <SelectItem value="moderate">Moderate</SelectItem>
                          <SelectItem value="extensive">Extensive</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="plot-complexity">Plot Complexity</Label>
                      <Select value={generationRequest.plotComplexity} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, plotComplexity: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="simple">Simple</SelectItem>
                          <SelectItem value="moderate">Moderate</SelectItem>
                          <SelectItem value="complex">Complex</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="include-outline"
                      checked={generationRequest.includeOutline}
                      onChange={(e) => setGenerationRequest({ ...generationRequest, includeOutline: e.target.checked })}
                      className="rounded"
                    />
                    <Label htmlFor="include-outline">Include detailed outline</Label>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Generation Preview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span>Total Words:</span>
                    <span className="font-medium">
                      {(generationRequest.chapterCount * generationRequest.wordsPerChapter).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Estimated Pages:</span>
                    <span className="font-medium">
                      {Math.ceil((generationRequest.chapterCount * generationRequest.wordsPerChapter) / 250)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Reading Time:</span>
                    <span className="font-medium">
                      {Math.ceil((generationRequest.chapterCount * generationRequest.wordsPerChapter) / 200)} minutes
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Est. Generation Time:</span>
                    <span className="font-medium">
                      {Math.ceil(generationRequest.chapterCount * 3)} minutes
                    </span>
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Estimated Cost:</span>
                    <span className="font-medium">
                      ${calculateEstimatedCost()}
                    </span>
                  </div>

                  <Separator />
                  
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium">Book Details</h4>
                    <div className="text-xs space-y-1">
                      <div>Genre: <span className="font-medium">{generationRequest.genre.replace('_', ' ')}</span></div>
                      <div>Audience: <span className="font-medium">{generationRequest.targetAudience.replace('_', ' ')}</span></div>
                      <div>Style: <span className="font-medium">{generationRequest.writingStyle}</span></div>
                      <div>Perspective: <span className="font-medium">{generationRequest.perspective.replace('_', ' ')}</span></div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {selectedTemplate && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Selected Template</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <h4 className="font-medium">{selectedTemplate.name}</h4>
                      <p className="text-sm text-muted-foreground">{selectedTemplate.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedTemplate.commonThemes.map((theme, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {theme}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates?.map((template) => (
              <Card 
                key={template.id} 
                className={`cursor-pointer transition-colors ${
                  selectedTemplate?.id === template.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => handleTemplateSelect(template)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    {template.isPopular && (
                      <Badge className="bg-yellow-100 text-yellow-800">🔥 Popular</Badge>
                    )}
                  </div>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Chapters</p>
                      <p className="font-medium">{template.structure.chapterCount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Words/Chapter</p>
                      <p className="font-medium">{template.structure.wordsPerChapter.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Common Themes</p>
                    <div className="flex flex-wrap gap-1">
                      {template.commonThemes.slice(0, 3).map((theme, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {theme}
                        </Badge>
                      ))}
                      {template.commonThemes.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{template.commonThemes.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  <Button 
                    size="sm" 
                    className="w-full"
                    onClick={() => handleTemplateSelect(template)}
                  >
                    Use Template
                  </Button>
                </CardContent>
              </Card>
            )) || (
              <div className="col-span-full">
                <Card className="text-center py-12">
                  <CardContent>
                    <BookTemplate className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Templates Available</h3>
                    <p className="text-muted-foreground">
                      Book templates are being loaded
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>

        {/* My Books Tab */}
        <TabsContent value="my-books" className="space-y-6">
          {activeGeneration && (
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{activeGeneration.title}</CardTitle>
                    <CardDescription>Currently generating...</CardDescription>
                  </div>
                  {getStatusBadge(activeGeneration.status)}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progress</span>
                    <span>{activeGeneration.progress}%</span>
                  </div>
                  <Progress value={activeGeneration.progress} className="mb-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Chapter {activeGeneration.currentChapter} of {activeGeneration.totalChapters}</span>
                    <span>{formatTimeRemaining(activeGeneration.estimatedTimeRemaining)} remaining</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  {activeGeneration.status === 'generating' ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => pauseGenerationMutation.mutate(activeGeneration.id)}
                      disabled={pauseGenerationMutation.isPending}
                    >
                      <Pause className="h-4 w-4 mr-2" />
                      Pause
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => resumeGenerationMutation.mutate(activeGeneration.id)}
                      disabled={resumeGenerationMutation.isPending}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Resume
                    </Button>
                  )}
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => deleteBookMutation.mutate(activeGeneration.id)}
                    disabled={deleteBookMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {generatedBooks?.filter(book => book.status !== 'generating').map((book) => (
              <Card key={book.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{book.title}</CardTitle>
                    {getStatusBadge(book.status)}
                  </div>
                  <CardDescription>
                    {book.chapters.length} chapters • {book.wordCount.toLocaleString()} words
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Genre</p>
                      <p className="font-medium">{book.metadata.genre}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Reading Time</p>
                      <p className="font-medium">{book.metadata.estimatedReadingTime}m</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                      <Eye className="h-4 w-4 mr-2" />
                      Read
                    </Button>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                    <Button size="sm" variant="outline">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  </div>
                  
                  <div className="text-xs text-muted-foreground">
                    Generated {new Date(book.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            )) || (
              !booksLoading && (
                <div className="col-span-full">
                  <Card className="text-center py-12">
                    <CardContent>
                      <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Books Generated</h3>
                      <p className="text-muted-foreground mb-6">
                        Start creating your first AI-generated book
                      </p>
                      <Button onClick={() => setActiveTab('create')}>
                        <Wand2 className="h-4 w-4 mr-2" />
                        Create Your First Book
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )
            )}
          </div>
        </TabsContent>

        {/* Advanced Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Options</CardTitle>
              <CardDescription>
                Fine-tune the generation process with advanced settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="setting-details">Setting Details</Label>
                <Textarea
                  id="setting-details"
                  placeholder="Describe the world, time period, locations, and atmosphere for your book..."
                  value={generationRequest.settingDetails || ''}
                  onChange={(e) => setGenerationRequest({ ...generationRequest, settingDetails: e.target.value })}
                  rows={4}
                />
              </div>
              
              <div>
                <Label htmlFor="character-notes">Character Notes</Label>
                <Textarea
                  id="character-notes"
                  placeholder="Provide details about main characters, their backgrounds, motivations, and relationships..."
                  value={generationRequest.characterNotes || ''}
                  onChange={(e) => setGenerationRequest({ ...generationRequest, characterNotes: e.target.value })}
                  rows={4}
                />
              </div>
              
              <div>
                <Label htmlFor="thematic-elements">Thematic Elements</Label>
                <Input
                  id="thematic-elements"
                  placeholder="Enter themes separated by commas (e.g., redemption, friendship, coming of age)"
                  value={generationRequest.thematicElements?.join(', ') || ''}
                  onChange={(e) => setGenerationRequest({ 
                    ...generationRequest, 
                    thematicElements: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                  })}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}