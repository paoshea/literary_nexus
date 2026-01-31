import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import TagRecommendationCarousel from '@/components/tag-recommendation-carousel';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, BookOpen, FileText, Quote, Search, Loader2 } from 'lucide-react';

export default function TagRecommendations() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedContent, setSelectedContent] = useState<{
    id: string;
    type: 'book' | 'chapter' | 'quote';
    title: string;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedTags, setAppliedTags] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch user's books for content selection
  const { data: booksData, isLoading: booksLoading } = useQuery({
    queryKey: ['/api/author/books'],
    enabled: !!user,
  });

  // Fetch user's photo stories
  const { data: photoStoriesData } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: !!user,
  });

  // Fetch recommendations when content is selected
  const { data: recommendationsData, isLoading, error } = useQuery({
    queryKey: ['/api/tags/recommendations', selectedContent?.id, selectedContent?.type],
    enabled: !!selectedContent,
    queryFn: async () => {
      const response = await fetch(`/api/tags/recommendations?contentType=${selectedContent?.type}&contentId=${selectedContent?.id}`, {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Failed to fetch recommendations');
      }
      return response.json();
    }
  });

  // Build user content from real API data
  const userContent = useMemo(() => {
    const content: Array<{ id: string; type: 'book' | 'chapter' | 'quote'; title: string }> = [];
    
    // Add books
    const books = Array.isArray(booksData) ? booksData : [];
    books.forEach((book: any) => {
      content.push({ id: String(book.id), type: 'book', title: book.title || 'Untitled Book' });
    });
    
    // Add photo stories as quote type
    const stories = Array.isArray(photoStoriesData) ? photoStoriesData : [];
    stories.forEach((story: any) => {
      content.push({ id: String(story.id), type: 'quote', title: story.title || 'Untitled Story' });
    });
    
    // Fallback if no content
    if (content.length === 0) {
      return [{ id: '0', type: 'book' as const, title: 'Create your first book to get recommendations' }];
    }
    
    return content;
  }, [booksData, photoStoriesData]);

  const filteredContent = userContent.filter(content =>
    content.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTagSelected = (tag: string) => {
    if (!appliedTags.includes(tag)) {
      setAppliedTags(prev => [...prev, tag]);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setAppliedTags(prev => prev.filter(tag => tag !== tagToRemove));
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'book': return <BookOpen className="h-4 w-4" />;
      case 'chapter': return <FileText className="h-4 w-4" />;
      case 'quote': return <Quote className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="h-8 w-8 text-blue-500 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Tag Recommendations
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Discover relevant tags for your content through AI-powered recommendations, 
            trending suggestions, and personalized insights.
          </p>
        </div>

        {/* Content Selection */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="h-5 w-5 mr-2" />
              Select Content to Tag
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="search">Search Your Content</Label>
              <Input
                id="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books, chapters, quotes..."
                className="max-w-md"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredContent.map((content) => (
                <Card
                  key={content.id}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md border-2 ${
                    selectedContent?.id === content.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedContent(content)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        {getContentIcon(content.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 dark:text-white truncate">
                          {content.title}
                        </p>
                        <p className="text-sm text-gray-500 capitalize">
                          {content.type}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredContent.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No content found matching "{searchQuery}"
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tag Recommendations Display */}
        {selectedContent && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="h-5 w-5 mr-2" />
                Tag Recommendations for "{selectedContent.title}"
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Loading recommendations...</p>
                </div>
              )}
              
              {error && (
                <div className="text-center py-8 text-red-500">
                  <p>Error loading recommendations. Please try again.</p>
                </div>
              )}
              
              {recommendationsData && (
                <div className="space-y-4">
                  {!recommendationsData.enhanced && recommendationsData.upgradeMessage && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-blue-800 text-sm">
                        <strong>Free Tier:</strong> {recommendationsData.upgradeMessage}
                      </p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {recommendationsData.recommendations?.map((rec: any, index: number) => (
                      <div
                        key={index}
                        className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => handleTagSelected(rec.tag)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900 capitalize">
                            {rec.tag}
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            {rec.source || 'trending'}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${(rec.confidence || rec.score || 0.5) * 100}%` }}
                            ></div>
                          </div>
                          <p className="text-sm text-gray-600">
                            {rec.reasoning}
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            className="w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTagSelected(rec.tag);
                            }}
                          >
                            Add Tag
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {(!recommendationsData.recommendations || recommendationsData.recommendations.length === 0) && (
                    <div className="text-center py-8 text-gray-500">
                      <p>No recommendations available for this content.</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Applied Tags Display */}
        {appliedTags.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Applied Tags ({appliedTags.length})</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAppliedTags([])}
                >
                  Clear All
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {appliedTags.map(tag => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="px-3 py-2 text-sm bg-blue-100 text-blue-800 border border-blue-200 cursor-pointer hover:bg-blue-200"
                    onClick={() => removeTag(tag)}
                  >
                    {tag}
                    <span className="ml-2 text-blue-600">×</span>
                  </Badge>
                ))}
              </div>
              <div className="mt-4 flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  Click on any tag to remove it from your selection.
                </p>
                <Button
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={isSaving || appliedTags.length === 0}
                  onClick={async () => {
                    if (appliedTags.length === 0) {
                      toast({
                        title: "No tags selected",
                        description: "Please select tags to apply to your content.",
                        variant: "destructive"
                      });
                      return;
                    }

                    setIsSaving(true);
                    console.log('Saving tags to content:', selectedContent, appliedTags);
                    
                    let successCount = 0;
                    let errorCount = 0;
                    
                    // Apply each tag to the selected content
                    for (const tag of appliedTags) {
                      try {
                        const response = await fetch('/api/tags/apply', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          credentials: 'include',
                          body: JSON.stringify({
                            tag,
                            contentId: selectedContent?.id,
                            contentType: selectedContent?.type
                          })
                        });
                        
                        if (!response.ok) {
                          throw new Error(`Failed to apply tag: ${tag}`);
                        }
                        
                        const result = await response.json();
                        console.log(`Tag "${tag}" applied successfully:`, result);
                        successCount++;
                      } catch (error) {
                        console.error(`Error applying tag "${tag}":`, error);
                        errorCount++;
                      }
                    }
                    
                    setIsSaving(false);
                    
                    // Show success/error messages
                    if (successCount > 0) {
                      toast({
                        title: "Tags applied successfully!",
                        description: `Applied ${successCount} tag${successCount > 1 ? 's' : ''} to ${selectedContent?.title}`,
                        variant: "default"
                      });
                    }
                    
                    if (errorCount > 0) {
                      toast({
                        title: "Some tags failed to apply",
                        description: `${errorCount} tag${errorCount > 1 ? 's' : ''} could not be applied`,
                        variant: "destructive"
                      });
                    }
                    
                    // Clear applied tags after saving
                    setAppliedTags([]);
                  }}
                >
                  {isSaving ? 'Saving...' : `Save Tags to ${selectedContent?.title}`}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        {!selectedContent && (
          <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200">
            <CardContent className="p-6">
              <div className="text-center">
                <Sparkles className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  Get Started with Tag Recommendations
                </h3>
                <p className="text-blue-700 dark:text-blue-200">
                  Select any of your content above to see personalized tag recommendations 
                  powered by AI analysis, trending tags, and your tagging history.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}