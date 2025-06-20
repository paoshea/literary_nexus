import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import TagRecommendationCarousel from '@/components/tag-recommendation-carousel';
import { Sparkles, BookOpen, FileText, Quote } from 'lucide-react';

export default function TagRecommendationDemo() {
  const [selectedContentType, setSelectedContentType] = useState<'book' | 'chapter' | 'quote'>('book');
  const [contentId, setContentId] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [demoContent, setDemoContent] = useState('');

  const handleTagSelected = (tag: string) => {
    if (!selectedTags.includes(tag)) {
      setSelectedTags(prev => [...prev, tag]);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setSelectedTags(prev => prev.filter(tag => tag !== tagToRemove));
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="h-8 w-8 text-blue-500 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">
              Personalized Tag Recommendation Carousel
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Discover relevant tags for your content through AI-powered recommendations, 
            trending suggestions, and personalized insights based on your preferences.
          </p>
        </div>

        {/* Demo Configuration */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <span className="mr-2">🎛️</span>
              Demo Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="contentType">Content Type</Label>
                <Select value={selectedContentType} onValueChange={(value: any) => setSelectedContentType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="book">
                      <div className="flex items-center">
                        <BookOpen className="h-4 w-4 mr-2" />
                        Book
                      </div>
                    </SelectItem>
                    <SelectItem value="chapter">
                      <div className="flex items-center">
                        <FileText className="h-4 w-4 mr-2" />
                        Chapter
                      </div>
                    </SelectItem>
                    <SelectItem value="quote">
                      <div className="flex items-center">
                        <Quote className="h-4 w-4 mr-2" />
                        Quote
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="contentId">Content ID (Optional)</Label>
                <Input
                  id="contentId"
                  value={contentId}
                  onChange={(e) => setContentId(e.target.value)}
                  placeholder="e.g., 123"
                />
              </div>

              <div className="flex items-end">
                <Button
                  onClick={() => {
                    setSelectedTags([]);
                    setDemoContent('');
                  }}
                  variant="outline"
                  className="w-full"
                >
                  Reset Demo
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="demoContent">Demo Content (Optional)</Label>
              <Textarea
                id="demoContent"
                value={demoContent}
                onChange={(e) => setDemoContent(e.target.value)}
                placeholder="Enter sample content to see how it affects recommendations..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Tag Recommendation Carousel */}
        <div className="mb-8">
          <TagRecommendationCarousel
            contentId={contentId || undefined}
            contentType={selectedContentType}
            onTagSelected={handleTagSelected}
            showAddButton={true}
            maxVisible={4}
          />
        </div>

        {/* Selected Tags Display */}
        {selectedTags.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <span className="mr-2">🏷️</span>
                Selected Tags ({selectedTags.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {selectedTags.map(tag => (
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
              <p className="text-sm text-gray-500 mt-3">
                Click on any tag to remove it from your selection.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Feature Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">AI-Powered</h3>
              <p className="text-gray-600 text-sm">
                Intelligent suggestions based on content analysis using advanced AI models
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="text-blue-600 font-bold text-xl">📈</div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Trending Tags</h3>
              <p className="text-gray-600 text-sm">
                Discover what's popular among users with similar content interests
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="text-green-600 font-bold text-xl">👤</div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Personalized</h3>
              <p className="text-gray-600 text-sm">
                Recommendations tailored to your writing history and preferences
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <div className="text-orange-600 font-bold text-xl">🔗</div>
              </div>
              <h3 className="text-lg font-semibold mb-2">Similar Content</h3>
              <p className="text-gray-600 text-sm">
                Tags based on content similar to what you've created before
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Implementation Details */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Implementation Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Carousel Features</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Responsive design with adaptive grid layout</li>
                  <li>• Navigation controls for browsing recommendations</li>
                  <li>• Confidence scoring with visual progress bars</li>
                  <li>• Source indicators (AI, Trending, Personal, Similar)</li>
                  <li>• Category color coding for easy identification</li>
                  <li>• One-click tag application with feedback</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Smart Recommendations</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• AI-powered content analysis and suggestions</li>
                  <li>• User preference learning and adaptation</li>
                  <li>• Trending tag discovery across the platform</li>
                  <li>• Similar content pattern matching</li>
                  <li>• Subscription tier-based feature access</li>
                  <li>• Real-time tag application and validation</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}