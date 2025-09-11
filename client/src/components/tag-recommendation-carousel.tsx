import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, ChevronRight, Plus, Sparkles, TrendingUp, User, Zap } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface TagRecommendation {
  tag: string;
  confidence: number;
  category: 'genre' | 'theme' | 'style' | 'audience' | 'mood' | 'topic';
  reasoning: string;
  source: 'ai' | 'trending' | 'personal' | 'similar';
}

interface RecommendationsResponse {
  recommendations: TagRecommendation[];
}

interface TagRecommendationCarouselProps {
  contentId?: string;
  contentType?: 'book' | 'chapter' | 'quote';
  onTagSelected?: (tag: string) => void;
  showAddButton?: boolean;
  maxVisible?: number;
}

export default function TagRecommendationCarousel({
  contentId,
  contentType = 'book',
  onTagSelected,
  showAddButton = true,
  maxVisible = 4
}: TagRecommendationCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch personalized recommendations
  const { data: recommendations, isLoading } = useQuery<RecommendationsResponse>({
    queryKey: ['/api/tags/recommendations', contentType, contentId],
    queryFn: async () => {
      const url = `/api/tags/recommendations?contentType=${contentType}${
        contentId ? `&contentId=${contentId}` : ''
      }`;
      const res = await apiRequest('GET', url);
      return res.json();
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Apply tag mutation
  const applyTagMutation = useMutation<void, Error, string>({
    mutationFn: async (tag: string) => {
      const res = await apiRequest('POST', '/api/tags/apply', {
        contentId,
        contentType,
        tag,
      });
      if (!res.ok) throw new Error('Failed to apply tag');
    },
    onSuccess: (_, tag) => {
      toast({
        title: "Tag Applied",
        description: `"${tag}" has been added to your content.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
      onTagSelected?.(tag);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to apply tag. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handlePrevious = () => {
    if (recommendations?.recommendations) {
      setCurrentIndex(prev =>
        prev === 0 ? Math.max(0, recommendations.recommendations.length - maxVisible) : prev - 1
      );
    }
  };

  const handleNext = () => {
    if (recommendations?.recommendations) {
      setCurrentIndex(prev =>
        prev >= recommendations.recommendations.length - maxVisible ? 0 : prev + 1
      );
    }
  };

  const handleTagSelect = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(prev => prev.filter(t => t !== tag));
    } else {
      setSelectedTags(prev => [...prev, tag]);
      if (contentId) {
        applyTagMutation.mutate(tag);
      } else {
        onTagSelected?.(tag);
      }
    }
  };

  const getSourceIcon = (source: TagRecommendation['source']) => {
    switch (source) {
      case 'ai': return <Sparkles className="h-3 w-3" />;
      case 'trending': return <TrendingUp className="h-3 w-3" />;
      case 'personal': return <User className="h-3 w-3" />;
      default: return <Zap className="h-3 w-3" />;
    }
  };

  const getSourceColor = (source: TagRecommendation['source']) => {
    switch (source) {
      case 'ai': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'trending': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'personal': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getCategoryColor = (category: TagRecommendation['category']) => {
    switch (category) {
      case 'genre': return 'bg-red-50 text-red-600';
      case 'theme': return 'bg-blue-50 text-blue-600';
      case 'style': return 'bg-green-50 text-green-600';
      case 'audience': return 'bg-purple-50 text-purple-600';
      case 'mood': return 'bg-yellow-50 text-yellow-600';
      default: return 'bg-gray-50 text-gray-600';
    }
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recommended Tags</h3>
            <Skeleton className="h-6 w-16" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Array.from({ length: maxVisible }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations?.recommendations || recommendations.recommendations.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="text-center py-8">
            <Sparkles className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Recommendations Yet</h3>
            <p className="text-gray-500">
              Create some content to get personalized tag recommendations
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const visibleRecommendations = recommendations.recommendations.slice(
    currentIndex, 
    currentIndex + maxVisible
  );

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Recommended Tags</h3>
            <p className="text-sm text-gray-500 mt-1">
              Personalized suggestions based on your content and preferences
            </p>
          </div>

          {recommendations.recommendations.length > maxVisible && (
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrevious}
                disabled={currentIndex === 0}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleNext}
                disabled={currentIndex >= recommendations.recommendations.length - maxVisible}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleRecommendations.map((recommendation: TagRecommendation, index: number) => (
            <Card 
              key={`${recommendation.tag}-${index}`}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md border-2 ${
                selectedTags.includes(recommendation.tag)
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handleTagSelect(recommendation.tag)}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <Badge 
                    variant="secondary" 
                    className={`text-xs ${getCategoryColor(recommendation.category)}`}
                  >
                    {recommendation.category}
                  </Badge>
                  <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs border ${getSourceColor(recommendation.source)}`}>
                    {getSourceIcon(recommendation.source)}
                    <span className="capitalize">{recommendation.source}</span>
                  </div>
                </div>

                <div className="mb-3">
                  <h4 className="font-medium text-gray-900 mb-1 capitalize">
                    {recommendation.tag}
                  </h4>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full transition-all duration-300"
                        style={{ width: `${recommendation.confidence * 100}%`, backgroundColor: '#3b82f6' }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 font-medium">
                      {Math.round(recommendation.confidence * 100)}%
                    </span>
                  </div>
                </div>

                <p className="text-xs text-gray-600 line-clamp-2 mb-3">
                  {recommendation.reasoning}
                </p>

                {showAddButton && (
                  <Button
                    size="sm"
                    variant={selectedTags.includes(recommendation.tag) ? "secondary" : "outline"}
                    className="w-full"
                    disabled={applyTagMutation.isPending}
                  >
                    {selectedTags.includes(recommendation.tag) ? (
                      "Added"
                    ) : (
                      <>
                        <Plus className="h-3 w-3 mr-1" />
                        Add Tag
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {recommendations.recommendations.length > maxVisible && (
          <div className="flex justify-center mt-6">
            <div className="flex space-x-1">
              {Array.from({ 
                length: Math.ceil(recommendations.recommendations.length / maxVisible) 
              }).map((_, i) => (
                <button
                  key={i}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    Math.floor(currentIndex / maxVisible) === i
                      ? 'bg-blue-500'
                      : 'bg-gray-300'
                  }`}
                  onClick={() => setCurrentIndex(i * maxVisible)}
                />
              ))}
            </div>
          </div>
        )}

        {selectedTags.length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              Selected Tags ({selectedTags.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {selectedTags.map(tag => (
                <Badge key={tag} variant="secondary" className="bg-blue-100 text-blue-800">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
