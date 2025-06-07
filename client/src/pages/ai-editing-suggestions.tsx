import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  Wand2, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Edit3, 
  BookOpen, 
  Target,
  Lightbulb,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Copy,
  Download,
  Filter,
  Zap,
  Brain,
  Sparkles
} from 'lucide-react';

interface AISuggestion {
  id: string;
  type: 'grammar' | 'style' | 'tone' | 'structure' | 'plot_analysis' | 'character_development' | 'pacing' | 'dialogue' | 'scene_setting';
  originalText: string;
  suggestedText: string;
  explanation: string;
  confidence: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'accepted' | 'rejected' | 'ignored';
  bookId: number;
  chapterId?: number;
  position: {
    start: number;
    end: number;
  };
  createdAt: string;
  appliedAt?: string;
}

interface WritingAnalysis {
  overallScore: number;
  readabilityScore: number;
  toneConsistency: number;
  paceRating: number;
  characterDevelopment: number;
  plotCoherence: number;
  suggestions: {
    strengths: string[];
    improvements: string[];
    recommendations: string[];
  };
  wordCount: number;
  estimatedReadingTime: number;
}

interface ContentGenerationRequest {
  type: 'expand_scene' | 'develop_characters' | 'add_dialogue' | 'enhance_description' | 'continue_story';
  context: string;
  instructions: string;
  targetLength: number;
  tone: 'maintain' | 'formal' | 'casual' | 'dramatic' | 'humorous';
  perspective: 'maintain' | 'first_person' | 'third_person';
}

