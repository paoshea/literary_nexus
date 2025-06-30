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
import { Label } from "@/components/ui/label";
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
  CheckCircle,
  MessageSquare,
  FileText,
  Bot, 
  PenTool,
  Eye, 
  BarChart3,
  Star,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  Sparkles, 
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
  const [activeTab, setActiveTab] = useState("context");
  const [styleAnalysisType, setStyleAnalysisType] = useState("tone");
  const [plotAnalysisType, setPlotAnalysisType] = useState("structure");
  const [grammarCheckLevel, setGrammarCheckLevel] = useState("basic");
  const [characterAnalysisType, setCharacterAnalysisType] = useState("voice");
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
    mutationFn: async (request: any) => {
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
    mutationFn: async (request: { request: string; type: string; targetAudience?: string; genre?: string; text?: string }) => {
      const response = await apiRequest("POST", "/api/ai/context-ai", request);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Context AI Complete",
        description: "AI has analyzed your content and provided specific feedback.",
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

    // Include the actual text content for specific analysis
    contextAiMutation.mutate({
      request: contextRequest,
      type: contextType,
      targetAudience: targetAudience,
      genre: genre,
      text: currentText // Send the actual text for analysis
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
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-2 flex items-center">
                      <Bot className="w-4 h-4 mr-2" />
                      AI Analysis & Recommendations
                    </h4>
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                      {contextAiMutation.data.response}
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
                <div className="text-center py-8">
                  <Palette className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Style Analysis</h3>
                  <p className="text-muted-foreground mb-4">
                    Get detailed feedback on your writing style, tone, and voice
                  </p>
                  <Button disabled>Coming Soon</Button>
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
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <h4 className="font-semibold mb-2">Grammar Check Results</h4>
                      <div className="text-sm">
                        {grammarCheckMutation.data.suggestions?.map((suggestion: any, index: number) => (
                          <div key={index} className="mb-2 p-2 border rounded">
                            <p><strong>Issue:</strong> {suggestion.issue}</p>
                            <p><strong>Suggestion:</strong> {suggestion.suggestion}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Other tabs can be added here with similar structure */}
          <TabsContent value="structure">
            <Card>
              <CardHeader>
                <CardTitle>Structure Analysis</CardTitle>
                <CardDescription>Coming soon</CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>

          <TabsContent value="enhancement">
            <Card>
              <CardHeader>
                <CardTitle>Content Enhancement</CardTitle>
                <CardDescription>Coming soon</CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>

          <TabsContent value="collaboration">
            <Card>
              <CardHeader>
                <CardTitle>Collaborative Writing</CardTitle>
                <CardDescription>Coming soon</CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
