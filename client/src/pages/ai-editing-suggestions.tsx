import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import {
  Check,
  X,
  BookOpen,
  FileText,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Lightbulb,
  Zap,
  Filter
} from "lucide-react";

interface AiEditingSuggestion {
  id: number;
  chapterId: number;
  suggestionType: string;
  originalText: string;
  suggestedText: string;
  explanation: string;
  confidence: number;
  startPosition: number;
  endPosition: number;
  isAccepted: boolean;
  isRejected: boolean;
  aiProvider: string;
  tokensUsed: number;
  createdAt: string;
}

interface Book {
  id: number;
  title: string;
  chapters?: Chapter[];
}

interface Chapter {
  id: number;
  title: string;
  bookId: number;
}

export default function AiEditingSuggestions() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [selectedSuggestions, setSelectedSuggestions] = useState<number[]>([]);

  // Fetch user's books
  const { data: books = [] } = useQuery<Book[]>({
    queryKey: ["/api/author/books"],
    enabled: !!user,
  });

  // Fetch chapters for selected book
  const { data: chapters = [] } = useQuery<Chapter[]>({
    queryKey: ["/api/books", selectedBookId, "chapters"],
    enabled: !!selectedBookId,
  });

  // Fetch AI suggestions for selected chapter
  const { data: suggestions = [], isLoading } = useQuery<AiEditingSuggestion[]>({
    queryKey: ["/api/chapters", selectedChapterId, "ai-suggestions", statusFilter],
    queryFn: async () => {
      if (!selectedChapterId) return [];
      const response = await apiRequest("GET", `/api/chapters/${selectedChapterId}/ai-suggestions?status=${statusFilter}`);
      return response.json();
    },
    enabled: !!selectedChapterId,
  });

  // Accept suggestion mutation
  const acceptSuggestion = useMutation({
    mutationFn: (suggestionId: number) =>
      apiRequest("PATCH", `/api/ai-suggestions/${suggestionId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chapters", selectedChapterId, "ai-suggestions"] });
      toast({
        title: "Suggestion Accepted",
        description: "The AI suggestion has been accepted and applied.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to accept suggestion. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Reject suggestion mutation
  const rejectSuggestion = useMutation({
    mutationFn: (suggestionId: number) =>
      apiRequest("PATCH", `/api/ai-suggestions/${suggestionId}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chapters", selectedChapterId, "ai-suggestions"] });
      toast({
        title: "Suggestion Rejected",
        description: "The AI suggestion has been rejected.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to reject suggestion. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleBulkAccept = () => {
    selectedSuggestions.forEach(id => {
      acceptSuggestion.mutate(id);
    });
    setSelectedSuggestions([]);
  };

  const handleBulkReject = () => {
    selectedSuggestions.forEach(id => {
      rejectSuggestion.mutate(id);
    });
    setSelectedSuggestions([]);
  };

  const toggleSuggestionSelection = (suggestionId: number) => {
    setSelectedSuggestions(prev => 
      prev.includes(suggestionId)
        ? prev.filter(id => id !== suggestionId)
        : [...prev, suggestionId]
    );
  };

  const getSuggestionTypeIcon = (type: string) => {
    switch (type) {
      case 'grammar': return <FileText className="h-4 w-4" />;
      case 'style': return <Lightbulb className="h-4 w-4" />;
      case 'tone': return <Zap className="h-4 w-4" />;
      case 'structure': return <BookOpen className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getSuggestionTypeColor = (type: string) => {
    switch (type) {
      case 'grammar': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'style': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'tone': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'structure': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusIcon = (suggestion: AiEditingSuggestion) => {
    if (suggestion.isAccepted) return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    if (suggestion.isRejected) return <XCircle className="h-4 w-4 text-red-600" />;
    return <Clock className="h-4 w-4 text-yellow-600" />;
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Please log in to view AI editing suggestions.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Editing Suggestions</h1>
          <p className="text-muted-foreground">Review and manage AI-powered editing recommendations</p>
        </div>
      </div>

      {/* Book and Chapter Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Select Content
          </CardTitle>
          <CardDescription>Choose a book and chapter to view AI suggestions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Book</label>
              <Select
                value={selectedBookId?.toString() || ""}
                onValueChange={(value) => {
                  setSelectedBookId(parseInt(value));
                  setSelectedChapterId(null);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a book" />
                </SelectTrigger>
                <SelectContent>
                  {books.map((book) => (
                    <SelectItem key={book.id} value={book.id.toString()}>
                      {book.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Chapter</label>
              <Select
                value={selectedChapterId?.toString() || ""}
                onValueChange={(value) => setSelectedChapterId(parseInt(value))}
                disabled={!selectedBookId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a chapter" />
                </SelectTrigger>
                <SelectContent>
                  {chapters.map((chapter) => (
                    <SelectItem key={chapter.id} value={chapter.id.toString()}>
                      {chapter.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedChapterId && (
        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="pending">Pending ({suggestions.filter((s: AiEditingSuggestion) => !s.isAccepted && !s.isRejected).length})</TabsTrigger>
              <TabsTrigger value="accepted">Accepted</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
              <TabsTrigger value="">All</TabsTrigger>
            </TabsList>

            {statusFilter === "pending" && selectedSuggestions.length > 0 && (
              <div className="flex gap-2">
                <Button
                  onClick={handleBulkAccept}
                  disabled={acceptSuggestion.isPending}
                  variant="default"
                  size="sm"
                >
                  <Check className="h-4 w-4 mr-2" />
                  Accept Selected ({selectedSuggestions.length})
                </Button>
                <Button
                  onClick={handleBulkReject}
                  disabled={rejectSuggestion.isPending}
                  variant="outline"
                  size="sm"
                >
                  <X className="h-4 w-4 mr-2" />
                  Reject Selected ({selectedSuggestions.length})
                </Button>
              </div>
            )}
          </div>

          <TabsContent value={statusFilter} className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : suggestions.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No AI suggestions found for this chapter</p>
                  <p className="text-sm text-muted-foreground">
                    Suggestions will appear here when AI analysis is run on your content
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {suggestions.map((suggestion: AiEditingSuggestion) => (
                  <Card key={suggestion.id} className="transition-all hover:shadow-md">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          {statusFilter === "pending" && (
                            <Checkbox
                              checked={selectedSuggestions.includes(suggestion.id)}
                              onCheckedChange={() => toggleSuggestionSelection(suggestion.id)}
                              className="mt-1"
                            />
                          )}
                          
                          <div className="flex-1 space-y-3">
                            <div className="flex items-center gap-2">
                              <Badge className={getSuggestionTypeColor(suggestion.suggestionType)}>
                                {getSuggestionTypeIcon(suggestion.suggestionType)}
                                <span className="ml-1 capitalize">{suggestion.suggestionType}</span>
                              </Badge>
                              
                              {getStatusIcon(suggestion)}
                              
                              <span className="text-sm text-muted-foreground">
                                Confidence: {Math.round((suggestion.confidence || 0) * 100)}%
                              </span>
                              
                              <span className="text-sm text-muted-foreground">
                                Position: {suggestion.startPosition}-{suggestion.endPosition}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium text-sm text-muted-foreground mb-2">Original Text</h4>
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
                                  <p className="text-sm">{suggestion.originalText}</p>
                                </div>
                              </div>
                              
                              <div>
                                <h4 className="font-medium text-sm text-muted-foreground mb-2">Suggested Text</h4>
                                <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                                  <p className="text-sm">{suggestion.suggestedText}</p>
                                </div>
                              </div>
                            </div>

                            {suggestion.explanation && (
                              <div>
                                <h4 className="font-medium text-sm text-muted-foreground mb-2">Explanation</h4>
                                <p className="text-sm text-muted-foreground">{suggestion.explanation}</p>
                              </div>
                            )}

                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span>Provider: {suggestion.aiProvider}</span>
                              <span>Tokens: {suggestion.tokensUsed}</span>
                              <span>Created: {new Date(suggestion.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        {!suggestion.isAccepted && !suggestion.isRejected && (
                          <div className="flex gap-2 ml-4">
                            <Button
                              onClick={() => acceptSuggestion.mutate(suggestion.id)}
                              disabled={acceptSuggestion.isPending}
                              size="sm"
                              variant="default"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              onClick={() => rejectSuggestion.mutate(suggestion.id)}
                              disabled={rejectSuggestion.isPending}
                              size="sm"
                              variant="outline"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}