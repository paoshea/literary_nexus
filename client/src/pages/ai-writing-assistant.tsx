import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import AITagSuggestions from "@/components/ai-tag-suggestions";
import { 
  Brain, 
  BookOpen, 
  Palette, 
  Users, 
  Zap, 
  CheckSquare, 
  PenTool, 
  MessageSquare, 
  Eye, 
  BarChart3,
  Star,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Sparkles, 
  FileText, 
  CheckCircle, 
  XCircle,
  Lightbulb,
  Wand2,
  Gauge,
  Target,
  TrendingUp,
  GitMerge,
  Clock
} from "lucide-react";

interface WritingAssistanceRequest {
  text: string;
  assistanceType: 'grammar' | 'style' | 'tone' | 'structure' | 'plot_analysis' | 'character_development' | 'pacing' | 'dialogue' | 'scene_setting';
  context?: string;
  genre?: string;
  targetAudience?: string;
}

// Phase 2: Advanced Writing Assistance interfaces
interface RealTimeAnalysisRequest {
  text: string;
  cursorPosition: number;
  contextBefore: string;
  contextAfter: string;
  writingGoal: 'draft' | 'edit' | 'polish' | 'creative' | 'academic';
  genre?: string;
  targetAudience?: string;
  previousSuggestions?: string[];
}

interface RealTimeAnalysisResponse {
  suggestions: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    position: { start: number; end: number };
    originalText: string;
    suggestion: string;
    explanation: string;
    confidence: number;
    category: string;
  }>;
  overallScore: number;
  nextWordPredictions: string[];
  sentenceCompletions: string[];
  flowAnalysis: {
    readabilityScore: number;
    transitionQuality: number;
    paragraphCoherence: number;
    sentenceVariety: number;
  };
  contextualInsights: {
    toneConsistency: number;
    voiceStrength: number;
    paceAssessment: string;
    moodIndicators: string[];
  };
}

interface AdvancedGrammarCheck {
  errors: Array<{
    type: 'grammar' | 'punctuation' | 'spelling' | 'syntax' | 'style';
    severity: 'error' | 'warning' | 'suggestion';
    position: { start: number; end: number };
    message: string;
    suggestions: string[];
    explanation: string;
    rule: string;
  }>;
  statistics: {
    totalErrors: number;
    errorsByType: Record<string, number>;
    readabilityGrade: number;
    avgSentenceLength: number;
    complexityScore: number;
  };
  improvements: Array<{
    category: string;
    description: string;
    impact: 'low' | 'medium' | 'high';
    examples: string[];
  }>;
}

interface ContextAwareContentRequest {
  prompt: string;
  context: {
    precedingText: string;
    followingText?: string;
    documentType: 'novel' | 'short_story' | 'article' | 'essay' | 'script' | 'poem';
    characterContext?: string[];
    plotContext?: string;
    worldBuilding?: string;
    tone: string;
    style: string;
  };
  generationType: 'continuation' | 'insertion' | 'expansion' | 'dialogue' | 'description' | 'transition';
  constraints: {
    maxWords: number;
    maintainTone: boolean;
    preserveStyle: boolean;
    followPlot: boolean;
  };
}

interface ContextAwareContentResponse {
  generatedContent: string;
  alternatives: string[];
  confidence: number;
  coherenceScore: number;
  styleAlignment: number;
  contextualFit: number;
  suggestions: Array<{
    type: string;
    text: string;
    reasoning: string;
  }>;
  metadata: {
    wordCount: number;
    readabilityScore: number;
    toneMatch: number;
    characterConsistency?: number;
  };
}

interface WritingSuggestion {
  type: string;
  original: string;
  suggestion: string;
  explanation: string;
  confidence: number;
}

interface WritingAssistanceResponse {
  suggestions: WritingSuggestion[];
  overallScore: number;
  summary: string;
}

// Phase 2: Advanced Writing Assistance Interfaces

interface RealTimeAnalysisRequest {
  text: string;
  cursorPosition: number;
  contextBefore: string;
  contextAfter: string;
  writingGoal: 'draft' | 'edit' | 'polish' | 'creative' | 'academic';
  genre?: string;
  targetAudience?: string;
  previousSuggestions?: string[];
}

interface RealTimeWritingSuggestion {
  type: 'grammar' | 'style' | 'clarity' | 'flow' | 'vocabulary' | 'structure';
  severity: 'low' | 'medium' | 'high' | 'critical';
  position: { start: number; end: number };
  originalText: string;
  suggestion: string;
  explanation: string;
  confidence: number;
  category: string;
}

interface RealTimeAnalysisResponse {
  suggestions: RealTimeWritingSuggestion[];
  overallScore: number;
  nextWordPredictions: string[];
  sentenceCompletions: string[];
  flowAnalysis: {
    readabilityScore: number;
    transitionQuality: number;
    paragraphCoherence: number;
    sentenceVariety: number;
  };
  contextualInsights: {
    toneConsistency: number;
    voiceStrength: number;
    paceAssessment: string;
    moodIndicators: string[];
  };
}

interface AdvancedGrammarCheck {
  errors: Array<{
    type: 'grammar' | 'punctuation' | 'spelling' | 'syntax' | 'style';
    severity: 'error' | 'warning' | 'suggestion';
    position: { start: number; end: number };
    message: string;
    suggestions: string[];
    explanation: string;
    rule: string;
  }>;
  statistics: {
    totalErrors: number;
    errorsByType: Record<string, number>;
    readabilityGrade: number;
    avgSentenceLength: number;
    complexityScore: number;
  };
  improvements: Array<{
    category: string;
    description: string;
    impact: 'low' | 'medium' | 'high';
    examples: string[];
  }>;
}

interface ContextAwareContentRequest {
  prompt: string;
  context: {
    precedingText: string;
    followingText?: string;
    documentType: 'novel' | 'short_story' | 'article' | 'essay' | 'script' | 'poem';
    characterContext?: string[];
    plotContext?: string;
    worldBuilding?: string;
    tone: string;
    style: string;
  };
  generationType: 'continuation' | 'insertion' | 'expansion' | 'dialogue' | 'description' | 'transition';
  constraints: {
    maxWords: number;
    maintainTone: boolean;
    preserveStyle: boolean;
    followPlot: boolean;
  };
}

interface ContextAwareContentResponse {
  generatedContent: string;
  alternatives: string[];
  confidence: number;
  coherenceScore: number;
  styleAlignment: number;
  contextualFit: number;
  suggestions: Array<{
    type: string;
    text: string;
    reasoning: string;
  }>;
  metadata: {
    wordCount: number;
    readabilityScore: number;
    toneMatch: number;
    characterConsistency?: number;
  };
}

interface DocumentAnalysisRequest {
  content: string;
  analysisType: 'full_manuscript' | 'chapter_review' | 'character_analysis' | 'plot_structure' | 'genre_consistency';
  genre?: string;
  targetWordCount?: number;
  existingCharacters?: string[];
}

interface DocumentAnalysisResponse {
  analysis: {
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  };
  score: {
    overall: number;
    prose: number;
    plot: number;
    character: number;
    pacing: number;
  };
  wordCount: number;
  readingTime: number;
}

