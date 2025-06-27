import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiRequest } from '@/lib/queryClient';
import { 
  Search, 
  Tags, 
  BookOpen, 
  MessageSquare, 
  Image,
  TrendingUp,
  Filter,
  Eye,
  Clock,
  Hash,
  Grid3X3,
  List,
  BarChart3,
  Users,
  Sparkles
} from 'lucide-react';

export default function TagExplorer() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('usage');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Get all tags with analytics
  const { data: allTags, isLoading: tagsLoading } = useQuery({
    queryKey: ['/api/tags/with-analytics'],
    queryFn: async () => {
      const response = await fetch('/api/tags?includeAnalytics=true', {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch tags');
      return response.json();
    }
  });

  // Get tag analytics for overview
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/tags/analytics', '30d'],
    queryFn: async () => {
      const response = await fetch('/api/tags/analytics?timeRange=30d', {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return response.json();
    }
  });

  // Get content for selected tag
  const { data: taggedContent, isLoading: contentLoading } = useQuery({
    queryKey: ['/api/tags/content', selectedTag],
    queryFn: async () => {
      const response = await fetch(`/api/tags/${encodeURIComponent(selectedTag!)}/content`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch tagged content');
      return response.json();
    },
    enabled: !!selectedTag
  });

  // Filter and sort tags
  const filteredTags = Array.isArray(allTags) ? allTags.filter((tag: any) => {
    const matchesSearch = tag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tag.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || tag.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a: any, b: any) => {
    switch (sortBy) {
      case 'usage':
        return (b.usageCount || 0) - (a.usageCount || 0);
      case 'alphabetical':
        return a.name.localeCompare(b.name);
      case 'recent':
        return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
      default:
        return 0;
    }
  }) : [];

  // Get overview statistics
  const totalTags = Array.isArray(allTags) ? allTags.length : 0;
  const totalUsage = Array.isArray(allTags) ? allTags.reduce((sum: number, tag: any) => sum + (tag.usageCount || 0), 0) : 0;
  const categoriesCount = Array.isArray(allTags) ? new Set(allTags.map((tag: any) => tag.category).filter(Boolean)).size : 0;
  const trendingTags = Array.isArray(analytics) ? analytics.filter((tag: any) => tag.trendingScore > 5).length : 0;

  const getContentTypeIcon = (contentType: string) => {
    switch (contentType.toLowerCase()) {
      case 'book':
      case 'chapter':
        return <BookOpen className="h-4 w-4" />;
      case 'quote':
        return <MessageSquare className="h-4 w-4" />;
      case 'photo':
      case 'photo_story':
        return <Image className="h-4 w-4" />;
      default:
        return <Hash className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'genre': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'theme': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'style': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      'audience': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      'mood': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
      'topic': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    };
    return colors[category] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Tags className="h-8 w-8 mr-3 text-indigo-600" />
            Tag Explorer
          </h1>
          <p className="text-muted-foreground mt-2">
            Discover and browse tagged content across your library
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tags</CardTitle>
            <Tags className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTags}</div>
            <p className="text-xs text-muted-foreground">
              Across all content
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usage</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsage.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Tag applications
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{categoriesCount}</div>
            <p className="text-xs text-muted-foreground">
              Tag categories
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trending</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trendingTags}</div>
            <p className="text-xs text-muted-foreground">
              Popular tags
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="genre">Genre</SelectItem>
                <SelectItem value="theme">Theme</SelectItem>
                <SelectItem value="style">Style</SelectItem>
                <SelectItem value="audience">Audience</SelectItem>
                <SelectItem value="mood">Mood</SelectItem>
                <SelectItem value="topic">Topic</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="usage">Most Used</SelectItem>
                <SelectItem value="alphabetical">Alphabetical</SelectItem>
                <SelectItem value="recent">Recently Used</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="browse" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="browse">Browse Tags</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
          <TabsTrigger value="content">Tagged Content</TabsTrigger>
        </TabsList>

        {/* Browse Tags Tab */}
        <TabsContent value="browse" className="space-y-6">
          {tagsLoading ? (
            <div className={`grid gap-4 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : filteredTags.length > 0 ? (
            <div className={`grid gap-4 ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {filteredTags.map((tag: any) => (
                <Card 
                  key={tag.id} 
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setSelectedTag(tag.name)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{tag.name}</CardTitle>
                      <Badge className={getCategoryColor(tag.category || 'topic')}>
                        {tag.category || 'topic'}
                      </Badge>
                    </div>
                    {tag.description && (
                      <p className="text-sm text-muted-foreground">{tag.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center">
                          <Eye className="h-4 w-4 mr-1" />
                          {tag.usageCount || 0} uses
                        </span>
                        {tag.updatedAt && (
                          <span className="flex items-center text-muted-foreground">
                            <Clock className="h-4 w-4 mr-1" />
                            {new Date(tag.updatedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <Button variant="ghost" size="sm">
                        <Search className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Tags className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No tags found</h3>
                <p className="text-muted-foreground">
                  {searchQuery ? 'Try adjusting your search criteria' : 'No tags have been created yet'}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Trending Tags Tab */}
        <TabsContent value="trending" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Trending Tags
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Tags with increasing usage over the past 30 days
              </p>
            </CardHeader>
            <CardContent>
              {analyticsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-16 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : Array.isArray(analytics) && analytics.length > 0 ? (
                <div className="space-y-4">
                  {analytics.slice(0, 10).map((tag: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                         onClick={() => setSelectedTag(tag.tag)}>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full">
                          <span className="text-sm font-medium text-primary">#{index + 1}</span>
                        </div>
                        <div>
                          <div className="font-medium">{tag.tag}</div>
                          <div className="text-sm text-muted-foreground">
                            {tag.usageCount} uses • Last used {new Date(tag.lastUsed).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center space-x-2">
                          <TrendingUp className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-green-600">
                            {Math.round(tag.trendingScore)}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">trend score</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2" />
                  No trending data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tagged Content Tab */}
        <TabsContent value="content" className="space-y-6">
          {selectedTag ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Hash className="h-5 w-5 mr-2" />
                  Content tagged with "{selectedTag}"
                </CardTitle>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setSelectedTag(null)}
                >
                  Clear Selection
                </Button>
              </CardHeader>
              <CardContent>
                {contentLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-20 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : Array.isArray(taggedContent) && taggedContent.length > 0 ? (
                  <div className="space-y-4">
                    {taggedContent.map((item: any, index: number) => (
                      <div key={index} className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-muted/50">
                        <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-full">
                          {getContentTypeIcon(item.contentType)}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{item.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {item.contentType} • Tagged {new Date(item.taggedAt).toLocaleDateString()}
                          </div>
                          {item.excerpt && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {item.excerpt}
                            </p>
                          )}
                        </div>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Search className="h-8 w-8 mx-auto mb-2" />
                    No content found with this tag
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Sparkles className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">Select a tag to explore</h3>
                <p className="text-muted-foreground">
                  Choose a tag from the browse or trending sections to see all content tagged with it
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}