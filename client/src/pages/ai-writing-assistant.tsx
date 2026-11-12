import { useState, useEffect, type ReactNode } from "react";
import { BookProjectWorkspace } from "@/components/book-project-workspace";
import { ProjectContentGeneration } from "@/components/content-generation";
import { ProjectWritingAssistance } from "@/components/writing-assistance";
import { ProjectDocumentAnalysis } from "@/components/document-analysis";
import { ProjectAiChat } from "@/components/ai-chat";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import { 
  MessageSquare,
  Palette,
  CheckCircle,
  FileText,
  Zap,
  Users,
  Bot,
  Star,
  Save,
  Trash2,
  Plus,
  Brain,
  Sparkles,
  Settings,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from "lucide-react";

interface NexusOnePersona {
  id: number;
  name: string;
  description: string;
  creativityLevel: number;
  formalityPreference: string;
  responseLength: string;
  conversationStyle: string;
  specialInterests: string[];
  expertise: string[];
  personalityQuirks: string | null;
  communicationGoals: string | null;
  isDefault: boolean;
}

interface PersonaTrait {
  id: number;
  name: string;
  description: string;
  category: string;
  emoji: string;
}

interface CommunicationStyle {
  id: number;
  name: string;
  description: string;
  tone: string;
  formalityLevel: string;
  characteristics: string[];
  emoji: string;
}

interface ActivePersonaData {
  persona: NexusOnePersona | null;
  traits: PersonaTrait[];
  communicationStyle: CommunicationStyle | null;
}

export default function AIWritingAssistant() {
  return <BookProjectWorkspace>{(bookId, projectPicker) => <ProjectAIWritingAssistant bookId={bookId} projectPicker={projectPicker} />}</BookProjectWorkspace>;
}

function ProjectAIWritingAssistant({ bookId, projectPicker }: { bookId?: number; projectPicker: ReactNode }) {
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

  // Custom favorites state
  const [saveFavoriteDialog, setSaveFavoriteDialog] = useState(false);
  const [favoriteToSave, setFavoriteToSave] = useState<{
    category: string;
    name: string;
    description: string;
    configuration: any;
  } | null>(null);

  // Nexus-One persona state
  const [showPersonaDetails, setShowPersonaDetails] = useState(false);

  // Fetch user favorites
  const { data: favorites = [] } = useQuery({
    queryKey: ['/api/ai-assistant/favorites'],
  }) as { data: any[] };

  // Fetch user's Nexus-One personas
  const { data: personas = [], isLoading: personasLoading } = useQuery<NexusOnePersona[]>({
    queryKey: ['/api/nexus-one/my-personas'],
  });

  // Fetch active persona with full details
  const { data: activePersonaData, isLoading: activePersonaLoading } = useQuery<ActivePersonaData>({
    queryKey: ['/api/nexus-one/active-persona'],
  });

  // Set active persona mutation
  const setActivePersonaMutation = useMutation({
    mutationFn: async (personaId: number) => {
      const response = await apiRequest("POST", `/api/nexus-one/set-active-persona/${personaId}`);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/nexus-one/active-persona'] });
      queryClient.invalidateQueries({ queryKey: ['/api/nexus-one/my-personas'] });
      toast({
        title: "Persona Activated",
        description: "Your AI assistant will now use this persona for interactions.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to change active persona.",
        variant: "destructive",
      });
    },
  });

  // Helper function to build persona context for AI requests
  const buildPersonaContext = (): string => {
    if (!activePersonaData?.persona) return "";
    
    const { persona, traits, communicationStyle } = activePersonaData;
    
    let context = `You are acting as "${persona.name}" - ${persona.description}.\n\n`;
    
    if (traits.length > 0) {
      context += `Personality Traits:\n`;
      traits.forEach(trait => {
        context += `- ${trait.name}: ${trait.description}\n`;
      });
      context += "\n";
    }
    
    if (communicationStyle) {
      context += `Communication Style: ${communicationStyle.name} (${communicationStyle.tone})\n`;
      context += `${communicationStyle.description}\n`;
      if (communicationStyle.characteristics?.length > 0) {
        context += `Key characteristics: ${communicationStyle.characteristics.join(", ")}\n`;
      }
      context += "\n";
    }
    
    context += `Creativity Level: ${persona.creativityLevel}/5\n`;
    context += `Formality: ${persona.formalityPreference}\n`;
    context += `Response Length: ${persona.responseLength}\n`;
    context += `Conversation Style: ${persona.conversationStyle}\n`;
    
    if (persona.specialInterests?.length > 0) {
      context += `Areas of Interest: ${persona.specialInterests.join(", ")}\n`;
    }
    
    if (persona.expertise?.length > 0) {
      context += `Expertise: ${persona.expertise.join(", ")}\n`;
    }
    
    if (persona.personalityQuirks) {
      context += `Personality Quirks: ${persona.personalityQuirks}\n`;
    }
    
    if (persona.communicationGoals) {
      context += `Communication Goals: ${persona.communicationGoals}\n`;
    }
    
    return context;
  };

  // Save favorite mutation
  const saveFavoriteMutation = useMutation({
    mutationFn: async (favoriteData: any) => {
      const response = await apiRequest("POST", "/api/ai-assistant/favorites", favoriteData);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Favorite Saved",
        description: "Your custom settings have been saved successfully.",
      });
      setSaveFavoriteDialog(false);
      setFavoriteToSave(null);
    },
  });

  // Delete favorite mutation
  const deleteFavoriteMutation = useMutation({
    mutationFn: async (favoriteId: number) => {
      const response = await apiRequest("DELETE", `/api/ai-assistant/favorites/${favoriteId}`);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Favorite Deleted",
        description: "Your custom setting has been removed.",
      });
    },
  });

  // Context AI mutation for targeted feedback (with persona context)
  const contextAiMutation = useMutation({
    mutationFn: async (request: { 
      text: string; 
      request: string; 
      type: string; 
      genre: string; 
      targetAudience: string;
      personaContext?: string;
    }) => {
      const personaContext = buildPersonaContext();
      const enhancedRequest = {
        ...request,
        bookId,
        personaContext: personaContext || undefined
      };
      const response = await apiRequest("POST", "/api/ai/context-ai", enhancedRequest);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Context Analysis Complete",
        description: activePersonaData?.persona 
          ? `${activePersonaData.persona.name} has analyzed your text.`
          : "AI has analyzed your text and provided targeted feedback.",
      });
    },
    onError: () => {
      toast({
        title: "Analysis Failed",
        description: "There was an error analyzing your text. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Style analysis mutation
  const styleAnalysisMutation = useMutation({
    mutationFn: async (request: {
      text: string;
      analysisType: string;
      genre: string;
      targetAudience: string;
    }) => {
      const response = await apiRequest("POST", "/api/ai/style-analysis", { ...request, bookId });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Style Analysis Complete",
        description: "Your writing style has been analyzed.",
      });
    },
  });

  // Grammar check mutation
  const grammarCheckMutation = useMutation({
    mutationFn: async (request: {
      text: string;
      checkLevel: string;
    }) => {
      const response = await apiRequest("POST", "/api/ai/grammar-check", { ...request, bookId });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Grammar Check Complete",
        description: "Grammar analysis has been completed.",
      });
    },
  });

  // Structure analysis mutation
  const structureAnalysisMutation = useMutation({
    mutationFn: async (request: {
      text: string;
      analysisType: string;
    }) => {
      const response = await apiRequest("POST", "/api/ai/structure-analysis", { ...request, bookId });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Structure Analysis Complete",
        description: "Text structure has been analyzed.",
      });
    },
  });

  // Enhancement mutation
  const enhancementMutation = useMutation({
    mutationFn: async (request: {
      text: string;
      enhancementType: string;
    }) => {
      const response = await apiRequest("POST", "/api/ai/enhancement", { ...request, bookId });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Enhancement Complete",
        description: "Text enhancement suggestions are ready.",
      });
    },
  });

  // Collaboration mutation
  const collaborationMutation = useMutation({
    mutationFn: async (request: {
      text: string;
      collaborationType: string;
      context: string;
    }) => {
      const response = await apiRequest("POST", "/api/ai/collaboration", { ...request, bookId });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Collaboration Analysis Complete",
        description: "Collaboration feedback is ready.",
      });
    },
  });

  // Handle Context AI analysis
  const handleContextAI = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Text to Analyze",
        description: "Please enter some text before requesting analysis.",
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

  // Save custom settings function
  const saveCustomSettings = (category: string, configuration: any) => {
    setFavoriteToSave({
      category,
      name: '',
      description: '',
      configuration
    });
    setSaveFavoriteDialog(true);
  };

  // Load favorite settings function
  const loadFavoriteSettings = (favorite: any) => {
    const config = favorite.configuration;
    
    switch (favorite.category) {
      case 'context':
        setContextType(config.contextType || 'dialogue');
        setGenre(config.genre || '');
        setTargetAudience(config.targetAudience || '');
        setContextRequest(config.contextRequest || '');
        setActiveTab('context');
        break;
      case 'style':
        setContextType(config.analysisType || 'tone');
        setActiveTab('style');
        break;
      case 'grammar':
        setGrammarCheckLevel(config.checkLevel || 'basic');
        setActiveTab('grammar');
        break;
      case 'structure':
        setActiveTab('structure');
        break;
      case 'enhancement':
        setActiveTab('enhancement');
        break;
      case 'collaboration':
        setContextType(config.collaborationType || 'feedback');
        setActiveTab('collaboration');
        break;
    }
    
    toast({
      title: "Settings Loaded",
      description: `Applied ${favorite.name} settings to ${favorite.category} tab.`
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {projectPicker}
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">AI Writing Assistant</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Get targeted AI feedback and analysis for your writing across multiple dimensions
          </p>
        </div>

        {/* Nexus-One Persona Selector */}
        <Card className="border-2 border-violet-200 dark:border-violet-800 bg-gradient-to-r from-violet-50/50 to-indigo-50/50 dark:from-violet-900/20 dark:to-indigo-900/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-violet-700 dark:text-violet-300">
                <Brain className="h-5 w-5" />
                Nexus-One AI Persona
              </CardTitle>
              <div className="flex items-center gap-2">
                {personas.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPersonaDetails(!showPersonaDetails)}
                    className="text-violet-600 dark:text-violet-400"
                  >
                    {showPersonaDetails ? (
                      <>
                        <ChevronUp className="h-4 w-4 mr-1" />
                        Hide Details
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4 mr-1" />
                        Show Details
                      </>
                    )}
                  </Button>
                )}
                <Link href="/nexus-one/select-traits">
                  <Button variant="outline" size="sm" className="border-violet-300 dark:border-violet-700">
                    <Plus className="h-4 w-4 mr-1" />
                    Create Persona
                  </Button>
                </Link>
              </div>
            </div>
            <CardDescription>
              Select a custom AI personality to shape how the assistant analyzes and responds to your writing
            </CardDescription>
          </CardHeader>
          <CardContent>
            {personasLoading || activePersonaLoading ? (
              <div className="flex items-center gap-2 text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-violet-600"></div>
                Loading personas...
              </div>
            ) : personas.length === 0 ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                  <Sparkles className="h-8 w-8 text-violet-500" />
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-2">No AI personas created yet</p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
                  Create a custom Nexus-One persona to personalize your AI writing assistant experience
                </p>
                <Link href="/nexus-one/select-traits">
                  <Button className="bg-violet-600 hover:bg-violet-700">
                    <Brain className="h-4 w-4 mr-2" />
                    Build Your First Persona
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Active Persona Display */}
                {activePersonaData?.persona && (
                  <div className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-violet-200 dark:border-violet-700">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                      <Brain className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                          {activePersonaData.persona.name}
                        </h3>
                        <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          Active
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {activePersonaData.persona.description}
                      </p>
                    </div>
                    {personas.length > 1 && (
                      <Select
                        value={activePersonaData.persona.id.toString()}
                        onValueChange={(value) => setActivePersonaMutation.mutate(parseInt(value))}
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Switch persona" />
                        </SelectTrigger>
                        <SelectContent>
                          {personas.map((persona) => (
                            <SelectItem key={persona.id} value={persona.id.toString()}>
                              {persona.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                )}

                {/* Expanded Persona Details */}
                {showPersonaDetails && activePersonaData?.persona && (
                  <div className="grid md:grid-cols-2 gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                    {/* Traits */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-violet-500" />
                        Personality Traits
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {activePersonaData.traits.map((trait) => (
                          <Badge key={trait.id} variant="outline" className="text-xs">
                            {trait.emoji} {trait.name}
                          </Badge>
                        ))}
                        {activePersonaData.traits.length === 0 && (
                          <span className="text-xs text-gray-500">No traits defined</span>
                        )}
                      </div>
                    </div>

                    {/* Communication Style */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-blue-500" />
                        Communication Style
                      </h4>
                      {activePersonaData.communicationStyle ? (
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{activePersonaData.communicationStyle.emoji}</span>
                          <div>
                            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                              {activePersonaData.communicationStyle.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {activePersonaData.communicationStyle.tone} • {activePersonaData.communicationStyle.formalityLevel}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500">No style defined</span>
                      )}
                    </div>

                    {/* Customization Settings */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Settings className="h-4 w-4 text-green-500" />
                        Settings
                      </h4>
                      <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                        <p>Creativity: Level {activePersonaData.persona.creativityLevel}/5</p>
                        <p>Formality: {activePersonaData.persona.formalityPreference}</p>
                        <p>Response: {activePersonaData.persona.responseLength}</p>
                        <p>Style: {activePersonaData.persona.conversationStyle}</p>
                      </div>
                    </div>

                    {/* Expertise */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Star className="h-4 w-4 text-amber-500" />
                        Expertise & Interests
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {activePersonaData.persona.expertise?.map((exp, i) => (
                          <Badge key={i} variant="secondary" className="text-xs bg-amber-50 dark:bg-amber-900/20">
                            {exp}
                          </Badge>
                        ))}
                        {activePersonaData.persona.specialInterests?.map((int, i) => (
                          <Badge key={`int-${i}`} variant="outline" className="text-xs">
                            {int}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Text Input Area */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              Your Text
            </CardTitle>
            <CardDescription>
              Paste or type your text here for AI analysis and feedback
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Enter your text here for AI analysis..."
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              className="min-h-[200px] resize-none"
              rows={8}
            />
            <div className="mt-2 text-sm text-gray-500">
              {currentText.length} characters
            </div>
          </CardContent>
        </Card>

        {/* AI Analysis Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex w-full justify-start overflow-x-auto">
            <TabsTrigger value="favorites" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Favorites
            </TabsTrigger>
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

          {/* Favorites Tab */}
          <TabsContent value="favorites" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Saved Favorites
                </CardTitle>
                <CardDescription>
                  Load your previously saved AI assistant configurations
                </CardDescription>
              </CardHeader>
              <CardContent>
                {favorites.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Star className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No saved favorites yet</p>
                    <p className="text-sm">Use any AI tab to save custom configurations</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {favorites.map((favorite: any) => (
                      <div key={favorite.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{favorite.name}</h4>
                            <p className="text-sm text-gray-600">{favorite.description}</p>
                            <Badge variant="outline" className="mt-1">
                              {favorite.category}
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => loadFavoriteSettings(favorite)}
                            >
                              Load
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteFavoriteMutation.mutate(favorite.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Context AI Tab */}
          <TabsContent value="context" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Context AI Analysis
                </CardTitle>
                <CardDescription>
                  Get targeted, context-aware feedback for specific writing challenges
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="contextType">Focus Area</Label>
                    <Select value={contextType} onValueChange={setContextType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select focus" />
                      </SelectTrigger>
                      <SelectContent className="z-50">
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
                      <SelectContent className="z-50">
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
                      <SelectContent className="z-50">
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
                
                <div>
                  <Label htmlFor="contextRequest">Specific Request</Label>
                  <Textarea
                    placeholder="Describe the specific feedback you're looking for..."
                    value={contextRequest}
                    onChange={(e) => setContextRequest(e.target.value)}
                    className="mt-1"
                    rows={3}
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleContextAI}
                    disabled={contextAiMutation.isPending || !contextRequest.trim()}
                    className="flex-1"
                  >
                    {contextAiMutation.isPending ? 'Analyzing Your Content...' : 'Get AI Feedback'}
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => saveCustomSettings('context', {
                      contextType,
                      genre,
                      targetAudience,
                      contextRequest
                    })}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    Save as Custom
                  </Button>
                </div>
                
                {contextAiMutation.isSuccess && contextAiMutation.data && (
                  <div className="mt-4 border rounded-lg">
                    <div className="p-4 border-b bg-muted/50">
                      <h4 className="font-semibold flex items-center">
                        <Bot className="w-4 h-4 mr-2" />
                        AI Analysis & Recommendations
                      </h4>
                    </div>
                    <div className="p-4 max-h-96 overflow-y-auto">
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {typeof contextAiMutation.data === 'string' 
                          ? contextAiMutation.data 
                          : contextAiMutation.data?.response || 'No response received'}
                      </div>
                    </div>
                  </div>
                )}
                
                {contextAiMutation.isError && (
                  <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-red-800 dark:text-red-200 text-sm">
                      Failed to get AI analysis. Please try again.
                    </p>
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
                      <SelectContent className="z-50">
                        <SelectItem value="tone">Tone Analysis</SelectItem>
                        <SelectItem value="voice">Voice Consistency</SelectItem>
                        <SelectItem value="readability">Readability</SelectItem>
                        <SelectItem value="engagement">Engagement Level</SelectItem>
                        <SelectItem value="clarity">Clarity & Flow</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => {
                        if (!currentText.trim()) {
                          toast({
                            title: "No Text to Analyze",
                            description: "Please enter some text before requesting style analysis.",
                            variant: "destructive",
                          });
                          return;
                        }
                        styleAnalysisMutation.mutate({
                          text: currentText,
                          analysisType: contextType || 'tone',
                          genre: genre,
                          targetAudience: targetAudience
                        });
                      }}
                      disabled={styleAnalysisMutation.isPending || !currentText.trim()}
                      className="flex-1"
                    >
                      {styleAnalysisMutation.isPending ? 'Analyzing Style...' : 'Analyze Writing Style'}
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => saveCustomSettings('style', {
                        analysisType: contextType,
                        genre,
                        targetAudience
                      })}
                      className="flex items-center gap-2"
                    >
                      <Save className="h-4 w-4" />
                      Save as Custom
                    </Button>
                  </div>
                  
                  {styleAnalysisMutation.isSuccess && styleAnalysisMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <Palette className="w-4 h-4 mr-2" />
                          Style Analysis Results
                        </h4>
                      </div>
                      {(styleAnalysisMutation.data as any)?.usingFallback && (
                        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-800 flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300">
                          <span>⚠️</span>
                          <span>AI service temporarily unavailable — showing template guidance instead of personalised analysis.</span>
                        </div>
                      )}
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {typeof styleAnalysisMutation.data === 'string' 
                            ? styleAnalysisMutation.data 
                            : styleAnalysisMutation.data?.response || 'No analysis results received'}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {styleAnalysisMutation.isError && (
                    <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-red-800 dark:text-red-200 text-sm">
                        Failed to get style analysis. Please try again.
                      </p>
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
                  Grammar & Language Check
                </CardTitle>
                <CardDescription>
                  Comprehensive grammar, spelling, and language analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="grammarLevel">Check Level</Label>
                    <Select value={grammarCheckLevel} onValueChange={setGrammarCheckLevel}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select check level" />
                      </SelectTrigger>
                      <SelectContent className="z-50">
                        <SelectItem value="basic">Basic (Grammar & Spelling)</SelectItem>
                        <SelectItem value="advanced">Advanced (Style & Clarity)</SelectItem>
                        <SelectItem value="professional">Professional (Publication Ready)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => {
                        if (!currentText.trim()) {
                          toast({
                            title: "No Text to Analyze",
                            description: "Please enter some text before requesting grammar check.",
                            variant: "destructive",
                          });
                          return;
                        }
                        grammarCheckMutation.mutate({
                          text: currentText,
                          checkLevel: grammarCheckLevel
                        });
                      }}
                      disabled={grammarCheckMutation.isPending || !currentText.trim()}
                      className="flex-1"
                    >
                      {grammarCheckMutation.isPending ? 'Checking Grammar...' : 'Check Grammar & Language'}
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => saveCustomSettings('grammar', {
                        checkLevel: grammarCheckLevel
                      })}
                      className="flex items-center gap-2"
                    >
                      <Save className="h-4 w-4" />
                      Save as Custom
                    </Button>
                  </div>
                  
                  {grammarCheckMutation.isSuccess && grammarCheckMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Grammar Check Results
                        </h4>
                      </div>
                      {(grammarCheckMutation.data as any)?.usingFallback && (
                        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-800 flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300">
                          <span>⚠️</span>
                          <span>AI service temporarily unavailable — showing template guidance instead of personalised analysis.</span>
                        </div>
                      )}
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {typeof grammarCheckMutation.data === 'string' 
                            ? grammarCheckMutation.data 
                            : grammarCheckMutation.data?.response || 'No grammar analysis results received'}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {grammarCheckMutation.isError && (
                    <div className="mt-4 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-red-800 dark:text-red-200 text-sm">
                        Failed to get grammar analysis. Please try again.
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Structure Analysis Tab */}
          <TabsContent value="structure" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Structure Analysis
                </CardTitle>
                <CardDescription>
                  Analyze the structural elements of your writing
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
                      <SelectContent className="z-50">
                        <SelectItem value="paragraph">Paragraph Structure</SelectItem>
                        <SelectItem value="flow">Flow & Transitions</SelectItem>
                        <SelectItem value="organization">Organization</SelectItem>
                        <SelectItem value="coherence">Coherence</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => {
                        if (!currentText.trim()) {
                          toast({
                            title: "No Text to Analyze",
                            description: "Please enter some text before requesting structure analysis.",
                            variant: "destructive",
                          });
                          return;
                        }
                        structureAnalysisMutation.mutate({
                          text: currentText,
                          analysisType: contextType || 'paragraph'
                        });
                      }}
                      disabled={structureAnalysisMutation.isPending || !currentText.trim()}
                      className="flex-1"
                    >
                      {structureAnalysisMutation.isPending ? 'Analyzing Structure...' : 'Analyze Structure'}
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => saveCustomSettings('structure', {
                        analysisType: contextType
                      })}
                      className="flex items-center gap-2"
                    >
                      <Save className="h-4 w-4" />
                      Save as Custom
                    </Button>
                  </div>
                  
                  {structureAnalysisMutation.isSuccess && structureAnalysisMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <FileText className="w-4 h-4 mr-2" />
                          Structure Analysis Results
                        </h4>
                      </div>
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {(structureAnalysisMutation.data as any).response}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhancement Tab */}
          <TabsContent value="enhancement" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Writing Enhancement
                </CardTitle>
                <CardDescription>
                  Get suggestions to enhance and improve your writing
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
                      <SelectContent className="z-50">
                        <SelectItem value="vocabulary">Vocabulary Enhancement</SelectItem>
                        <SelectItem value="sentence-variety">Sentence Variety</SelectItem>
                        <SelectItem value="imagery">Imagery & Description</SelectItem>
                        <SelectItem value="emotional-impact">Emotional Impact</SelectItem>
                        <SelectItem value="conciseness">Conciseness</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => {
                        if (!currentText.trim()) {
                          toast({
                            title: "No Text to Analyze",
                            description: "Please enter some text before requesting enhancement suggestions.",
                            variant: "destructive",
                          });
                          return;
                        }
                        enhancementMutation.mutate({
                          text: currentText,
                          enhancementType: contextType || 'vocabulary'
                        });
                      }}
                      disabled={enhancementMutation.isPending || !currentText.trim()}
                      className="flex-1"
                    >
                      {enhancementMutation.isPending ? 'Generating Enhancements...' : 'Get Enhancement Suggestions'}
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => saveCustomSettings('enhancement', {
                        enhancementType: contextType
                      })}
                      className="flex items-center gap-2"
                    >
                      <Save className="h-4 w-4" />
                      Save as Custom
                    </Button>
                  </div>
                  
                  {enhancementMutation.isSuccess && enhancementMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <Zap className="w-4 h-4 mr-2" />
                          Enhancement Suggestions
                        </h4>
                      </div>
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {(enhancementMutation.data as any).response}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Collaboration Tab */}
          <TabsContent value="collaboration" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Collaboration Assistance
                </CardTitle>
                <CardDescription>
                  Get feedback for collaborative writing and team coordination
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="collaborationType">Collaboration Type</Label>
                    <Select value={contextType} onValueChange={setContextType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select collaboration type" />
                      </SelectTrigger>
                      <SelectContent className="z-50">
                        <SelectItem value="feedback">Feedback & Review</SelectItem>
                        <SelectItem value="consistency">Style Consistency</SelectItem>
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
                  
                  <div className="flex gap-2">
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
                        collaborationMutation.mutate({
                          text: currentText,
                          collaborationType: contextType || 'feedback',
                          context: contextRequest
                        });
                      }}
                      disabled={collaborationMutation.isPending || !currentText.trim()}
                      className="flex-1"
                    >
                      {collaborationMutation.isPending ? 'Analyzing Collaboration...' : 'Get Collaboration Assistance'}
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => saveCustomSettings('collaboration', {
                        collaborationType: contextType,
                        context: contextRequest
                      })}
                      className="flex items-center gap-2"
                    >
                      <Save className="h-4 w-4" />
                      Save as Custom
                    </Button>
                  </div>
                  
                  {collaborationMutation.isSuccess && collaborationMutation.data && (
                    <div className="mt-4 border rounded-lg">
                      <div className="p-4 border-b bg-muted/50">
                        <h4 className="font-semibold flex items-center">
                          <Users className="w-4 h-4 mr-2" />
                          Collaboration Recommendations
                        </h4>
                      </div>
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {(collaborationMutation.data as any).response}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>


        </Tabs>

        <section aria-labelledby="drafting-tools-title" className="space-y-4">
          <div>
            <h2 id="drafting-tools-title" className="text-xl font-semibold">Drafting and conversation</h2>
            <p className="text-sm text-muted-foreground">These collaborators use the writing project selected above.</p>
          </div>
          <Tabs defaultValue="content" className="space-y-4">
            <TabsList className="flex w-full justify-start overflow-x-auto">
              <TabsTrigger value="content">Content generation</TabsTrigger>
              <TabsTrigger value="assistance">Writing assistance</TabsTrigger>
              <TabsTrigger value="document">Document analysis</TabsTrigger>
              <TabsTrigger value="chat">AI chat</TabsTrigger>
            </TabsList>
            <TabsContent value="content"><ProjectContentGeneration bookId={bookId} /></TabsContent>
            <TabsContent value="assistance"><ProjectWritingAssistance bookId={bookId} /></TabsContent>
            <TabsContent value="document"><ProjectDocumentAnalysis bookId={bookId} /></TabsContent>
            <TabsContent value="chat"><ProjectAiChat bookId={bookId} /></TabsContent>
          </Tabs>
        </section>

        {/* Save Favorite Dialog */}
        <Dialog open={saveFavoriteDialog} onOpenChange={setSaveFavoriteDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Custom Settings</DialogTitle>
              <DialogDescription>
                Save your current settings as a favorite for quick access later
              </DialogDescription>
            </DialogHeader>
            {favoriteToSave && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="favoriteName">Name</Label>
                  <Input
                    id="favoriteName"
                    value={favoriteToSave.name}
                    onChange={(e) => setFavoriteToSave({
                      ...favoriteToSave,
                      name: e.target.value
                    })}
                    placeholder="Enter a name for this setting"
                  />
                </div>
                <div>
                  <Label htmlFor="favoriteDescription">Description (Optional)</Label>
                  <Textarea
                    id="favoriteDescription"
                    value={favoriteToSave.description}
                    onChange={(e) => setFavoriteToSave({
                      ...favoriteToSave,
                      description: e.target.value
                    })}
                    placeholder="Describe what this setting is for"
                    rows={2}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setSaveFavoriteDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => favoriteToSave && saveFavoriteMutation.mutate(favoriteToSave)}
                disabled={saveFavoriteMutation.isPending || !favoriteToSave?.name.trim()}
              >
                {saveFavoriteMutation.isPending ? 'Saving...' : 'Save Favorite'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}