import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart3, 
  TrendingUp, 
  Network,
  Filter,
  Users,
  BookOpen,
  MessageSquare,
  Image,
  PieChart,
  Calendar,
  Hash,
  Activity,
  Target,
  Zap,
  Brain,
  Globe
} from 'lucide-react';

export default function TagAnalysis() {
  const [selectedTimeRange, setSelectedTimeRange] = useState('30d');
  const [selectedContentType, setSelectedContentType] = useState('all');
  const [selectedMetric, setSelectedMetric] = useState('usage');

  // Get comprehensive tag analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/tags/analytics', selectedTimeRange],
    queryFn: async () => {
      const response = await fetch(`/api/tags/analytics?timeRange=${selectedTimeRange}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch analytics');
      return response.json();
    }
  });

  // Get tag usage metrics
  const { data: usageMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/tags/usage-metrics', selectedTimeRange, selectedContentType],
    queryFn: async () => {
      const response = await fetch(`/api/tags/usage-metrics?timeRange=${selectedTimeRange}&contentType=${selectedContentType}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch usage metrics');
      return response.json();
    }
  });

  // Get tag co-occurrence data
  const { data: coOccurrence, isLoading: coOccurrenceLoading } = useQuery({
    queryKey: ['/api/tags/co-occurrence'],
    queryFn: async () => {
      const response = await fetch('/api/tags/co-occurrence', {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch co-occurrence data');
      return response.json();
    }
  });

  // Build analytics data from API responses or provide defaults
  const sampleData = useMemo(() => {
    const analyticsResponse = analytics as any;
    const usageResponse = usageMetrics as any;
    const coOccurrenceResponse = coOccurrence as any;
    
    // Use API data if available, otherwise provide minimal defaults
    const topTags = analyticsResponse?.topTags || usageResponse?.topTags || [];
    const contentDistribution = analyticsResponse?.contentDistribution || usageResponse?.contentDistribution || [];
    const timelineData = analyticsResponse?.timelineData || usageResponse?.timelineData || [];
    
    return {
      topTags: topTags.length > 0 ? topTags : [
        { name: 'fiction', usage: 0, growth: 0, contentTypes: ['book'] },
        { name: 'non-fiction', usage: 0, growth: 0, contentTypes: ['book'] }
      ],
      contentDistribution: contentDistribution.length > 0 ? contentDistribution : [
        { type: 'book', count: 0, percentage: 0 },
        { type: 'chapter', count: 0, percentage: 0 }
      ],
      timelineData: timelineData.length > 0 ? timelineData : [],
      rareTagsCount: analyticsResponse?.rareTagsCount || 0,
      totalTags: analyticsResponse?.totalTags || usageResponse?.totalTags || 0,
      activeUsers: analyticsResponse?.activeUsers || 0,
      coOccurrenceData: coOccurrenceResponse?.pairs || []
    };
  }, [analytics, usageMetrics, coOccurrence]);

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'book': return <BookOpen className="h-4 w-4" />;
      case 'chapter': return <BookOpen className="h-4 w-4" />;
      case 'quote': return <MessageSquare className="h-4 w-4" />;
      case 'photo_story': return <Image className="h-4 w-4" />;
      default: return <Hash className="h-4 w-4" />;
    }
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 10) return 'text-green-600';
    if (growth < -10) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <Brain className="h-8 w-8 mr-3 text-purple-600" />
            Tag Analysis
          </h1>
          <p className="text-muted-foreground mt-2">
            Comprehensive insights into tag usage patterns and trends
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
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

          <Select value={selectedContentType} onValueChange={setSelectedContentType}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Content Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="book">Books</SelectItem>
              <SelectItem value="chapter">Chapters</SelectItem>
              <SelectItem value="quote">Quotes</SelectItem>
              <SelectItem value="photo_story">Photo Stories</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tags</CardTitle>
            <Hash className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sampleData.totalTags}</div>
            <p className="text-xs text-muted-foreground">
              Active in system
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sampleData.activeUsers}</div>
            <p className="text-xs text-muted-foreground">
              Using tags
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
              {sampleData.topTags.filter(tag => tag.growth > 10).length}
            </div>
            <p className="text-xs text-muted-foreground">
              High growth
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rare Tags</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sampleData.rareTagsCount}</div>
            <p className="text-xs text-muted-foreground">
              Low usage (&lt;5 uses)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Analysis Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="usage">Usage Metrics</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="network">Co-occurrence</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Top Tags by Usage */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Top Tags by Usage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sampleData.topTags.slice(0, 8).map((tag, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center justify-center w-6 h-6 bg-primary/10 rounded text-xs font-medium">
                          {index + 1}
                        </div>
                        <span className="font-medium">{tag.name}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-sm text-muted-foreground">{tag.usage} uses</span>
                        <span className={`text-sm ${getGrowthColor(tag.growth)}`}>
                          {tag.growth > 0 ? '+' : ''}{tag.growth}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Content Type Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PieChart className="h-5 w-5 mr-2" />
                  Content Type Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sampleData.contentDistribution.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getContentTypeIcon(item.type)}
                        <span className="font-medium capitalize">{item.type.replace('_', ' ')}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-sm text-muted-foreground">{item.count} tags</span>
                        <Badge variant="outline">{item.percentage}%</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Usage Metrics Tab */}
        <TabsContent value="usage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Tag Usage Analytics
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Detailed metrics on how tags are being utilized across the platform
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium">Most Active Tags</h4>
                  {sampleData.topTags.slice(0, 5).map((tag, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{tag.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {tag.contentTypes.length} content types
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{tag.usage}</div>
                        <div className="text-xs text-muted-foreground">uses</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Usage by Content Type</h4>
                  {sampleData.contentDistribution.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getContentTypeIcon(item.type)}
                        <span className="font-medium capitalize">{item.type.replace('_', ' ')}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{item.count}</div>
                        <div className="text-xs text-muted-foreground">tagged items</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Tag Usage Trends
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Track how tag usage evolves over time
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Timeline visualization placeholder */}
                <div className="h-64 border-2 border-dashed border-muted rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">Usage Timeline</h3>
                    <p className="text-muted-foreground">
                      Interactive chart showing tag usage over {selectedTimeRange}
                    </p>
                  </div>
                </div>

                {/* Trending tags */}
                <div>
                  <h4 className="font-medium mb-4">Fastest Growing Tags</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    {sampleData.topTags
                      .filter(tag => tag.growth > 0)
                      .sort((a, b) => b.growth - a.growth)
                      .slice(0, 6)
                      .map((tag, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">{tag.name}</div>
                            <div className="text-sm text-muted-foreground">{tag.usage} total uses</div>
                          </div>
                          <Badge className="bg-green-100 text-green-800">
                            +{tag.growth}%
                          </Badge>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Distribution Tab */}
        <TabsContent value="distribution" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="h-5 w-5 mr-2" />
                Tag Distribution Analysis
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Understand how tags are distributed across different dimensions
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="font-medium mb-4">By Usage Frequency</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <span>Heavy use (50+ times)</span>
                      <Badge>{sampleData.topTags.filter(t => t.usage >= 50).length} tags</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <span>Moderate use (10-49 times)</span>
                      <Badge>{sampleData.topTags.filter(t => t.usage >= 10 && t.usage < 50).length} tags</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 border rounded-lg">
                      <span>Light use (1-9 times)</span>
                      <Badge>{sampleData.topTags.filter(t => t.usage < 10).length} tags</Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Content Type Coverage</h4>
                  <div className="space-y-3">
                    {sampleData.contentDistribution.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                        <div className="flex items-center space-x-2">
                          {getContentTypeIcon(item.type)}
                          <span className="capitalize">{item.type.replace('_', ' ')}</span>
                        </div>
                        <Badge variant="outline">{item.percentage}%</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Co-occurrence Network Tab */}
        <TabsContent value="network" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Network className="h-5 w-5 mr-2" />
                Tag Co-occurrence Network
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Visualize relationships between tags that appear together
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Network visualization placeholder */}
                <div className="h-80 border-2 border-dashed border-muted rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Network className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-medium mb-2">Tag Relationship Network</h3>
                    <p className="text-muted-foreground">
                      Interactive network graph showing tag co-occurrence patterns
                    </p>
                  </div>
                </div>

                {/* Common tag pairs */}
                <div>
                  <h4 className="font-medium mb-4">Most Common Tag Combinations</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    {[
                      { tag1: 'fantasy', tag2: 'adventure', strength: 85 },
                      { tag1: 'romance', tag2: 'drama', strength: 72 },
                      { tag1: 'sci-fi', tag2: 'thriller', strength: 68 },
                      { tag1: 'mystery', tag2: 'crime', strength: 61 },
                      { tag1: 'comedy', tag2: 'romance', strength: 55 },
                      { tag1: 'historical', tag2: 'drama', strength: 48 }
                    ].map((pair, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{pair.tag1}</Badge>
                          <span className="text-muted-foreground">+</span>
                          <Badge variant="outline">{pair.tag2}</Badge>
                        </div>
                        <div className="text-sm font-medium">{pair.strength}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}