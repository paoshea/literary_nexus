import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
// AITagSuggestions temporarily removed for compatibility
import { 
  MessageSquare,
  Palette,
  CheckCircle,
  FileText,
  Zap,
  Users,
  Bot
} from "lucide-react";

export default function AIWritingAssistant() {
  const { toast } = useToast();
  
  // Core state
  const [currentText, setCurrentText] = useState("");
  const [activeTab, setActiveTab] = useState("context");
  
  // Context AI state
  const [contextRequest, setContextRequest] = useState("");
  const [contextType, setContextType] = useState("dialogue");
  const [genre, setGenre] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  
  // Grammar check state
  const [grammarCheckLevel, setGrammarCheckLevel] = useState("basic");

  // Context AI mutation for targeted feedback
  const contextAiMutation = useMutation({
    mutationFn: async (request: { 
      text: string; 
      request: string; 
      type: string; 
      genre: string; 
      targetAudience: string; 
    }) => {
      const response = await apiRequest("POST", "/api/ai/context-ai", request);
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Context Analysis Complete",
        description: "AI has analyzed your text and provided targeted feedback.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Context Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Grammar check mutation
  const grammarCheckMutation = useMutation({
    mutationFn: async (request: { text: string; level: string }) => {
      const response = await apiRequest("POST", "/api/ai/grammar-check", request);
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Grammar Check Complete",
        description: "Your text has been analyzed for grammar and style issues.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Grammar Check Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Handler functions
  const handleContextAI = () => {
    if (!contextRequest.trim()) {
      toast({
        title: "Missing Request",
        description: "Please describe what specific feedback you need.",
        variant: "destructive",
      });
      return;
    }

    contextAiMutation.mutate({
      text: currentText,
      request: contextRequest,
      type: contextType,
      genre: genre,
      targetAudience: targetAudience
    });
  };

  const handleGrammarCheck = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Text to Check",
        description: "Please enter some text before checking grammar.",
        variant: "destructive",
      });
      return;
    }

    grammarCheckMutation.mutate({
      text: currentText,
      level: grammarCheckLevel
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
            AI Writing Assistant
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Advanced AI-powered writing tools to help you craft better content. Get targeted feedback, 
            grammar checking, and style improvements.
          </p>
        </div>

        {/* Text Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Your Writing
            </CardTitle>
            <CardDescription>
              Paste or type your text below to get AI-powered feedback and suggestions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Enter your text here for AI analysis..."
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              className="min-h-48 text-base leading-relaxed"
            />
            
            {/* AI Tag Suggestions will be added in future update */}
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Genre (Optional)</label>
                <Select value={genre} onValueChange={setGenre}>
                  <SelectTrigger className="text-sm">
                    <SelectValue placeholder="Select genre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fiction">Fiction</SelectItem>
                    <SelectItem value="mystery">Mystery</SelectItem>
                    <SelectItem value="romance">Romance</SelectItem>
                    <SelectItem value="scifi">Science Fiction</SelectItem>
                    <SelectItem value="fantasy">Fantasy</SelectItem>
                    <SelectItem value="horror">Horror</SelectItem>
                    <SelectItem value="thriller">Thriller</SelectItem>
                    <SelectItem value="nonfiction">Non-Fiction</SelectItem>
                    <SelectItem value="memoir">Memoir</SelectItem>
                    <SelectItem value="biography">Biography</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Target Audience (Optional)</label>
                <Select value={targetAudience} onValueChange={setTargetAudience}>
                  <SelectTrigger className="text-sm">
                    <SelectValue placeholder="Select audience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="children">Children</SelectItem>
                    <SelectItem value="young_adult">Young Adult</SelectItem>
                    <SelectItem value="adult">Adult</SelectItem>
                    <SelectItem value="academic">Academic</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="text-sm text-gray-600 dark:text-gray-400">
              Word count: {currentText ? currentText.trim().split(/\s+/).filter(word => word.length > 0).length : 0}
            </div>
          </CardContent>
        </Card>

        {/* AI Analysis Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="context" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Context AI
            </TabsTrigger>
            <TabsTrigger value="style" className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Style
            </TabsTrigger>
            <TabsTrigger value="grammar" className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Grammar
            </TabsTrigger>
            <TabsTrigger value="structure" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Structure
            </TabsTrigger>
            <TabsTrigger value="enhancement" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Enhancement
            </TabsTrigger>
            <TabsTrigger value="collaboration" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Collaborate
            </TabsTrigger>
          </TabsList>

          {/* Context AI Tab */}
          <TabsContent value="context" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Context AI Assistant
                </CardTitle>
                <CardDescription>
                  Get specific, actionable feedback on your writing. The AI analyzes your actual text to provide targeted improvements.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="contextRequest">What specific feedback do you need?</Label>
                  <Textarea
                    id="contextRequest"
                    placeholder="e.g., How can I improve the dialogue in this scene? Make it more natural and engaging."
                    value={contextRequest}
                    onChange={(e) => setContextRequest(e.target.value)}
                    className="mt-1"
                    rows={3}
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="contextType">Focus Area</Label>
                    <Select value={contextType} onValueChange={setContextType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select focus" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dialogue">Dialogue</SelectItem>
                        <SelectItem value="narrative">Narrative</SelectItem>
                        <SelectItem value="character">Character Development</SelectItem>
                        <SelectItem value="plot">Plot Structure</SelectItem>
                        <SelectItem value="style">Writing Style</SelectItem>
                        <SelectItem value="pacing">Pacing</SelectItem>
                        <SelectItem value="description">Description</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="genre">Genre</Label>
                    <Select value={genre} onValueChange={setGenre}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select genre" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fiction">Fiction</SelectItem>
                        <SelectItem value="non-fiction">Non-Fiction</SelectItem>
                        <SelectItem value="fantasy">Fantasy</SelectItem>
                        <SelectItem value="mystery">Mystery</SelectItem>
                        <SelectItem value="romance">Romance</SelectItem>
                        <SelectItem value="thriller">Thriller</SelectItem>
                        <SelectItem value="literary">Literary</SelectItem>
                        <SelectItem value="sci-fi">Science Fiction</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="targetAudience">Target Audience</Label>
                    <Select value={targetAudience} onValueChange={setTargetAudience}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select audience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="young-adult">Young Adult</SelectItem>
                        <SelectItem value="children">Children</SelectItem>
                        <SelectItem value="adult">Adult</SelectItem>
                        <SelectItem value="academic">Academic</SelectItem>
                        <SelectItem value="professional">Professional</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  onClick={handleContextAI}
                  disabled={contextAiMutation.isPending || !contextRequest.trim()}
                  className="w-full"
                >
                  {contextAiMutation.isPending ? 'Analyzing Your Content...' : 'Get AI Feedback'}
                </Button>
                
                {contextAiMutation.data && (
                  <div className="mt-4 border rounded-lg">
                    <div className="p-4 border-b bg-muted/50">
                      <h4 className="font-semibold flex items-center">
                        <Bot className="w-4 h-4 mr-2" />
                        AI Analysis & Recommendations
                      </h4>
                    </div>
                    <div className="p-4 max-h-96 overflow-y-auto">
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {(contextAiMutation.data as any).response}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Style Analysis Tab */}
          <TabsContent value="style" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Style Analysis
                </CardTitle>
                <CardDescription>
                  Analyze and improve your writing style for better engagement
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="styleAnalysisType">Analysis Type</Label>
                    <Select value={contextType} onValueChange={setContextType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select analysis type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tone">Tone Analysis</SelectItem>
                        <SelectItem value="voice">Voice Consistency</SelectItem>
                        <SelectItem value="readability">Readability</SelectItem>
                        <SelectItem value="engagement">Engagement Level</SelectItem>
                        <SelectItem value="clarity">Clarity & Flow</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button 
                    onClick={() => {
                      if (!currentText.trim()) {
                        toast({
                          title: "No Text to Analyze",
                          description: "Please enter some text before analyzing style.",
                          variant: "destructive",
                        });
                        return;
                      }
                      contextAiMutation.mutate({
                        text: currentText,
                        request: `Analyze the writing style, tone, and voice of this text. Focus on ${contextType || 'overall style'} and provide specific improvement suggestions.`,
                        type: contextType || 'style',
                        genre: genre,
                        targetAudience: targetAudience
                      });
                    }}
                    disabled={contextAiMutation.isPending || !currentText.trim()}
                    className="w-full"
                  >
                    {contextAiMutation.isPending ? 'Analyzing Style...' : 'Analyze Writing Style'}
                  </Button>
                  
                  {contextAiMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <Palette className="w-4 h-4 mr-2" />
                          Style Analysis Results
                        </h4>
                      </div>
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {(contextAiMutation.data as any).response}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Grammar Check Tab */}
          <TabsContent value="grammar" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Grammar Check
                </CardTitle>
                <CardDescription>
                  Advanced grammar and language checking with explanations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="grammarLevel">Check Level</Label>
                    <Select value={grammarCheckLevel} onValueChange={setGrammarCheckLevel}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basic</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button onClick={handleGrammarCheck} disabled={grammarCheckMutation.isPending} className="w-full">
                    {grammarCheckMutation.isPending ? 'Checking Grammar...' : 'Check Grammar'}
                  </Button>
                  
                  {grammarCheckMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Grammar Check Results
                        </h4>
                      </div>
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="space-y-3">
                          {(grammarCheckMutation.data as any).suggestions?.map((suggestion: any, index: number) => (
                            <div key={index} className="p-3 border rounded-lg bg-background">
                              <div className="mb-2">
                                <span className="inline-block px-2 py-1 text-xs bg-red-100 text-red-800 rounded mb-2">
                                  {suggestion.type || 'Grammar'}
                                </span>
                                <p className="text-sm"><strong>Original:</strong> "{suggestion.original}"</p>
                              </div>
                              <p className="text-sm text-green-700 dark:text-green-300">
                                <strong>Suggestion:</strong> "{suggestion.suggestion}"
                              </p>
                              <p className="text-xs text-muted-foreground mt-2">
                                {suggestion.explanation}
                              </p>
                              <div className="mt-2 text-xs text-blue-600">
                                Confidence: {Math.round((suggestion.confidence || 0) * 100)}%
                              </div>
                            </div>
                          ))}
                          {(grammarCheckMutation.data as any).summary && (
                            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <p className="text-sm font-medium">Overall Score: {(grammarCheckMutation.data as any).overallScore}/100</p>
                              <p className="text-sm text-muted-foreground mt-1">{(grammarCheckMutation.data as any).summary}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Structure Analysis Tab */}
          <TabsContent value="structure">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Structure Analysis
                </CardTitle>
                <CardDescription>
                  Analyze your content structure and organization
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="structureType">Structure Focus</Label>
                    <Select value={contextType} onValueChange={setContextType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select structure focus" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="plot">Plot Structure</SelectItem>
                        <SelectItem value="narrative_flow">Narrative Flow</SelectItem>
                        <SelectItem value="paragraph_structure">Paragraph Structure</SelectItem>
                        <SelectItem value="chapter_organization">Chapter Organization</SelectItem>
                        <SelectItem value="pacing">Pacing & Tension</SelectItem>
                        <SelectItem value="transitions">Transitions</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button 
                    onClick={() => {
                      if (!currentText.trim()) {
                        toast({
                          title: "No Text to Analyze",
                          description: "Please enter some text before analyzing structure.",
                          variant: "destructive",
                        });
                        return;
                      }
                      contextAiMutation.mutate({
                        text: currentText,
                        request: `Analyze the structural elements of this text. Focus on ${contextType || 'overall structure'} and provide specific recommendations for improvement.`,
                        type: contextType || 'structure',
                        genre: genre,
                        targetAudience: targetAudience
                      });
                    }}
                    disabled={contextAiMutation.isPending || !currentText.trim()}
                    className="w-full"
                  >
                    {contextAiMutation.isPending ? 'Analyzing Structure...' : 'Analyze Content Structure'}
                  </Button>
                  
                  {contextAiMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <FileText className="w-4 h-4 mr-2" />
                          Structure Analysis Results
                        </h4>
                      </div>
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {(contextAiMutation.data as any).response}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhancement Tab */}
          <TabsContent value="enhancement">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Content Enhancement
                </CardTitle>
                <CardDescription>
                  AI-powered content improvement suggestions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="enhancementType">Enhancement Focus</Label>
                    <Select value={contextType} onValueChange={setContextType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select enhancement type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vocabulary">Vocabulary Enhancement</SelectItem>
                        <SelectItem value="sentence_variety">Sentence Variety</SelectItem>
                        <SelectItem value="word_choice">Word Choice</SelectItem>
                        <SelectItem value="imagery">Imagery & Description</SelectItem>
                        <SelectItem value="emotional_impact">Emotional Impact</SelectItem>
                        <SelectItem value="clarity">Clarity & Precision</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button 
                    onClick={() => {
                      if (!currentText.trim()) {
                        toast({
                          title: "No Text to Enhance",
                          description: "Please enter some text before requesting enhancements.",
                          variant: "destructive",
                        });
                        return;
                      }
                      contextAiMutation.mutate({
                        text: currentText,
                        request: `Provide specific enhancement suggestions for this text. Focus on ${contextType || 'overall improvements'} and suggest concrete improvements with examples.`,
                        type: contextType || 'enhancement',
                        genre: genre,
                        targetAudience: targetAudience
                      });
                    }}
                    disabled={contextAiMutation.isPending || !currentText.trim()}
                    className="w-full"
                  >
                    {contextAiMutation.isPending ? 'Generating Enhancements...' : 'Get Enhancement Suggestions'}
                  </Button>
                  
                  {contextAiMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <Zap className="w-4 h-4 mr-2" />
                          Enhancement Suggestions
                        </h4>
                      </div>
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {(contextAiMutation.data as any).response}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Collaboration Tab */}
          <TabsContent value="collaboration">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Collaborative Writing
                </CardTitle>
                <CardDescription>
                  AI-assisted collaborative writing features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="collaborationType">Collaboration Focus</Label>
                    <Select value={contextType} onValueChange={setContextType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select collaboration type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="consistency">Style Consistency</SelectItem>
                        <SelectItem value="voice_matching">Voice Matching</SelectItem>
                        <SelectItem value="transition_smoothing">Transition Smoothing</SelectItem>
                        <SelectItem value="conflict_resolution">Content Conflict Resolution</SelectItem>
                        <SelectItem value="merge_suggestions">Merge Suggestions</SelectItem>
                        <SelectItem value="coordination">Team Coordination</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="collaborationText">Additional Context</Label>
                    <Textarea
                      placeholder="Describe the collaboration challenge or what type of assistance you need..."
                      value={contextRequest}
                      onChange={(e) => setContextRequest(e.target.value)}
                      className="mt-1"
                      rows={2}
                    />
                  </div>
                  
                  <Button 
                    onClick={() => {
                      if (!currentText.trim()) {
                        toast({
                          title: "No Text to Analyze",
                          description: "Please enter some text before requesting collaboration assistance.",
                          variant: "destructive",
                        });
                        return;
                      }
                      contextAiMutation.mutate({
                        text: currentText,
                        request: `Provide collaborative writing assistance. Focus on ${contextType || 'general collaboration'}: ${contextRequest || 'Help with multi-author coordination and consistency.'}`,
                        type: contextType || 'collaboration',
                        genre: genre,
                        targetAudience: targetAudience
                      });
                    }}
                    disabled={contextAiMutation.isPending || !currentText.trim()}
                    className="w-full"
                  >
                    {contextAiMutation.isPending ? 'Analyzing Collaboration...' : 'Get Collaboration Assistance'}
                  </Button>
                  
                  {contextAiMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <Users className="w-4 h-4 mr-2" />
                          Collaboration Recommendations
                        </h4>
                      </div>
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {(contextAiMutation.data as any).response}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}