import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { 
  Sparkles, 
  Tags, 
  Brain, 
  TrendingUp, 
  Users,
  Zap,
  Target,
  BarChart3,
  Search,
  Plus,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  Network,
  Filter,
  RefreshCw
} from 'lucide-react';

interface TagSuggestion {
  tag: string;
  confidence: number;
  category: string;
  reasoning: string;
}

interface TagRecommendation {
  tag: string;
  score: number;
  reasoning: string;
}

interface ContentAnalysis {
  suggestedTags: TagSuggestion[];
  existingTags: string[];
  semanticSimilarity: Array<{
    content: string;
    similarity: number;
    sharedTags: string[];
  }>;
  trendingTags: string[];
  personalizationScore: number;
}

interface TagIntelligencePanelProps {
  contentId?: string;
  contentType?: string;
  content?: string;
  existingTags?: string[];
  onTagsUpdated?: (tags: string[]) => void;
}

export function TagIntelligencePanel({
  contentId,
  contentType = 'book',
  content = '',
  existingTags = [],
  onTagsUpdated
}: TagIntelligencePanelProps) {
  const [activeTab, setActiveTab] = useState('suggestions');
  const [analysisContent, setAnalysisContent] = useState(content);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.7);
  const [autoTagEnabled, setAutoTagEnabled] = useState(false);
  const [selectedSuggestions, setSelectedSuggestions] = useState<Set<string>>(new Set());
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get AI-powered tag suggestions
  const { data: suggestions, isLoading: suggestionsLoading, refetch: refetchSuggestions } = useQuery({
    queryKey: ['/api/tags/suggestions', analysisContent, contentType, existingTags],
    queryFn: () => apiRequest('/api/tags/suggestions', {
      method: 'POST',
      body: JSON.stringify({
        content: analysisContent,
        contentType,
        existingTags
      })
    }),
    enabled: analysisContent.length > 20
  });

  // Get personalized tag recommendations
  const { data: recommendations, isLoading: recommendationsLoading } = useQuery({
    queryKey: ['/api/tags/recommendations'],
    queryFn: () => apiRequest('/api/tags/recommendations?limit=15')
  });

  // Get content analysis if contentId is provided
  const { data: analysis, isLoading: analysisLoading } = useQuery({
    queryKey: ['/api/tags/analyze-content', contentId, contentType],
    queryFn: () => apiRequest('/api/tags/analyze-content', {
      method: 'POST',
      body: JSON.stringify({ contentId, contentType })
    }),
    enabled: !!contentId
  });

  // Get tag analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/tags/analytics'],
    queryFn: () => apiRequest('/api/tags/analytics')
  });

  // Get tag clusters
  const { data: clusters, isLoading: clustersLoading } = useQuery({
    queryKey: ['/api/tags/clusters'],
    queryFn: () => apiRequest('/api/tags/clusters')
  });

  // Auto-tag mutation
  const autoTagMutation = useMutation({
    mutationFn: () => apiRequest('/api/tags/auto-tag', {
      method: 'POST',
      body: JSON.stringify({
        contentId,
        contentType,
        confidenceThreshold
      })
    }),
    onSuccess: (data) => {
      toast({
        title: 'Auto-tagging Complete',
        description: `Applied ${data.appliedTags.length} tags automatically`
      });
      onTagsUpdated?.(data.appliedTags);
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
    },
    onError: () => {
      toast({
        title: 'Auto-tagging Failed',
        description: 'Failed to automatically apply tags',
        variant: 'destructive'
      });
    }
  });

  // Apply selected suggestions
  const applySelectedTags = () => {
    const tagsToApply = Array.from(selectedSuggestions);
    onTagsUpdated?.(tagsToApply);
    setSelectedSuggestions(new Set());
    
    toast({
      title: 'Tags Applied',
      description: `Applied ${tagsToApply.length} suggested tags`
    });
  };

  const toggleSuggestionSelection = (tag: string) => {
    const newSelected = new Set(selectedSuggestions);
    if (newSelected.has(tag)) {
      newSelected.delete(tag);
    } else {
      newSelected.add(tag);
    }
    setSelectedSuggestions(newSelected);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 text-green-800';
    if (confidence >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.8) return 'High';
    if (confidence >= 0.6) return 'Medium';
    return 'Low';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <Brain className="h-6 w-6 mr-2 text-purple-600" />
            AI Tag Intelligence
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Leverage AI-powered insights to optimize your content tagging
          </p>
        </CardHeader>
      </Card>

      {/* Main Interface */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="suggestions">
            <Sparkles className="h-4 w-4 mr-2" />
            Suggestions
          </TabsTrigger>
          <TabsTrigger value="recommendations">
            <Target className="h-4 w-4 mr-2" />
            For You
          </TabsTrigger>
          <TabsTrigger value="analysis">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analysis
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <TrendingUp className="h-4 w-4 mr-2" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="clusters">
            <Network className="h-4 w-4 mr-2" />
            Clusters
          </TabsTrigger>
        </TabsList>

        {/* AI Suggestions Tab */}
        <TabsContent value="suggestions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="h-5 w-5 mr-2" />
                AI-Powered Tag Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Content Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Content to Analyze</label>
                <Textarea
                  placeholder="Enter content for AI tag analysis..."
                  value={analysisContent}
                  onChange={(e) => setAnalysisContent(e.target.value)}
                  className="min-h-[100px]"
                />
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {analysisContent.length} characters
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refetchSuggestions()}
                    disabled={suggestionsLoading || analysisContent.length < 20}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${suggestionsLoading ? 'animate-spin' : ''}`} />
                    Analyze
                  </Button>
                </div>
              </div>

              {/* Auto-tag Settings */}
              {contentId && (
                <div className="p-4 bg-muted rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Auto-tag Content</div>
                      <div className="text-sm text-muted-foreground">
                        Automatically apply high-confidence tags
                      </div>
                    </div>
                    <Switch
                      checked={autoTagEnabled}
                      onCheckedChange={setAutoTagEnabled}
                    />
                  </div>
                  
                  {autoTagEnabled && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Confidence Threshold: {Math.round(confidenceThreshold * 100)}%
                      </label>
                      <Slider
                        value={[confidenceThreshold]}
                        onValueChange={([value]) => setConfidenceThreshold(value)}
                        min={0.5}
                        max={0.95}
                        step={0.05}
                        className="w-full"
                      />
                      <Button
                        onClick={() => autoTagMutation.mutate()}
                        disabled={autoTagMutation.isPending}
                        className="w-full"
                      >
                        {autoTagMutation.isPending ? (
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Zap className="h-4 w-4 mr-2" />
                        )}
                        Auto-tag Content
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Suggestions Display */}
              {suggestionsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                  Generating AI suggestions...
                </div>
              ) : suggestions?.suggestions?.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Suggested Tags</h4>
                    {selectedSuggestions.size > 0 && (
                      <Button
                        onClick={applySelectedTags}
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Apply {selectedSuggestions.size} Tags
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid gap-3">
                    {suggestions.suggestions.map((suggestion: TagSuggestion, index: number) => (
                      <div
                        key={index}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedSuggestions.has(suggestion.tag)
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => toggleSuggestionSelection(suggestion.tag)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="capitalize">
                              {suggestion.category}
                            </Badge>
                            <span className="font-medium">{suggestion.tag}</span>
                            {selectedSuggestions.has(suggestion.tag) && (
                              <CheckCircle className="h-4 w-4 text-primary" />
                            )}
                          </div>
                          <Badge className={getConfidenceColor(suggestion.confidence)}>
                            {getConfidenceLabel(suggestion.confidence)} ({Math.round(suggestion.confidence * 100)}%)
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Progress
                            value={suggestion.confidence * 100}
                            className="flex-1 h-2"
                          />
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                          {suggestion.reasoning}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : analysisContent.length > 20 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                  No suggestions available for this content
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Sparkles className="h-8 w-8 mx-auto mb-2" />
                  Enter content above to get AI-powered tag suggestions
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Personalized Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="h-5 w-5 mr-2" />
                Personalized Tag Recommendations
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Tags recommended based on your content patterns and preferences
              </p>
            </CardHeader>
            <CardContent>
              {recommendationsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                  Loading recommendations...
                </div>
              ) : recommendations?.recommendations?.length > 0 ? (
                <div className="grid gap-3">
                  {recommendations.recommendations.map((rec: TagRecommendation, index: number) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{rec.tag}</span>
                        <div className="flex items-center space-x-2">
                          <Progress
                            value={rec.score * 100}
                            className="w-16 h-2"
                          />
                          <span className="text-xs text-muted-foreground">
                            {Math.round(rec.score * 100)}%
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {rec.reasoning}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Target className="h-8 w-8 mx-auto mb-2" />
                  No personalized recommendations available yet
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Content Analysis Tab */}
        <TabsContent value="analysis" className="space-y-4">
          {contentId ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Content Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analysisLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                    Analyzing content...
                  </div>
                ) : analysis ? (
                  <div className="space-y-6">
                    {/* Personalization Score */}
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Personalization Score</span>
                        <span className="text-lg font-bold">
                          {Math.round((analysis as ContentAnalysis).personalizationScore * 100)}%
                        </span>
                      </div>
                      <Progress
                        value={(analysis as ContentAnalysis).personalizationScore * 100}
                        className="h-2"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        How well the suggested tags match your content style
                      </p>
                    </div>

                    {/* Trending Tags */}
                    <div>
                      <h4 className="font-medium mb-3 flex items-center">
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Trending Tags
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(analysis as ContentAnalysis).trendingTags.map((tag, index) => (
                          <Badge key={index} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Similar Content */}
                    {(analysis as ContentAnalysis).semanticSimilarity.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 flex items-center">
                          <Search className="h-4 w-4 mr-2" />
                          Similar Content
                        </h4>
                        <div className="space-y-2">
                          {(analysis as ContentAnalysis).semanticSimilarity.slice(0, 3).map((similar, index) => (
                            <div key={index} className="p-3 border rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium">Content #{similar.content}</span>
                                <span className="text-sm text-muted-foreground">
                                  {Math.round(similar.similarity * 100)}% similar
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {similar.sharedTags.map((tag, tagIndex) => (
                                  <Badge key={tagIndex} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    No analysis data available
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-muted-foreground">
                  Content analysis requires a specific content ID
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Tag Analytics Tab */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Tag Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {analyticsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                  Loading analytics...
                </div>
              ) : analytics?.length > 0 ? (
                <div className="space-y-4">
                  <div className="grid gap-4">
                    {analytics.slice(0, 10).map((tag: any, index: number) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{tag.tag}</span>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>{tag.usageCount} uses</span>
                            <span>Trending: {Math.round(tag.trendingScore)}</span>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Progress value={tag.trendingScore} className="h-2" />
                          {tag.relatedTags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              <span className="text-xs text-muted-foreground mr-2">Related:</span>
                              {tag.relatedTags.slice(0, 3).map((relatedTag: string, relIndex: number) => (
                                <Badge key={relIndex} variant="outline" className="text-xs">
                                  {relatedTag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2" />
                  No analytics data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tag Clusters Tab */}
        <TabsContent value="clusters" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Network className="h-5 w-5 mr-2" />
                Tag Clusters
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Related tags grouped by theme and usage patterns
              </p>
            </CardHeader>
            <CardContent>
              {clustersLoading ? (
                <div className="flex items-center justify-center py-8">
                  <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                  Detecting clusters...
                </div>
              ) : clusters?.clusters?.length > 0 ? (
                <div className="space-y-4">
                  {clusters.clusters.map((cluster: any, index: number) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium">Cluster: {cluster.theme}</h4>
                          <Badge variant="outline">
                            {Math.round(cluster.strength * 100)}% strength
                          </Badge>
                        </div>
                        <Badge variant="secondary">
                          Parent: {cluster.suggestedParentTag}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {cluster.cluster.map((tag: string, tagIndex: number) => (
                          <Badge
                            key={tagIndex}
                            variant={tag === cluster.suggestedParentTag ? "default" : "outline"}
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Network className="h-8 w-8 mx-auto mb-2" />
                  No tag clusters detected
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}