export default function AIEditingSuggestionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('suggestions');
  const [selectedText, setSelectedText] = useState('');
  const [analysisText, setAnalysisText] = useState('');
  const [generationRequest, setGenerationRequest] = useState<ContentGenerationRequest>({
    type: 'expand_scene',
    context: '',
    instructions: '',
    targetLength: 500,
    tone: 'maintain',
    perspective: 'maintain'
  });
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('pending');

  // Fetch AI suggestions
  const { data: suggestions, isLoading: suggestionsLoading } = useQuery<AISuggestion[]>({
    queryKey: ['/api/ai-suggestions'],
  });

  // Fetch writing analysis
  const { data: analysis } = useQuery<WritingAnalysis>({
    queryKey: ['/api/ai-suggestions/analysis'],
    enabled: !!analysisText,
  });

  // Accept suggestion mutation
  const acceptSuggestionMutation = useMutation({
    mutationFn: async (suggestionId: string) => {
      return apiRequest('POST', `/api/ai-suggestions/${suggestionId}/accept`);
    },
    onSuccess: () => {
      toast({
        title: "Suggestion Applied",
        description: "The AI suggestion has been applied to your text",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ai-suggestions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Application Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Reject suggestion mutation
  const rejectSuggestionMutation = useMutation({
    mutationFn: async (suggestionId: string) => {
      return apiRequest('POST', `/api/ai-suggestions/${suggestionId}/reject`);
    },
    onSuccess: () => {
      toast({
        title: "Suggestion Rejected",
        description: "The AI suggestion has been marked as rejected",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ai-suggestions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Rejection Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Generate suggestions mutation
  const generateSuggestionsMutation = useMutation({
    mutationFn: async (text: string) => {
      return apiRequest('POST', '/api/ai-suggestions/generate', { text, type: 'comprehensive' });
    },
    onSuccess: () => {
      toast({
        title: "Suggestions Generated",
        description: "New AI editing suggestions have been created",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ai-suggestions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Content generation mutation
  const generateContentMutation = useMutation({
    mutationFn: async (request: ContentGenerationRequest) => {
      return apiRequest('POST', '/api/ai-suggestions/generate-content', request);
    },
    onSuccess: (data) => {
      toast({
        title: "Content Generated",
        description: "AI has generated new content based on your request",
      });
      // Handle generated content display
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Analyze text mutation
  const analyzeTextMutation = useMutation({
    mutationFn: async (text: string) => {
      return apiRequest('POST', '/api/ai-suggestions/analyze', { text });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai-suggestions/analysis'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const filteredSuggestions = suggestions?.filter(suggestion => {
    if (filterType !== 'all' && suggestion.type !== filterType) return false;
    if (filterStatus !== 'all' && suggestion.status !== filterStatus) return false;
    return true;
  });

  const handleAcceptSuggestion = (suggestionId: string) => {
    acceptSuggestionMutation.mutate(suggestionId);
  };

  const handleRejectSuggestion = (suggestionId: string) => {
    rejectSuggestionMutation.mutate(suggestionId);
  };

  const handleGenerateSuggestions = () => {
    if (!selectedText.trim()) {
      toast({
        title: "No Text Selected",
        description: "Please enter some text to analyze",
        variant: "destructive",
      });
      return;
    }
    generateSuggestionsMutation.mutate(selectedText);
  };

  const handleAnalyzeText = () => {
    if (!analysisText.trim()) {
      toast({
        title: "No Text to Analyze",
        description: "Please enter some text for analysis",
        variant: "destructive",
      });
      return;
    }
    analyzeTextMutation.mutate(analysisText);
  };

  const handleGenerateContent = () => {
    if (!generationRequest.context.trim()) {
      toast({
        title: "Missing Context",
        description: "Please provide context for content generation",
        variant: "destructive",
      });
      return;
    }
    generateContentMutation.mutate(generationRequest);
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'critical':
        return <Badge className="bg-red-100 text-red-800">Critical</Badge>;
      case 'high':
        return <Badge className="bg-orange-100 text-orange-800">High</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>;
      case 'low':
        return <Badge className="bg-green-100 text-green-800">Low</Badge>;
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'grammar':
        return <Edit3 className="h-4 w-4" />;
      case 'style':
        return <Wand2 className="h-4 w-4" />;
      case 'tone':
        return <Target className="h-4 w-4" />;
      case 'structure':
        return <BookOpen className="h-4 w-4" />;
      case 'plot_analysis':
        return <Brain className="h-4 w-4" />;
      case 'character_development':
        return <Sparkles className="h-4 w-4" />;
      default:
        return <Lightbulb className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-green-100 text-green-800">Applied</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'pending':
        return <Badge className="bg-blue-100 text-blue-800">Pending</Badge>;
      case 'ignored':
        return <Badge className="bg-gray-100 text-gray-800">Ignored</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Writing Assistant</h1>
          <p className="text-muted-foreground">
            Advanced AI-powered editing suggestions and content generation
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button onClick={handleGenerateSuggestions} disabled={generateSuggestionsMutation.isPending}>
            <Wand2 className="h-4 w-4 mr-2" />
            {generateSuggestionsMutation.isPending ? 'Analyzing...' : 'Generate Suggestions'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="suggestions" className="flex items-center gap-2">
            <Edit3 className="h-4 w-4" />
            Suggestions
          </TabsTrigger>
          <TabsTrigger value="analysis" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Analysis
          </TabsTrigger>
          <TabsTrigger value="generation" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Content Generation
          </TabsTrigger>
          <TabsTrigger value="tools" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Writing Tools
          </TabsTrigger>
        </TabsList>

        {/* Suggestions Tab */}
        <TabsContent value="suggestions" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-2">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="grammar">Grammar</SelectItem>
                  <SelectItem value="style">Style</SelectItem>
                  <SelectItem value="tone">Tone</SelectItem>
                  <SelectItem value="structure">Structure</SelectItem>
                  <SelectItem value="plot_analysis">Plot Analysis</SelectItem>
                  <SelectItem value="character_development">Character Development</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="accepted">Applied</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm text-muted-foreground">
              {filteredSuggestions?.length || 0} suggestions found
            </div>
          </div>

          <div className="space-y-4">
            {filteredSuggestions?.map((suggestion) => (
              <Card key={suggestion.id} className="relative">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(suggestion.type)}
                      <CardTitle className="text-lg capitalize">
                        {suggestion.type.replace('_', ' ')}
                      </CardTitle>
                      {getPriorityBadge(suggestion.priority)}
                      {getStatusBadge(suggestion.status)}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Target className="h-3 w-3" />
                      <span>{Math.round(suggestion.confidence * 100)}% confidence</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-2">Original Text</h4>
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm">{suggestion.originalText}</p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-2">Suggested Improvement</h4>
                      <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm">{suggestion.suggestedText}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-2">Explanation</h4>
                    <p className="text-sm">{suggestion.explanation}</p>
                  </div>
                  
                  {suggestion.status === 'pending' && (
                    <div className="flex gap-2 pt-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleAcceptSuggestion(suggestion.id)}
                        disabled={acceptSuggestionMutation.isPending}
                      >
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Apply
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleRejectSuggestion(suggestion.id)}
                        disabled={rejectSuggestionMutation.isPending}
                      >
                        <XCircle className="h-3 w-3 mr-1" />
                        Reject
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </Button>
                    </div>
                  )}
                  
                  {suggestion.status === 'accepted' && suggestion.appliedAt && (
                    <div className="text-xs text-green-600">
                      Applied on {new Date(suggestion.appliedAt).toLocaleDateString()}
                    </div>
                  )}
                </CardContent>
              </Card>
            )) || (
              <Card className="text-center py-12">
                <CardContent>
                  <Wand2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No AI Suggestions</h3>
                  <p className="text-muted-foreground mb-6">
                    Start by entering some text to get AI-powered editing suggestions
                  </p>
                  <div className="max-w-md mx-auto">
                    <Textarea
                      placeholder="Paste your text here for AI analysis..."
                      value={selectedText}
                      onChange={(e) => setSelectedText(e.target.value)}
                      className="mb-4"
                      rows={4}
                    />
                    <Button onClick={handleGenerateSuggestions} disabled={!selectedText.trim()}>
                      <Wand2 className="h-4 w-4 mr-2" />
                      Generate Suggestions
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Analysis Tab */}
        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Writing Analysis</CardTitle>
              <CardDescription>
                Get comprehensive feedback on your writing quality and style
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Textarea
                  placeholder="Paste your text here for detailed analysis..."
                  value={analysisText}
                  onChange={(e) => setAnalysisText(e.target.value)}
                  rows={8}
                  className="mb-4"
                />
                <Button onClick={handleAnalyzeText} disabled={!analysisText.trim() || analyzeTextMutation.isPending}>
                  <Brain className="h-4 w-4 mr-2" />
                  {analyzeTextMutation.isPending ? 'Analyzing...' : 'Analyze Text'}
                </Button>
              </div>

              {analysis && (
                <div className="space-y-6">
                  <Separator />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <h4 className="font-medium mb-2">Overall Score</h4>
                      <div className="flex items-center gap-2">
                        <Progress value={analysis.overallScore} className="flex-1" />
                        <span className="text-sm font-medium">{analysis.overallScore}%</span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Readability</h4>
                      <div className="flex items-center gap-2">
                        <Progress value={analysis.readabilityScore} className="flex-1" />
                        <span className="text-sm font-medium">{analysis.readabilityScore}%</span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Tone Consistency</h4>
                      <div className="flex items-center gap-2">
                        <Progress value={analysis.toneConsistency} className="flex-1" />
                        <span className="text-sm font-medium">{analysis.toneConsistency}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg text-green-600">Strengths</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysis.suggestions.strengths.map((strength, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span>{strength}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg text-orange-600">Areas for Improvement</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysis.suggestions.improvements.map((improvement, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                              <span>{improvement}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg text-blue-600">Recommendations</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {analysis.suggestions.recommendations.map((rec, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <Lightbulb className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="flex gap-6 text-sm text-muted-foreground">
                    <div>Word Count: <span className="font-medium">{analysis.wordCount.toLocaleString()}</span></div>
                    <div>Reading Time: <span className="font-medium">{analysis.estimatedReadingTime} minutes</span></div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content Generation Tab */}
        <TabsContent value="generation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI Content Generation</CardTitle>
              <CardDescription>
                Generate new content, expand scenes, develop characters, and enhance your writing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Generation Type</label>
                  <Select value={generationRequest.type} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expand_scene">Expand Scene</SelectItem>
                      <SelectItem value="develop_characters">Develop Characters</SelectItem>
                      <SelectItem value="add_dialogue">Add Dialogue</SelectItem>
                      <SelectItem value="enhance_description">Enhance Description</SelectItem>
                      <SelectItem value="continue_story">Continue Story</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Target Length (words)</label>
                  <Select value={generationRequest.targetLength.toString()} onValueChange={(value) => setGenerationRequest({ ...generationRequest, targetLength: parseInt(value) })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="250">250 words</SelectItem>
                      <SelectItem value="500">500 words</SelectItem>
                      <SelectItem value="1000">1000 words</SelectItem>
                      <SelectItem value="2000">2000 words</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Context/Existing Text</label>
                <Textarea
                  placeholder="Provide context or existing text that the AI should build upon..."
                  value={generationRequest.context}
                  onChange={(e) => setGenerationRequest({ ...generationRequest, context: e.target.value })}
                  rows={6}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Specific Instructions</label>
                <Textarea
                  placeholder="Add any specific instructions for the AI (optional)..."
                  value={generationRequest.instructions}
                  onChange={(e) => setGenerationRequest({ ...generationRequest, instructions: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Tone</label>
                  <Select value={generationRequest.tone} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, tone: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maintain">Maintain Original</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="dramatic">Dramatic</SelectItem>
                      <SelectItem value="humorous">Humorous</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Perspective</label>
                  <Select value={generationRequest.perspective} onValueChange={(value: any) => setGenerationRequest({ ...generationRequest, perspective: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maintain">Maintain Original</SelectItem>
                      <SelectItem value="first_person">First Person</SelectItem>
                      <SelectItem value="third_person">Third Person</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button 
                onClick={handleGenerateContent} 
                disabled={!generationRequest.context.trim() || generateContentMutation.isPending}
                className="w-full"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {generateContentMutation.isPending ? 'Generating Content...' : 'Generate Content'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Writing Tools Tab */}
        <TabsContent value="tools" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Edit3 className="h-5 w-5" />
                  Grammar Check
                </CardTitle>
                <CardDescription>
                  Advanced grammar and spelling correction
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  Run Grammar Check
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Style Analyzer
                </CardTitle>
                <CardDescription>
                  Analyze writing style and consistency
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  Analyze Style
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Structure Optimizer
                </CardTitle>
                <CardDescription>
                  Improve paragraph and chapter structure
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  Optimize Structure
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  Plot Analyzer
                </CardTitle>
                <CardDescription>
                  Analyze plot consistency and pacing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  Analyze Plot
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Character Developer
                </CardTitle>
                <CardDescription>
                  Enhance character development and dialogue
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  Develop Characters
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Pacing Optimizer
                </CardTitle>
                <CardDescription>
                  Improve story pacing and flow
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  Optimize Pacing
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}