export default function AIWritingAssistant() {
  const { toast } = useToast();
  const [currentText, setCurrentText] = useState("");
  const [assistanceType, setAssistanceType] = useState<WritingAssistanceRequest['assistanceType']>('grammar');
  const [analysisType, setAnalysisType] = useState<DocumentAnalysisRequest['analysisType']>('chapter_review');
  const [genre, setGenre] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [acceptedSuggestions, setAcceptedSuggestions] = useState<Set<number>>(new Set());
  const [rejectedSuggestions, setRejectedSuggestions] = useState<Set<number>>(new Set());
  
  // Phase 1: Content Analysis state
  const [styleTargetGenre, setStyleTargetGenre] = useState("");
  const [styleTargetTone, setStyleTargetTone] = useState<'formal' | 'casual' | 'conversational' | 'academic' | 'creative'>('casual');
  const [styleTargetAudience, setStyleTargetAudience] = useState("");
  const [plotGenre, setPlotGenre] = useState("");
  const [plotType, setPlotType] = useState<'three-act' | 'hero-journey' | 'mystery' | 'romance' | 'custom'>('three-act');
  const [characterList, setCharacterList] = useState<string>("");
  const [characterName, setCharacterName] = useState("");
  const [characterProfile, setCharacterProfile] = useState("");

  // Phase 2: Advanced Writing Assistance state
  const [realTimeText, setRealTimeText] = useState("");
  const [cursorPosition, setCursorPosition] = useState(0);
  const [writingGoal, setWritingGoal] = useState<'draft' | 'edit' | 'polish' | 'creative' | 'academic'>('draft');
  const [grammarText, setGrammarText] = useState("");
  const [contextPrompt, setContextPrompt] = useState("");
  const [contextPrecedingText, setContextPrecedingText] = useState("");
  const [contextFollowingText, setContextFollowingText] = useState("");
  const [contextDocumentType, setContextDocumentType] = useState<'novel' | 'short_story' | 'article' | 'essay' | 'script' | 'poem'>('novel');
  const [generationType, setGenerationType] = useState<'continuation' | 'insertion' | 'expansion' | 'dialogue' | 'description' | 'transition'>('continuation');
  const [maxWords, setMaxWords] = useState(200);
  const [contextTone, setContextTone] = useState("");
  const [contextStyle, setContextStyle] = useState("");
  const [maintainTone, setMaintainTone] = useState(true);
  const [preserveStyle, setPreserveStyle] = useState(true);
  const [followPlot, setFollowPlot] = useState(true);

  // Additional state for new tab controls
  const [styleAnalysisType, setStyleAnalysisType] = useState("tone");
  const [plotAnalysisType, setPlotAnalysisType] = useState("structure");
  const [characterAnalysisType, setCharacterAnalysisType] = useState("voice");
  const [grammarCheckLevel, setGrammarCheckLevel] = useState("basic");
  const [contextGenType, setContextGenType] = useState("continuation");
  const [contextWordLimit, setContextWordLimit] = useState("250");
  const [contextRequest, setContextRequest] = useState("");
  const [contextType, setContextType] = useState("general");

  // Custom fields and favorites functionality
  const [customFields, setCustomFields] = useState({
    style: "",
    plot: "",
    character: "",
    realtime: "",
    grammar: "",
    context: ""
  });
  
  const [favorites, setFavorites] = useState({
    style: [] as string[],
    plot: [] as string[],
    character: [] as string[],
    realtime: [] as string[],
    grammar: [] as string[],
    context: [] as string[]
  });

  // Load favorites from localStorage on component mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem('ai-assistant-favorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  // Save favorites to localStorage
  const saveFavorites = (newFavorites: typeof favorites) => {
    setFavorites(newFavorites);
    localStorage.setItem('ai-assistant-favorites', JSON.stringify(newFavorites));
  };

  // Add to favorites function
  const addToFavorites = (tabName: keyof typeof favorites, value: string) => {
    if (!value.trim()) {
      toast({
        title: "Cannot Add to Favorites",
        description: "Please enter a custom value first.",
        variant: "destructive",
      });
      return;
    }

    const newFavorites = {
      ...favorites,
      [tabName]: [...favorites[tabName], value.trim()]
    };
    saveFavorites(newFavorites);
    
    toast({
      title: "Added to Favorites",
      description: `"${value.trim()}" has been saved to your ${tabName} favorites.`,
    });
  };

  // Remove from favorites function
  const removeFromFavorites = (tabName: keyof typeof favorites, index: number) => {
    const newFavorites = {
      ...favorites,
      [tabName]: favorites[tabName].filter((_, i) => i !== index)
    };
    saveFavorites(newFavorites);
    
    toast({
      title: "Removed from Favorites",
      description: "Item has been removed from your favorites.",
    });
  };

  // Load favorite into custom field
  const loadFavorite = (tabName: keyof typeof favorites, value: string) => {
    setCustomFields(prev => ({
      ...prev,
      [tabName]: value
    }));
  };

  // Enhanced Custom Field Component with Backend Storage
  const CustomFieldSection = ({ tabName, label }: { tabName: string; label: string }) => {
    const [localCustomField, setLocalCustomField] = useState('');
    const [storedFavorites, setStoredFavorites] = useState<any[]>([]);
    const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);

    // Load favorites from backend when component mounts or tab changes
    useEffect(() => {
      const loadFavorites = async () => {
        setIsLoadingFavorites(true);
        try {
          const response = await fetch(`/api/ai/favorites/${tabName}?limit=10`);
          if (response.ok) {
            const favorites = await response.json();
            setStoredFavorites(favorites);
          }
        } catch (error) {
          console.error('Error loading favorites:', error);
        } finally {
          setIsLoadingFavorites(false);
        }
      };

      loadFavorites();
    }, [tabName]);

    const saveToFavorites = async () => {
      if (!localCustomField.trim()) {
        toast({
          title: "Cannot Save",
          description: "Please enter a value first.",
          variant: "destructive",
        });
        return;
      }

      try {
        const response = await fetch('/api/ai/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tabName,
            favoriteName: localCustomField.trim(),
            favoriteData: { value: localCustomField.trim(), type: label }
          })
        });

        if (response.ok) {
          const newFavorite = await response.json();
          setStoredFavorites(prev => [newFavorite, ...prev.slice(0, 9)]);
          toast({
            title: "Saved to Favorites",
            description: `"${localCustomField.trim()}" has been saved.`,
          });
        }
      } catch (error) {
        toast({
          title: "Save Failed",
          description: "Could not save to favorites.",
          variant: "destructive",
        });
      }
    };

    const useFavorite = async (favorite: any) => {
      setLocalCustomField(favorite.data.value);
      
      // Update usage count
      try {
        await fetch(`/api/ai/favorites/${favorite.id}/use`, { method: 'POST' });
      } catch (error) {
        console.error('Error updating usage count:', error);
      }
    };

    const deleteFavorite = async (favoriteId: number) => {
      try {
        const response = await fetch(`/api/ai/favorites/${favoriteId}`, { method: 'DELETE' });
        if (response.ok) {
          setStoredFavorites(prev => prev.filter(f => f.id !== favoriteId));
          toast({
            title: "Removed",
            description: "Favorite has been deleted.",
          });
        }
      } catch (error) {
        toast({
          title: "Delete Failed",
          description: "Could not delete favorite.",
          variant: "destructive",
        });
      }
    };

    return (
      <div className="space-y-3 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-amber-500" />
          <label className="text-sm font-medium">Custom {label}</label>
        </div>
        
        <div className="flex gap-2">
          <Input
            value={localCustomField}
            onChange={(e) => setLocalCustomField(e.target.value)}
            placeholder={`Enter your custom ${label.toLowerCase()}...`}
            className="flex-1"
          />
          <Button
            onClick={saveToFavorites}
            variant="outline"
            size="sm"
            disabled={!localCustomField.trim()}
          >
            <Star className="h-3 w-3 mr-1" />
            Save
          </Button>
        </div>

        {isLoadingFavorites ? (
          <div className="text-xs text-gray-500">Loading favorites...</div>
        ) : storedFavorites.length > 0 ? (
          <div className="space-y-2">
            <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
              Your Favorites (Top {Math.min(storedFavorites.length, 10)}):
            </div>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {storedFavorites.slice(0, 10).map((favorite) => (
                <div key={favorite.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded text-sm">
                  <div className="flex-1">
                    <span className="truncate block">{favorite.favoriteName}</span>
                    <span className="text-xs text-gray-500">Used {favorite.usageCount} times</span>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <Button
                      onClick={() => useFavorite(favorite)}
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                    >
                      Use
                    </Button>
                    <Button
                      onClick={() => deleteFavorite(favorite.id)}
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs text-red-500 hover:text-red-700"
                    >
                      ×
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-xs text-gray-500">No favorites saved yet.</div>
        )}
      </div>
    );
  };;

  // Fetch AI providers to show available options
  const { data: providers } = useQuery({
    queryKey: ["/api/ai/providers"],
    retry: false,
  });

  // Fetch user's books for document selection
  const { data: books } = useQuery({
    queryKey: ["/api/author/books"],
    retry: false,
  });

  // Fetch chapters for selected book
  const { data: chapters } = useQuery({
    queryKey: ["/api/chapters", selectedBookId],
    enabled: !!selectedBookId,
    retry: false,
  });

  // Writing assistance mutation
  const assistanceMutation = useMutation({
    mutationFn: async (request: WritingAssistanceRequest): Promise<WritingAssistanceResponse> => {
      const response = await apiRequest("POST", "/api/ai/writing-assistance", request);
      return response.json();
    },
    onSuccess: (data: WritingAssistanceResponse) => {
      // Safely handle the response data
      const suggestionCount = data?.suggestions?.length || 0;
      toast({
        title: "Analysis Complete",
        description: `Found ${suggestionCount} suggestions to improve your writing.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Document analysis mutation
  const analysisMutation = useMutation({
    mutationFn: async (request: DocumentAnalysisRequest) => {
      const response = await apiRequest("POST", "/api/ai/document-analysis", request);
      const data = await response.json();
      return data as DocumentAnalysisResponse;
    },
    onSuccess: (data: DocumentAnalysisResponse) => {
      toast({
        title: "Document Analysis Complete",
        description: `Overall score: ${data.score.overall}/100`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Phase 1: Content Analysis mutations
  const styleAnalysisMutation = useMutation({
    mutationFn: async (data: { text: string; targetGenre: string; targetTone: string; targetAudience: string; currentStyle?: any }) => {
      return apiRequest("/api/ai/analyze-style", data);
    },
    onSuccess: () => {
      toast({
        title: "Style Analysis Complete",
        description: "Your content has been analyzed and adapted for the target style.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Style Analysis Failed",
        description: error.message || "Failed to analyze style. Please try again.",
        variant: "destructive",
      });
    },
  });

  const plotAnalysisMutation = useMutation({
    mutationFn: async (data: { text: string; genre: string; plotType?: string; characterList?: string[]; previousChapters?: string[] }) => {
      return apiRequest("/api/ai/analyze-plot", data);
    },
    onSuccess: () => {
      toast({
        title: "Plot Analysis Complete",
        description: "Your plot structure has been analyzed for coherence and pacing.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Plot Analysis Failed",
        description: error.message || "Failed to analyze plot. Please try again.",
        variant: "destructive",
      });
    },
  });

  const characterVoiceAnalysisMutation = useMutation({
    mutationFn: async (data: { text: string; characterName: string; characterProfile?: any; previousDialogue?: string[] }) => {
      return apiRequest("/api/ai/analyze-character-voice", data);
    },
    onSuccess: () => {
      toast({
        title: "Character Voice Analysis Complete",
        description: "Character voice consistency has been analyzed and enhanced.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Character Voice Analysis Failed",
        description: error.message || "Failed to analyze character voice. Please try again.",
        variant: "destructive",
      });
    },
  });

  const comprehensiveEnhancementMutation = useMutation({
    mutationFn: async (data: { 
      text: string; 
      genre: string; 
      targetTone: string; 
      targetAudience: string; 
      includeStyleAnalysis?: boolean;
      includePlotAnalysis?: boolean;
      includeCharacterAnalysis?: boolean;
      characterList?: string[];
    }) => {
      return apiRequest("/api/ai/enhance-content", data);
    },
    onSuccess: () => {
      toast({
        title: "Comprehensive Enhancement Complete",
        description: "Your content has been enhanced with style, plot, and character analysis.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Comprehensive Enhancement Failed",
        description: error.message || "Failed to enhance content. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Phase 2: Advanced Writing Assistance mutations

  // Real-time writing analysis mutation
  const realTimeAnalysisMutation = useMutation({
    mutationFn: async (request: RealTimeAnalysisRequest): Promise<RealTimeAnalysisResponse> => {
      const response = await apiRequest("POST", "/api/ai/realtime-analysis", request);
      return response.json();
    },
    onSuccess: (data: RealTimeAnalysisResponse) => {
      toast({
        title: "Real-time Analysis Complete",
        description: `Found ${data.suggestions.length} suggestions with ${data.overallScore}/100 score.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Real-time Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Grammar check mutation
  const grammarCheckMutation = useMutation({
    mutationFn: async (request: { text: string; level: string }): Promise<AdvancedGrammarCheck> => {
      const response = await apiRequest("POST", "/api/ai/grammar-check", request);
      return response.json();
    },
    onSuccess: (data: AdvancedGrammarCheck) => {
      toast({
        title: "Grammar Check Complete",
        description: `Found ${data.errors.length} issues with ${data.statistics.readabilityGrade} grade level.`,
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

  // Context-aware content generation mutation
  const contextAwareGenerationMutation = useMutation({
    mutationFn: async (request: ContextAwareContentRequest): Promise<ContextAwareContentResponse> => {
      const response = await apiRequest("POST", "/api/ai/context-generation", request);
      return response.json();
    },
    onSuccess: (data: ContextAwareContentResponse) => {
      toast({
        title: "Content Generation Complete",
        description: `Generated ${data.metadata.wordCount} words with ${data.confidence}% confidence.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Content Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Character analysis mutation
  const characterAnalysisMutation = useMutation({
    mutationFn: async (request: { text: string; characterList: string; characterName: string; characterProfile: string; analysisType: string }) => {
      const response = await apiRequest("POST", "/api/ai/analyze-character-voice", request);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Character Analysis Complete",
        description: "Character voice and consistency have been analyzed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Character Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });



  // Context AI assistance mutation
  const contextAiMutation = useMutation({
    mutationFn: async (request: { contextRequest: string; contextType: string; targetAudience?: string; genre?: string }) => {
      const response = await apiRequest("POST", "/api/ai/context-assistance", request);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Context AI Complete",
        description: "AI context assistance has been provided.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Context AI Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });





  const handleWritingAssistance = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Text Provided",
        description: "Please enter some text to analyze.",
        variant: "destructive",
      });
      return;
    }

    const request: WritingAssistanceRequest = {
      text: currentText,
      assistanceType,
      genre: genre || undefined,
      targetAudience: targetAudience || undefined,
    };

    assistanceMutation.mutate(request);
  };

  const handleDocumentAnalysis = async () => {
    let contentToAnalyze = currentText;

    // If a book/chapter is selected, fetch its content
    if (selectedBookId && selectedChapterId) {
      try {
        const chapterData = await apiRequest(`/api/chapters/${selectedChapterId}`);
        contentToAnalyze = chapterData.content || "";
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load chapter content.",
          variant: "destructive",
        });
        return;
      }
    } else if (selectedBookId && analysisType === 'full_manuscript') {
      try {
        const bookData = await apiRequest(`/api/books/${selectedBookId}/content`);
        contentToAnalyze = bookData.content || "";
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load book content.",
          variant: "destructive",
        });
        return;
      }
    }

    if (!contentToAnalyze.trim()) {
      toast({
        title: "No Content Provided",
        description: selectedBookId ? "The selected document has no content to analyze." : "Please enter content to analyze or select a document.",
        variant: "destructive",
      });
      return;
    }

    const request: DocumentAnalysisRequest = {
      content: contentToAnalyze,
      analysisType,
      genre: genre || undefined,
    };

    analysisMutation.mutate(request);
  };

  // Handler functions for Phase 2 features
  const handleStyleAnalysis = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Content",
        description: "Please enter text to analyze.",
        variant: "destructive",
      });
      return;
    }

    styleAnalysisMutation.mutate({
      text: currentText,
      targetGenre: genre || styleTargetGenre,
      targetTone: styleTargetTone,
      targetAudience: targetAudience || styleTargetAudience,
      analysisType: styleAnalysisType
    });
  };

  const handlePlotAnalysis = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Content",
        description: "Please enter text to analyze.",
        variant: "destructive",
      });
      return;
    }

    plotAnalysisMutation.mutate({
      text: currentText,
      genre: genre || plotGenre,
      plotType: plotType,
      analysisType: plotAnalysisType
    });
  };

  const handleCharacterAnalysis = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Content",
        description: "Please enter text to analyze.",
        variant: "destructive",
      });
      return;
    }

    characterAnalysisMutation.mutate({
      text: currentText,
      characterList: characterList,
      characterName: characterName,
      characterProfile: characterProfile,
      analysisType: characterAnalysisType
    });
  };

  const handleRealTimeAnalysis = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Content",
        description: "Please enter text to analyze.",
        variant: "destructive",
      });
      return;
    }

    realTimeAnalysisMutation.mutate({
      text: currentText,
      cursorPosition: cursorPosition,
      contextBefore: currentText.substring(0, cursorPosition),
      contextAfter: currentText.substring(cursorPosition),
      writingGoal: writingGoal,
      genre: genre,
      targetAudience: targetAudience
    });
  };

  const handleGrammarCheck = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Content",
        description: "Please enter text to check.",
        variant: "destructive",
      });
      return;
    }

    grammarCheckMutation.mutate({
      text: currentText,
      level: grammarCheckLevel
    });
  };

  const handleContextGeneration = () => {
    if (!currentText.trim()) {
      toast({
        title: "No Content",
        description: "Please enter context text for generation.",
        variant: "destructive",
      });
      return;
    }

    contextAwareGenerationMutation.mutate({
      prompt: contextPrompt || "Continue this story",
      context: {
        precedingText: currentText,
        followingText: contextFollowingText,
        documentType: contextDocumentType,
        tone: contextTone,
        style: contextStyle
      },
      generationType: contextGenType as any,
      constraints: {
        maxWords: parseInt(contextWordLimit),
        maintainTone: maintainTone,
        preserveStyle: preserveStyle,
        followPlot: followPlot
      }
    });
  };

  const handleContextAI = () => {
    if (!contextRequest.trim()) {
      toast({
        title: "No Request",
        description: "Please enter a context request.",
        variant: "destructive",
      });
      return;
    }

    contextAiMutation.mutate({
      contextRequest: contextRequest,
      contextType: contextType,
      targetAudience: targetAudience,
      genre: genre
    });
  };

  const handleSuggestionAction = (index: number, action: 'accept' | 'reject') => {
    if (action === 'accept') {
      setAcceptedSuggestions(prev => new Set([...Array.from(prev), index]));
      setRejectedSuggestions(prev => {
        const updated = new Set(Array.from(prev));
        updated.delete(index);
        return updated;
      });

      // Apply the suggestion to the current text
      const suggestion = assistanceMutation.data?.suggestions[index];
      if (suggestion) {
        setCurrentText(prevText => {
          return prevText.replace(suggestion.original, suggestion.suggestion);
        });
        
        toast({
          title: "Suggestion Applied",
          description: "Your text has been updated with the accepted suggestion.",
        });
      }
    } else {
      setRejectedSuggestions(prev => new Set([...Array.from(prev), index]));
      setAcceptedSuggestions(prev => {
        const updated = new Set(Array.from(prev));
        updated.delete(index);
        return updated;
      });
      
      toast({
        title: "Suggestion Rejected",
        description: "The suggestion has been dismissed.",
      });
    }
  };

  const handleAcceptAll = () => {
    const suggestions = assistanceMutation.data?.suggestions || [];
    if (suggestions.length === 0) return;

    let updatedText = currentText;
    
    // Apply all suggestions to the text
    suggestions.forEach((suggestion, index) => {
      updatedText = updatedText.replace(suggestion.original, suggestion.suggestion);
      setAcceptedSuggestions(prev => new Set([...Array.from(prev), index]));
    });
    
    setCurrentText(updatedText);
    setRejectedSuggestions(new Set());
    
    toast({
      title: "All Suggestions Applied",
      description: `Applied ${suggestions.length} suggestions to your text.`,
    });
  };

  const getAssistanceTypeLabel = (type: string) => {
    const labels = {
      grammar: 'Grammar & Spelling',
      style: 'Writing Style',
      tone: 'Tone & Voice',
      structure: 'Structure & Flow',
      plot_analysis: 'Plot Analysis',
      character_development: 'Character Development',
      pacing: 'Pacing & Rhythm',
      dialogue: 'Dialogue Enhancement',
      scene_setting: 'Scene & Setting'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getAnalysisTypeLabel = (type: string) => {
    const labels = {
      full_manuscript: 'Full Manuscript',
      chapter_review: 'Chapter Review',
      character_analysis: 'Character Analysis',
      plot_structure: 'Plot Structure',
      genre_consistency: 'Genre Consistency'
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-500';
    if (confidence >= 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const assistanceData = assistanceMutation.data as WritingAssistanceResponse | undefined;
  const analysisData = analysisMutation.data as DocumentAnalysisResponse | undefined;

  return (
    <div className="container mx-auto p-3 sm:p-4 lg:p-6 space-y-4 lg:space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">AI Writing Assistant</h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">Enhance your writing with artificial intelligence</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 lg:gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Your Content
            </CardTitle>
            <CardDescription>Enter the text you want to analyze and improve</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your writing here..."
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              className="min-h-[200px] sm:min-h-[300px] resize-y text-sm"
            />

            {/* AI Tag Suggestions */}
            {currentText && (
              <AITagSuggestions
                contentType="chapter"
                contentId={0}
                text={currentText}
                currentTags={[]}
                onTagsAccepted={(tags: string[]) => {
                  // For now, just show accepted tags in console - can be enhanced later
                  console.log('Accepted tags:', tags);
                }}
                autoSaveMode={false}
                className="border-l-4 border-l-purple-500"
              />
            )}
            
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
              Word count: {currentText.trim().split(/\s+/).filter(word => word.length > 0).length}
            </div>
          </CardContent>
        </Card>

        {/* Analysis Options */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Wand2 className="h-5 w-5 mr-2" />
              AI Analysis Tools
            </CardTitle>
            <CardDescription>Choose the type of assistance you need</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="assistance" className="space-y-4">
              <div className="w-full">
                <TabsList className="flex flex-wrap gap-1 h-auto p-1 bg-muted rounded-lg w-full justify-center">
                  <TabsTrigger value="assistance" className="text-xs px-2 py-1 min-w-fit">Writing</TabsTrigger>
                  <TabsTrigger value="analysis" className="text-xs px-2 py-1 min-w-fit">Analysis</TabsTrigger>
                  <TabsTrigger value="style" className="text-xs px-2 py-1 min-w-fit">Style</TabsTrigger>
                  <TabsTrigger value="plot" className="text-xs px-2 py-1 min-w-fit">Plot</TabsTrigger>
                  <TabsTrigger value="character" className="text-xs px-2 py-1 min-w-fit">Character</TabsTrigger>
                  <TabsTrigger value="realtime" className="text-xs px-2 py-1 min-w-fit">
                    <Zap className="h-3 w-3 mr-0.5" />
                    Real-time
                  </TabsTrigger>
                  <TabsTrigger value="grammar" className="text-xs px-2 py-1 min-w-fit">
                    <CheckSquare className="h-3 w-3 mr-0.5" />
                    Grammar
                  </TabsTrigger>
                  <TabsTrigger value="contextgen" className="text-xs px-2 py-1 min-w-fit">
                    <PenTool className="h-3 w-3 mr-0.5" />
                    Context Gen
                  </TabsTrigger>
                  <TabsTrigger value="context" className="text-xs px-2 py-1 min-w-fit">
                    <MessageSquare className="h-3 w-3 mr-0.5" />
                    Context AI
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="assistance" className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Assistance Type</label>
                  <Select value={assistanceType} onValueChange={(value: any) => setAssistanceType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grammar">Grammar & Spelling</SelectItem>
                      <SelectItem value="style">Writing Style</SelectItem>
                      <SelectItem value="tone">Tone & Voice</SelectItem>
                      <SelectItem value="structure">Structure & Flow</SelectItem>
                      <SelectItem value="plot_analysis">Plot Analysis</SelectItem>
                      <SelectItem value="character_development">Character Development</SelectItem>
                      <SelectItem value="pacing">Pacing & Rhythm</SelectItem>
                      <SelectItem value="dialogue">Dialogue Enhancement</SelectItem>
                      <SelectItem value="scene_setting">Scene & Setting</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleWritingAssistance}
                  disabled={assistanceMutation.isPending || !currentText.trim()}
                  className="w-full"
                >
                  {assistanceMutation.isPending ? (
                    <>
                      <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Lightbulb className="h-4 w-4 mr-2" />
                      Get Writing Suggestions
                    </>
                  )}
                </Button>
              </TabsContent>
              
              <TabsContent value="analysis" className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Analysis Type</label>
                    <Select value={analysisType} onValueChange={(value: any) => setAnalysisType(value)}>
                      <SelectTrigger className="text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="chapter_review">Chapter Review</SelectItem>
                        <SelectItem value="full_manuscript">Full Manuscript</SelectItem>
                        <SelectItem value="character_analysis">Character Analysis</SelectItem>
                        <SelectItem value="plot_structure">Plot Structure</SelectItem>
                        <SelectItem value="genre_consistency">Genre Consistency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Source</label>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Select a document or use the text area above
                    </div>
                    <Select value={selectedBookId?.toString() || "text-area"} onValueChange={(value) => {
                      setSelectedBookId(value === "text-area" ? null : parseInt(value));
                      setSelectedChapterId(null);
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a book" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text-area">Use text area content</SelectItem>
                        {Array.isArray(books) && books.map((book: any) => (
                          <SelectItem key={book.id} value={book.id.toString()}>
                            {book.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {selectedBookId && analysisType !== 'full_manuscript' && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Chapter</label>
                    <Select value={selectedChapterId?.toString() || ""} onValueChange={(value) => {
                      setSelectedChapterId(value ? parseInt(value) : null);
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a chapter" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(chapters) && chapters.map((chapter: any) => (
                          <SelectItem key={chapter.id} value={chapter.id.toString()}>
                            {chapter.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                <Button 
                  onClick={handleDocumentAnalysis}
                  disabled={analysisMutation.isPending || (!currentText.trim() && !selectedBookId)}
                  className="w-full"
                >
                  {analysisMutation.isPending ? (
                    <>
                      <BarChart3 className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Analyze Document
                    </>
                  )}
                </Button>
              </TabsContent>

              {/* Style Analysis Tab */}
              <TabsContent value="style" className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Style Focus</label>
                  <Select value={styleAnalysisType} onValueChange={setStyleAnalysisType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose style analysis type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tone">Tone Analysis</SelectItem>
                      <SelectItem value="voice">Voice Consistency</SelectItem>
                      <SelectItem value="genre">Genre Adaptation</SelectItem>
                      <SelectItem value="readability">Readability Assessment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleStyleAnalysis}
                  disabled={styleAnalysisMutation.isPending || !currentText.trim()}
                  className="w-full"
                >
                  {styleAnalysisMutation.isPending ? (
                    <>
                      <Palette className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing Style...
                    </>
                  ) : (
                    <>
                      <Palette className="h-4 w-4 mr-2" />
                      Analyze Style
                    </>
                  )}
                </Button>
                
                <CustomFieldSection tabName="style" label="Style Preference" />
              </TabsContent>

              {/* Plot Analysis Tab */}
              <TabsContent value="plot" className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Plot Analysis Type</label>
                  <Select value={plotAnalysisType} onValueChange={setPlotAnalysisType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose plot analysis focus" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="structure">Story Structure</SelectItem>
                      <SelectItem value="pacing">Pacing Analysis</SelectItem>
                      <SelectItem value="tension">Tension & Conflict</SelectItem>
                      <SelectItem value="coherence">Plot Coherence</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handlePlotAnalysis}
                  disabled={plotAnalysisMutation.isPending || !currentText.trim()}
                  className="w-full"
                >
                  {plotAnalysisMutation.isPending ? (
                    <>
                      <BookOpen className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing Plot...
                    </>
                  ) : (
                    <>
                      <BookOpen className="h-4 w-4 mr-2" />
                      Analyze Plot Structure
                    </>
                  )}
                </Button>
                
                <CustomFieldSection tabName="plot" label="Plot Analysis Focus" />
              </TabsContent>

              {/* Character Analysis Tab */}
              <TabsContent value="character" className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Character Focus</label>
                  <Select value={characterAnalysisType} onValueChange={setCharacterAnalysisType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose character analysis type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="voice">Character Voice</SelectItem>
                      <SelectItem value="development">Character Development</SelectItem>
                      <SelectItem value="dialogue">Dialogue Consistency</SelectItem>
                      <SelectItem value="motivation">Character Motivation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleCharacterAnalysis}
                  disabled={characterAnalysisMutation.isPending || !currentText.trim()}
                  className="w-full"
                >
                  {characterAnalysisMutation.isPending ? (
                    <>
                      <Users className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing Characters...
                    </>
                  ) : (
                    <>
                      <Users className="h-4 w-4 mr-2" />
                      Analyze Characters
                    </>
                  )}
                </Button>
                
                <CustomFieldSection tabName="character" label="Character Analysis" />
              </TabsContent>

              {/* Real-time Analysis Tab */}
              <TabsContent value="realtime" className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Writing Goal</label>
                  <Select value={writingGoal} onValueChange={setWritingGoal}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your writing goal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">First Draft</SelectItem>
                      <SelectItem value="edit">Editing Phase</SelectItem>
                      <SelectItem value="polish">Final Polish</SelectItem>
                      <SelectItem value="creative">Creative Writing</SelectItem>
                      <SelectItem value="academic">Academic Writing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleRealTimeAnalysis}
                  disabled={realTimeAnalysisMutation.isPending || !currentText.trim()}
                  className="w-full"
                >
                  {realTimeAnalysisMutation.isPending ? (
                    <>
                      <Zap className="h-4 w-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      Real-time Analysis
                    </>
                  )}
                </Button>
                
                <CustomFieldSection tabName="realtime" label="Writing Focus" />
              </TabsContent>

              {/* Grammar Check Tab */}
              <TabsContent value="grammar" className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Grammar Check Level</label>
                  <Select value={grammarCheckLevel} onValueChange={setGrammarCheckLevel}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select grammar check depth" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic Grammar</SelectItem>
                      <SelectItem value="advanced">Advanced Grammar</SelectItem>
                      <SelectItem value="style">Grammar + Style</SelectItem>
                      <SelectItem value="comprehensive">Comprehensive Check</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleGrammarCheck}
                  disabled={grammarCheckMutation.isPending || !currentText.trim()}
                  className="w-full"
                >
                  {grammarCheckMutation.isPending ? (
                    <>
                      <CheckSquare className="h-4 w-4 mr-2 animate-spin" />
                      Checking Grammar...
                    </>
                  ) : (
                    <>
                      <CheckSquare className="h-4 w-4 mr-2" />
                      Check Grammar
                    </>
                  )}
                </Button>
                
                <CustomFieldSection tabName="grammar" label="Grammar Focus" />
              </TabsContent>


            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Results Section */}
      {(assistanceData || analysisData) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageSquare className="h-5 w-5 mr-2" />
              Analysis Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={assistanceData ? "suggestions" : "analysis"}>
              <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2">
                {assistanceData && <TabsTrigger value="suggestions" className="text-xs sm:text-sm">Writing Suggestions</TabsTrigger>}
                {analysisData && <TabsTrigger value="analysis" className="text-xs sm:text-sm">Document Analysis</TabsTrigger>}
              </TabsList>

              {assistanceData && (
                <TabsContent value="suggestions" className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 sm:p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-sm sm:text-base">Overall Score</h3>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">{assistanceData.summary}</p>
                    </div>
                    <div className="text-xl sm:text-2xl font-bold self-end sm:self-auto">
                      {assistanceData.overallScore}/100
                    </div>
                  </div>

                  {assistanceData.suggestions.length > 1 && (
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                        {assistanceData.suggestions.length} suggestions found
                      </div>
                      <Button
                        size="sm"
                        onClick={handleAcceptAll}
                        className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Accept All
                      </Button>
                    </div>
                  )}

                  <div className="space-y-3">
                    {assistanceData.suggestions.map((suggestion, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <Badge variant="secondary">{suggestion.type}</Badge>
                          <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${getConfidenceColor(suggestion.confidence)}`} />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {Math.round(suggestion.confidence * 100)}% confidence
                            </span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div>
                            <span className="text-sm font-medium text-red-600 dark:text-red-400">Original:</span>
                            <p className="text-sm bg-red-50 dark:bg-red-950 p-2 rounded">{suggestion.original}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium text-green-600 dark:text-green-400">Suggestion:</span>
                            <p className="text-sm bg-green-50 dark:bg-green-950 p-2 rounded">{suggestion.suggestion}</p>
                          </div>
                          <div>
                            <span className="text-sm font-medium">Explanation:</span>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{suggestion.explanation}</p>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 sm:space-x-2">
                          <Button
                            size="sm"
                            variant={acceptedSuggestions.has(index) ? "default" : "outline"}
                            onClick={() => handleSuggestionAction(index, 'accept')}
                            className="w-full sm:w-auto text-xs sm:text-sm"
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant={rejectedSuggestions.has(index) ? "destructive" : "outline"}
                            onClick={() => handleSuggestionAction(index, 'reject')}
                            className="w-full sm:w-auto text-xs sm:text-sm"
                          >
                            <XCircle className="h-3 w-3 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              )}

              {analysisData && (
                <TabsContent value="analysis" className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                    <div className="text-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-lg sm:text-2xl font-bold">{analysisData.score.overall}</div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Overall</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-lg sm:text-2xl font-bold">{analysisData.score.prose}</div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Prose</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-lg sm:text-2xl font-bold">{analysisData.score.plot}</div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Plot</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-lg sm:text-2xl font-bold">{analysisData.score.character}</div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Character</div>
                    </div>
                    <div className="text-center p-2 sm:p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="text-lg sm:text-2xl font-bold">{analysisData.score.pacing}</div>
                      <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Pacing</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold text-green-600 dark:text-green-400">Strengths</h3>
                      <ul className="space-y-1">
                        {analysisData.analysis.strengths.map((strength, index) => (
                          <li key={index} className="text-sm bg-green-50 dark:bg-green-950 p-2 rounded">
                            {strength}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="font-semibold text-red-600 dark:text-red-400">Areas for Improvement</h3>
                      <ul className="space-y-1">
                        {analysisData.analysis.weaknesses.map((weakness, index) => (
                          <li key={index} className="text-sm bg-red-50 dark:bg-red-950 p-2 rounded">
                            {weakness}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="font-semibold text-blue-600 dark:text-blue-400">Suggestions</h3>
                      <ul className="space-y-1">
                        {analysisData.analysis.suggestions.map((suggestion, index) => (
                          <li key={index} className="text-sm bg-blue-50 dark:bg-blue-950 p-2 rounded">
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Word Count: {analysisData.wordCount.toLocaleString()}</span>
                    <span>Reading Time: {Math.round(analysisData.readingTime)} minutes</span>
                  </div>
                </TabsContent>
              )}

              {/* Phase 2: Advanced Writing Assistance Tabs */}
              
              <TabsContent value="realtime" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Real-time Writing Text</label>
                    <Textarea
                      value={realTimeText}
                      onChange={(e) => {
                        setRealTimeText(e.target.value);
                        setCursorPosition(e.target.selectionStart || 0);
                      }}
                      placeholder="Start typing to get real-time writing suggestions..."
                      className="min-h-[120px]"
                    />
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Cursor position: {cursorPosition}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Writing Goal</label>
                      <Select value={writingGoal} onValueChange={(value: any) => setWritingGoal(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="edit">Edit</SelectItem>
                          <SelectItem value="polish">Polish</SelectItem>
                          <SelectItem value="creative">Creative</SelectItem>
                          <SelectItem value="academic">Academic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Genre (Optional)</label>
                      <Select value={genre} onValueChange={setGenre}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select genre" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fiction">Fiction</SelectItem>
                          <SelectItem value="non-fiction">Non-Fiction</SelectItem>
                          <SelectItem value="academic">Academic</SelectItem>
                          <SelectItem value="business">Business</SelectItem>
                          <SelectItem value="creative">Creative Writing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => {
                      if (!realTimeText.trim()) {
                        toast({
                          title: "No Text Provided",
                          description: "Please enter some text for real-time analysis.",
                          variant: "destructive",
                        });
                        return;
                      }
                      
                      const request: RealTimeAnalysisRequest = {
                        text: realTimeText,
                        cursorPosition,
                        contextBefore: realTimeText.substring(0, cursorPosition),
                        contextAfter: realTimeText.substring(cursorPosition),
                        writingGoal,
                        genre: genre || undefined,
                        targetAudience: targetAudience || undefined,
                      };
                      
                      realTimeAnalysisMutation.mutate(request);
                    }}
                    disabled={realTimeAnalysisMutation.isPending || !realTimeText.trim()}
                    className="w-full"
                  >
                    {realTimeAnalysisMutation.isPending ? (
                      <>
                        <Zap className="h-4 w-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Gauge className="h-4 w-4 mr-2" />
                        Analyze Real-time
                      </>
                    )}
                  </Button>
                </div>
                
                {realTimeAnalysisMutation.data && (
                  <div className="space-y-4 mt-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded">
                        <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                          {realTimeAnalysisMutation.data.overallScore}%
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Overall Score</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded">
                        <div className="text-lg font-bold text-green-600 dark:text-green-400">
                          {realTimeAnalysisMutation.data.flowAnalysis.readabilityScore}%
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Readability</div>
                      </div>
                      <div className="text-center p-3 bg-purple-50 dark:bg-purple-950 rounded">
                        <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                          {realTimeAnalysisMutation.data.suggestions.length}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Suggestions</div>
                      </div>
                      <div className="text-center p-3 bg-amber-50 dark:bg-amber-950 rounded">
                        <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                          {realTimeAnalysisMutation.data.contextualInsights.toneConsistency}%
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Tone Consistency</div>
                      </div>
                    </div>
                    
                    {realTimeAnalysisMutation.data.suggestions.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-semibold">Real-time Suggestions</h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {realTimeAnalysisMutation.data.suggestions.map((suggestion, index) => (
                            <div key={index} className="p-3 border rounded bg-white dark:bg-gray-800">
                              <div className="flex items-center justify-between mb-2">
                                <Badge variant={suggestion.severity === 'critical' ? 'destructive' : 'secondary'}>
                                  {suggestion.type}
                                </Badge>
                                <Badge variant="outline">
                                  {Math.round(suggestion.confidence * 100)}% confidence
                                </Badge>
                              </div>
                              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                Original: "{suggestion.originalText}"
                              </div>
                              <div className="text-sm font-medium mb-1">
                                Suggestion: "{suggestion.suggestion}"
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {suggestion.explanation}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="grammar" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Text for Grammar Check</label>
                    <Textarea
                      value={grammarText}
                      onChange={(e) => setGrammarText(e.target.value)}
                      placeholder="Enter text for comprehensive grammar and style checking..."
                      className="min-h-[120px]"
                    />
                  </div>
                  
                  <Button 
                    onClick={() => {
                      if (!grammarText.trim()) {
                        toast({
                          title: "No Text Provided",
                          description: "Please enter some text for grammar checking.",
                          variant: "destructive",
                        });
                        return;
                      }
                      
                      grammarCheckMutation.mutate(grammarText);
                    }}
                    disabled={grammarCheckMutation.isPending || !grammarText.trim()}
                    className="w-full"
                  >
                    {grammarCheckMutation.isPending ? (
                      <>
                        <CheckSquare className="h-4 w-4 mr-2 animate-spin" />
                        Checking...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Check Grammar & Style
                      </>
                    )}
                  </Button>
                </div>
                
                {grammarCheckMutation.data && (
                  <div className="space-y-4 mt-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-red-50 dark:bg-red-950 rounded">
                        <div className="text-lg font-bold text-red-600 dark:text-red-400">
                          {grammarCheckMutation.data.errors.length}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Total Errors</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded">
                        <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                          {grammarCheckMutation.data.statistics.readabilityGrade}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Grade Level</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded">
                        <div className="text-lg font-bold text-green-600 dark:text-green-400">
                          {grammarCheckMutation.data.statistics.avgSentenceLength}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Avg Sentence Length</div>
                      </div>
                      <div className="text-center p-3 bg-purple-50 dark:bg-purple-950 rounded">
                        <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                          {grammarCheckMutation.data.statistics.complexityScore}%
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Complexity</div>
                      </div>
                    </div>
                    
                    {grammarCheckMutation.data.errors.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="font-semibold">Grammar & Style Issues</h3>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                          {grammarCheckMutation.data.errors.map((error, index) => (
                            <div key={index} className="p-3 border rounded bg-white dark:bg-gray-800">
                              <div className="flex items-center justify-between mb-2">
                                <Badge variant={error.severity === 'error' ? 'destructive' : 'secondary'}>
                                  {error.type}
                                </Badge>
                                <Badge variant="outline">
                                  {error.severity}
                                </Badge>
                              </div>
                              <div className="text-sm font-medium mb-1">
                                {error.message}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                                {error.explanation}
                              </div>
                              {error.suggestions.length > 0 && (
                                <div className="text-xs text-blue-600 dark:text-blue-400">
                                  Suggestions: {error.suggestions.join(', ')}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="contextgen" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Content Generation Prompt</label>
                    <Textarea
                      value={contextPrompt}
                      onChange={(e) => setContextPrompt(e.target.value)}
                      placeholder="Describe what content you want to generate..."
                      className="min-h-[80px]"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Preceding Text (Context)</label>
                    <Textarea
                      value={contextPrecedingText}
                      onChange={(e) => setContextPrecedingText(e.target.value)}
                      placeholder="Enter the text that comes before where you want to insert new content..."
                      className="min-h-[100px]"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Following Text (Optional)</label>
                    <Textarea
                      value={contextFollowingText}
                      onChange={(e) => setContextFollowingText(e.target.value)}
                      placeholder="Enter the text that comes after (optional)..."
                      className="min-h-[80px]"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Document Type</label>
                      <Select value={contextDocumentType} onValueChange={(value: any) => setContextDocumentType(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="novel">Novel</SelectItem>
                          <SelectItem value="short_story">Short Story</SelectItem>
                          <SelectItem value="article">Article</SelectItem>
                          <SelectItem value="essay">Essay</SelectItem>
                          <SelectItem value="script">Script</SelectItem>
                          <SelectItem value="poem">Poem</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Generation Type</label>
                      <Select value={generationType} onValueChange={(value: any) => setGenerationType(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="continuation">Continuation</SelectItem>
                          <SelectItem value="insertion">Insertion</SelectItem>
                          <SelectItem value="expansion">Expansion</SelectItem>
                          <SelectItem value="dialogue">Dialogue</SelectItem>
                          <SelectItem value="description">Description</SelectItem>
                          <SelectItem value="transition">Transition</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Max Words</label>
                      <Select value={maxWords.toString()} onValueChange={(value) => setMaxWords(parseInt(value))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="50">50 words</SelectItem>
                          <SelectItem value="100">100 words</SelectItem>
                          <SelectItem value="200">200 words</SelectItem>
                          <SelectItem value="300">300 words</SelectItem>
                          <SelectItem value="500">500 words</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Tone</label>
                      <Textarea
                        value={contextTone}
                        onChange={(e) => setContextTone(e.target.value)}
                        placeholder="Describe the desired tone..."
                        className="min-h-[60px]"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Style</label>
                      <Textarea
                        value={contextStyle}
                        onChange={(e) => setContextStyle(e.target.value)}
                        placeholder="Describe the writing style..."
                        className="min-h-[60px]"
                      />
                    </div>
                  </div>
                  
                  <Button 
                    onClick={() => {
                      if (!contextPrompt.trim() || !contextPrecedingText.trim() || !contextTone.trim() || !contextStyle.trim()) {
                        toast({
                          title: "Missing Required Fields",
                          description: "Please fill in prompt, preceding text, tone, and style fields.",
                          variant: "destructive",
                        });
                        return;
                      }
                      
                      const request: ContextAwareContentRequest = {
                        prompt: contextPrompt,
                        context: {
                          precedingText: contextPrecedingText,
                          followingText: contextFollowingText || undefined,
                          documentType: contextDocumentType,
                          tone: contextTone,
                          style: contextStyle,
                        },
                        generationType,
                        constraints: {
                          maxWords,
                          maintainTone,
                          preserveStyle,
                          followPlot,
                        },
                      };
                      
                      contextAwareGenerationMutation.mutate(request);
                    }}
                    disabled={contextAwareGenerationMutation.isPending || !contextPrompt.trim()}
                    className="w-full"
                  >
                    {contextAwareGenerationMutation.isPending ? (
                      <>
                        <PenTool className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Target className="h-4 w-4 mr-2" />
                        Generate Content
                      </>
                    )}
                  </Button>
                </div>
                
                {contextAwareGenerationMutation.data && (
                  <div className="space-y-4 mt-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded">
                        <div className="text-lg font-bold text-green-600 dark:text-green-400">
                          {Math.round(contextAwareGenerationMutation.data.confidence * 100)}%
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Confidence</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 dark:bg-blue-950 rounded">
                        <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                          {contextAwareGenerationMutation.data.metadata.wordCount}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Words Generated</div>
                      </div>
                      <div className="text-center p-3 bg-purple-50 dark:bg-purple-950 rounded">
                        <div className="text-lg font-bold text-purple-600 dark:text-purple-400">
                          {Math.round(contextAwareGenerationMutation.data.styleAlignment * 100)}%
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Style Match</div>
                      </div>
                      <div className="text-center p-3 bg-amber-50 dark:bg-amber-950 rounded">
                        <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                          {Math.round(contextAwareGenerationMutation.data.contextualFit * 100)}%
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">Context Fit</div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <h3 className="font-semibold">Generated Content</h3>
                      <div className="p-4 border rounded bg-gray-50 dark:bg-gray-800">
                        <p className="text-sm whitespace-pre-wrap">
                          {contextAwareGenerationMutation.data.generatedContent}
                        </p>
                      </div>
                      
                      {contextAwareGenerationMutation.data.alternatives.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">Alternative Versions</h4>
                          {contextAwareGenerationMutation.data.alternatives.map((alternative, index) => (
                            <div key={index} className="p-3 border rounded bg-white dark:bg-gray-800">
                              <p className="text-sm whitespace-pre-wrap">{alternative}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                <CustomFieldSection tabName="contextgen" label="Content Generation Preferences" />
              </TabsContent>

              {/* Context AI Tab */}
              <TabsContent value="context" className="space-y-4">
                <div className="space-y-4">
                  <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-950/20">
                    <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Context AI Assistant
                    </h3>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      Get contextual writing assistance based on your current document, 
                      writing style, and project goals. The AI adapts to your specific needs.
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Context Request</label>
                    <Textarea
                      value={contextRequest}
                      onChange={(e) => setContextRequest(e.target.value)}
                      placeholder="Ask for specific help: 'Help me improve this dialogue', 'Suggest better transitions', 'Analyze the tone of this paragraph'..."
                      className="min-h-[100px]"
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Context Type</label>
                      <Select value={contextType} onValueChange={setContextType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Writing</SelectItem>
                          <SelectItem value="dialogue">Dialogue Enhancement</SelectItem>
                          <SelectItem value="description">Scene Description</SelectItem>
                          <SelectItem value="transition">Transitions</SelectItem>
                          <SelectItem value="pacing">Pacing Analysis</SelectItem>
                          <SelectItem value="character">Character Development</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Assistance Level</label>
                      <Select defaultValue="balanced">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="minimal">Minimal Suggestions</SelectItem>
                          <SelectItem value="balanced">Balanced Feedback</SelectItem>
                          <SelectItem value="detailed">Detailed Analysis</SelectItem>
                          <SelectItem value="comprehensive">Comprehensive Review</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <Button className="w-full" disabled>
                    <Brain className="h-4 w-4 mr-2" />
                    Get Context AI Assistance
                  </Button>
                  
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      <AlertCircle className="h-4 w-4 inline mr-1" />
                      Context AI is currently being enhanced. Use other tabs for immediate assistance.
                    </p>
                  </div>
                </div>
                
                <CustomFieldSection tabName="context" label="Context AI Preferences" />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}