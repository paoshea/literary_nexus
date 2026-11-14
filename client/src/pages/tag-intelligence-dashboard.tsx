import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiRequest } from '@/lib/queryClient';
import { tagResponseList, tagClusterResponse } from '@/lib/tag-responses';
import { useAuth } from '@/hooks/useAuth';
import { TagIntelligencePanel } from '@/components/tag-intelligence-panel';
import { 
  Brain, 
  TrendingUp, 
  Target, 
  Network,
  BarChart3,
  Search,
  Tags,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';

// ---- Types for responses ----
type ContentTypeStat = { type: string; count: number };
type TagAnalyticsItem = {
  tag: string;
  usageCount: number;
  trendingScore: number;
  lastUsed: string;
  contentTypes?: ContentTypeStat[];
  relatedTags?: string[];
};

type RecommendationItem = {
  tag: string;
  score: number;      // 0..1
  reasoning: string;
};

type RecommendationsResponse = {
  recommendations: RecommendationItem[];
};

type ClusterItem = {
  theme: string;
  suggestedParentTag?: string;
  cluster: string[];
};

type ClustersResponse = {
  clusters: ClusterItem[];
};

type TagItem = {
  name: string;
  category: string;
  createdAt: string;
};

export default function TagIntelligenceDashboard() {
  const { user } = useAuth();
  const tier = user?.subscriptionTier || "free";
  const canRecommend = ["reader", "author", "self_publisher", "publisher", "platform_owner"].includes(tier);
  const canCluster = ["publisher", "platform_owner"].includes(tier);
  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedContentType, setSelectedContentType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Get tag analytics
  const { data: analytics, isLoading: analyticsLoading, isError: analyticsError } = useQuery<TagAnalyticsItem[]>({
    queryKey: ['/api/tags/analytics', selectedTimeRange],
    queryFn: async () => {
      const res = await apiRequest('GET', `/api/tags/analytics?timeRange=${selectedTimeRange}`);
      return res.json();
    },
  });

  // Get personalized recommendations
  const { data: recommendations, isLoading: recommendationsLoading } = useQuery<RecommendationsResponse>({
    queryKey: ['/api/tags/recommendations'],
    enabled: canRecommend,
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/tags/recommendations?limit=10');
      return res.json();
    },
  });

  // Get tag clusters
  const { data: clusters, isLoading: clustersLoading } = useQuery<ClustersResponse>({
    queryKey: ['/api/tags/clusters'],
    enabled: canCluster,
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/tags/clusters');
      return tagClusterResponse(await res.json());
    },
  });

  // Get all tags for search
  const { data: allTags, isLoading: tagsLoading, isError: tagsError } = useQuery<TagItem[]>({
    queryKey: ['/api/tags'],
    queryFn: async () => {
      const res = await apiRequest('GET', '/api/tags');
      return tagResponseList(await res.json(), "tags");
    },
  });

  // Safe lists for rendering
  const analyticsList: TagAnalyticsItem[] = analytics ?? [];
  const recs: RecommendationItem[] = recommendations?.recommendations ?? [];
  const clustersList: ClusterItem[] = clusters?.clusters ?? [];
  const allTagsList: TagItem[] = allTags ?? [];

  const filteredTags: TagItem[] =
    allTagsList
      .filter((tag) =>
        tag.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        (selectedContentType === 'all' || tag.category === selectedContentType)
      );

  const getTrendIcon = (trendingScore: number) => {
    if (trendingScore > 10) return <ArrowUpRight className="h-4 w-4 text-green-600" />;
    if (trendingScore < 5) return <ArrowDownRight className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-gray-600" />;
  };

  const getTrendColor = (trendingScore: number) => {
    if (trendingScore > 10) return 'text-green-600';
    if (trendingScore < 5) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Brain className="h-8 w-8 mr-3 text-purple-600" />
            Tag Intelligence Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            AI-powered insights for optimized content tagging and discovery
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Select value={selectedTimeRange} onValueChange={(v) => setSelectedTimeRange(v as typeof selectedTimeRange)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Time Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overview Cards */}
      <p className="text-sm text-muted-foreground">Community-wide tag activity, not personal analytics.</p>
      {(!canRecommend || !canCluster) && <p className="text-sm text-muted-foreground">Some recommendation and clustering tools are not available for this account.</p>}
      {analyticsError && <p role="alert">Tag analytics could not be loaded. Please try again later.</p>}
      {tagsError && <p role="alert">The tag list could not be loaded. Please try again later.</p>}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tags</CardTitle>
            <Tags className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allTagsList.length}</div>
            <p className="text-xs text-muted-foreground">
              Across all content types
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trending Tags</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsList.filter((tag) => tag.trendingScore > 10).length}
            </div>
            <p className="text-xs text-muted-foreground">
              High growth rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tag Clusters</CardTitle>
            <Network className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clustersList.length}</div>
            <p className="text-xs text-muted-foreground">
              Related tag groups
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recommendations</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recs.length}</div>
            <p className="text-xs text-muted-foreground">
              Personalized for you
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="intelligence">AI Intelligence</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="management">Management</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Top Trending Tags */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Top Trending Tags
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : analyticsList.length > 0 ? (
                  <div className="space-y-3">
                    {analyticsList.slice(0, 8).map((tag, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          {getTrendIcon(tag.trendingScore)}
                          <div>
                            <div className="font-medium">{tag.tag}</div>
                            <div className="text-sm text-muted-foreground">
                              {tag.usageCount} uses
                            </div>
                          </div>
                        </div>
                        <div className={`text-right ${getTrendColor(tag.trendingScore)}`}>
                          <div className="font-medium">{Math.round(tag.trendingScore)}</div>
                          <div className="text-xs">trend score</div>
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

            {/* Personalized Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Recommended for You
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recommendationsLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : recs.length > 0 ? (
                  <div className="space-y-3">
                    {recs.slice(0, 8).map((rec, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{rec.tag}</span>
                          <Badge variant="outline">
                            {Math.round(rec.score * 100)}%
                          </Badge>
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
                    No recommendations available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Tag Clusters Overview */}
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
                <div className="grid gap-4 md:grid-cols-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-24 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : clustersList.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {clustersList.slice(0, 6).map((cluster, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">{cluster.theme}</h4>
                        <Badge variant="outline">
                          {cluster.cluster.length} tags
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {cluster.cluster.slice(0, 5).map((tag, tagIndex) => (
                          <Badge
                            key={tagIndex}
                            variant={tag === cluster.suggestedParentTag ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {tag}
                          </Badge>
                        ))}
                        {cluster.cluster.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{cluster.cluster.length - 5} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Network className="h-8 w-8 mx-auto mb-2" />
                  No clusters detected
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Intelligence Tab */}
        <TabsContent value="intelligence" className="space-y-6">
          <TagIntelligencePanel />
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6">
            {/* Analytics Header */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Tag Analytics
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Comprehensive metrics for all tags in the selected time period
                </p>
              </CardHeader>
            </Card>

            {/* Detailed Analytics Table */}
            <Card>
              <CardHeader>
                <CardTitle>Tag Performance Metrics</CardTitle>
                <div className="flex items-center space-x-4">
                  <Select value={selectedContentType} onValueChange={setSelectedContentType}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Content Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="genre">Genre</SelectItem>
                      <SelectItem value="theme">Theme</SelectItem>
                      <SelectItem value="style">Style</SelectItem>
                      <SelectItem value="audience">Audience</SelectItem>
                      <SelectItem value="mood">Mood</SelectItem>
                      <SelectItem value="topic">Topic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                      <div key={i} className="h-16 bg-muted rounded animate-pulse" />
                    ))}
                  </div>
                ) : analyticsList.length > 0 ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-5 gap-4 py-2 px-4 bg-muted rounded-lg text-sm font-medium">
                      <span>Tag</span>
                      <span>Usage Count</span>
                      <span>Trending Score</span>
                      <span>Content Types</span>
                      <span>Related Tags</span>
                    </div>
                    {analyticsList.map((tag, index) => (
                      <div key={index} className="grid grid-cols-5 gap-4 py-3 px-4 border rounded-lg items-center">
                        <div>
                          <div className="font-medium">{tag.tag}</div>
                          <div className="text-xs text-muted-foreground">
                            Last used: {new Date(tag.lastUsed).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium">{tag.usageCount}</div>
                        </div>
                        <div className="text-center">
                          <div className={`font-medium ${getTrendColor(tag.trendingScore)}`}>
                            {Math.round(tag.trendingScore)}
                          </div>
                        </div>
                        <div className="space-y-1">
                          {tag.contentTypes?.slice(0, 2).map((ct, ctIndex) => (
                            <Badge key={ctIndex} variant="outline" className="text-xs">
                              {ct.type} ({ct.count})
                            </Badge>
                          ))}
                        </div>
                        <div className="space-y-1">
                          {tag.relatedTags?.slice(0, 2).map((rt, rtIndex) => (
                            <Badge key={rtIndex} variant="secondary" className="text-xs">
                              {rt}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    No analytics data available
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Management Tab */}
        <TabsContent value="management" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Tags className="h-5 w-5 mr-2" />
                Tag Management
              </CardTitle>
              <div className="flex items-center space-x-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search tags..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedContentType} onValueChange={setSelectedContentType}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by category" />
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
              </div>
            </CardHeader>
            <CardContent>
              {tagsLoading ? (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-16 bg-muted rounded animate-pulse" />
                  ))}
                </div>
              ) : filteredTags.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {filteredTags.map((tag, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{tag.name}</span>
                        <Badge variant="outline">{tag.category}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Created: {new Date(tag.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Search className="h-8 w-8 mx-auto mb-2" />
                  {searchQuery ? 'No tags found matching your search' : 'No tags available'}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
