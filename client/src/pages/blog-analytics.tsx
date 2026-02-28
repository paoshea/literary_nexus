import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  Eye, 
  MousePointer, 
  Clock, 
  Share, 
  MessageCircle,
  TrendingUp,
  Calendar,
  Globe,
  Users,
  Download,
  ExternalLink
} from "lucide-react";

interface BlogAnalytics {
  id: string;
  title: string;
  url: string;
  publishedDate: string;
  views: number;
  uniqueVisitors: number;
  averageReadTime: string;
  shares: number;
  comments: number;
  clickThroughRate: number;
  topReferrers: Array<{ source: string; visits: number }>;
  viewsOverTime: Array<{ date: string; views: number }>;
  geographicData: Array<{ country: string; visitors: number }>;
}

const mockAnalytics: BlogAnalytics[] = [
  {
    id: "1",
    title: "Portugal Travel Journal",
    url: "bookbridge.app/demo-user/portugal-travel-journal",
    publishedDate: "2024-05-20",
    views: 1247,
    uniqueVisitors: 892,
    averageReadTime: "4m 32s",
    shares: 67,
    comments: 23,
    clickThroughRate: 12.5,
    topReferrers: [
      { source: "Instagram", visits: 345 },
      { source: "Twitter", visits: 234 },
      { source: "Direct", visits: 189 },
      { source: "Facebook", visits: 124 }
    ],
    viewsOverTime: [
      { date: "2024-05-20", views: 89 },
      { date: "2024-05-21", views: 156 },
      { date: "2024-05-22", views: 234 },
      { date: "2024-05-23", views: 198 },
      { date: "2024-05-24", views: 267 },
      { date: "2024-05-25", views: 303 }
    ],
    geographicData: [
      { country: "United States", visitors: 234 },
      { country: "Portugal", visitors: 189 },
      { country: "United Kingdom", visitors: 156 },
      { country: "Germany", visitors: 123 },
      { country: "Spain", visitors: 98 }
    ]
  },
  {
    id: "2",
    title: "Hiking Adventures 2024",
    url: "bookbridge.app/demo-user/hiking-adventures-2024",
    publishedDate: "2024-05-15",
    views: 834,
    uniqueVisitors: 623,
    averageReadTime: "3m 45s",
    shares: 42,
    comments: 18,
    clickThroughRate: 8.9,
    topReferrers: [
      { source: "Google", visits: 234 },
      { source: "Direct", visits: 198 },
      { source: "Instagram", visits: 156 },
      { source: "Reddit", visits: 89 }
    ],
    viewsOverTime: [
      { date: "2024-05-15", views: 67 },
      { date: "2024-05-16", views: 123 },
      { date: "2024-05-17", views: 189 },
      { date: "2024-05-18", views: 156 },
      { date: "2024-05-19", views: 178 },
      { date: "2024-05-20", views: 121 }
    ],
    geographicData: [
      { country: "United States", visitors: 189 },
      { country: "Canada", visitors: 134 },
      { country: "United Kingdom", visitors: 98 },
      { country: "Australia", visitors: 87 },
      { country: "Germany", visitors: 65 }
    ]
  }
];

export default function BlogAnalytics() {
  const { data: rawPosts = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/journal/blog-posts']
  });

  const analyticsData: BlogAnalytics[] = useMemo(() => {
    if (rawPosts.length === 0) return mockAnalytics;
    return rawPosts.map((p: any) => ({
      id: String(p.id),
      title: p.title,
      url: `bookbridge.app/blog/${p.slug || p.id}`,
      publishedDate: p.published_at || p.publishedAt || p.created_at,
      views: p.views || 0,
      uniqueVisitors: p.unique_visitors || p.uniqueVisitors || 0,
      averageReadTime: "—",
      shares: p.shares || 0,
      comments: p.comments || 0,
      clickThroughRate: 0,
      topReferrers: [],
      viewsOverTime: [],
      geographicData: []
    }));
  }, [rawPosts]);

  const [selectedBlog, setSelectedBlog] = useState<BlogAnalytics | null>(null);
  const activeBlog = selectedBlog || analyticsData[0] || mockAnalytics[0];
  
  const totalViews = analyticsData.reduce((sum, blog) => sum + blog.views, 0);
  const totalShares = analyticsData.reduce((sum, blog) => sum + blog.shares, 0);
  const averageCTR = analyticsData.length > 0
    ? analyticsData.reduce((sum, blog) => sum + blog.clickThroughRate, 0) / analyticsData.length
    : 0;

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Blog Analytics
        </h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
          Track performance and engagement for your published journal blogs
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center">
              <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mr-3" />
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-lg sm:text-2xl font-bold">{totalViews.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center">
              <Share className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 mr-3" />
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Total Shares</p>
                <p className="text-lg sm:text-2xl font-bold">{totalShares}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center">
              <Globe className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 mr-3" />
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Published Blogs</p>
                <p className="text-lg sm:text-2xl font-bold">{analyticsData.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center">
              <MousePointer className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 mr-3" />
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600">Avg. CTR</p>
                <p className="text-lg sm:text-2xl font-bold">{averageCTR.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {/* Blog List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Published Blogs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {analyticsData.map((blog) => (
                <div
                  key={blog.id}
                  className={`p-3 sm:p-4 border rounded-lg cursor-pointer transition-colors ${
                    activeBlog.id === blog.id
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedBlog(blog)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-medium text-sm sm:text-base line-clamp-2">{blog.title}</h3>
                    <Badge variant="outline" className="ml-2 text-xs">
                      {blog.views} views
                    </Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-500 mb-2">
                    Published {new Date(blog.publishedDate).toLocaleDateString()}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>{blog.uniqueVisitors} visitors</span>
                    <span>{blog.shares} shares</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Detailed Analytics */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-lg sm:text-xl">Analytics for "{activeBlog.title}"</span>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open(`https://${activeBlog.url}`, '_blank')}
                  >
                    <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                    <span className="text-xs sm:text-sm">View Blog</span>
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                    <span className="text-xs sm:text-sm">Export</span>
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
                  <TabsTrigger value="overview" className="text-xs sm:text-sm py-2">Overview</TabsTrigger>
                  <TabsTrigger value="traffic" className="text-xs sm:text-sm py-2">Traffic</TabsTrigger>
                  <TabsTrigger value="engagement" className="text-xs sm:text-sm py-2">Engagement</TabsTrigger>
                  <TabsTrigger value="geography" className="text-xs sm:text-sm py-2">Geography</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Eye className="w-4 h-4 text-blue-600 mr-2" />
                        <span className="text-sm font-medium">Total Views</span>
                      </div>
                      <p className="text-2xl font-bold">{activeBlog.views.toLocaleString()}</p>
                      <p className="text-xs text-gray-600 mt-1">+12% from last period</p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Users className="w-4 h-4 text-green-600 mr-2" />
                        <span className="text-sm font-medium">Unique Visitors</span>
                      </div>
                      <p className="text-2xl font-bold">{activeBlog.uniqueVisitors.toLocaleString()}</p>
                      <p className="text-xs text-gray-600 mt-1">{((activeBlog.uniqueVisitors / activeBlog.views) * 100).toFixed(1)}% of total views</p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Clock className="w-4 h-4 text-purple-600 mr-2" />
                        <span className="text-sm font-medium">Avg. Read Time</span>
                      </div>
                      <p className="text-2xl font-bold">{activeBlog.averageReadTime}</p>
                      <p className="text-xs text-gray-600 mt-1">High engagement rate</p>
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h4 className="text-sm font-medium mb-3">Views Over Time</h4>
                    <div className="space-y-2">
                      {activeBlog.viewsOverTime.slice(-7).map((day, index) => (
                        <div key={day.date} className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">
                            {new Date(day.date).toLocaleDateString()}
                          </span>
                          <div className="flex items-center">
                            <div 
                              className="h-2 bg-blue-500 rounded mr-2"
                              style={{ width: `${(day.views / Math.max(...activeBlog.viewsOverTime.map(d => d.views))) * 100}px` }}
                            />
                            <span className="text-xs font-medium">{day.views}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="traffic" className="mt-4 space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="text-sm font-medium mb-3">Top Referrers</h4>
                    <div className="space-y-3">
                      {activeBlog.topReferrers.map((referrer, index) => (
                        <div key={referrer.source} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-6 h-6 bg-gray-200 rounded mr-3 flex items-center justify-center">
                              <span className="text-xs font-bold">{index + 1}</span>
                            </div>
                            <span className="text-sm">{referrer.source}</span>
                          </div>
                          <div className="flex items-center">
                            <div 
                              className="h-2 bg-green-500 rounded mr-2"
                              style={{ width: `${(referrer.visits / Math.max(...activeBlog.topReferrers.map(r => r.visits))) * 80}px` }}
                            />
                            <span className="text-sm font-medium">{referrer.visits}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <h4 className="text-sm font-medium mb-2">Click-through Rate</h4>
                      <p className="text-2xl font-bold text-blue-600">{activeBlog.clickThroughRate}%</p>
                      <p className="text-xs text-gray-600 mt-1">Above average performance</p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <h4 className="text-sm font-medium mb-2">Bounce Rate</h4>
                      <p className="text-2xl font-bold text-orange-600">32%</p>
                      <p className="text-xs text-gray-600 mt-1">Good retention rate</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="engagement" className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center mb-2">
                        <Share className="w-4 h-4 text-blue-600 mr-2" />
                        <span className="text-sm font-medium">Shares</span>
                      </div>
                      <p className="text-2xl font-bold">{activeBlog.shares}</p>
                      <p className="text-xs text-gray-600 mt-1">+8% this week</p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center mb-2">
                        <MessageCircle className="w-4 h-4 text-green-600 mr-2" />
                        <span className="text-sm font-medium">Comments</span>
                      </div>
                      <p className="text-2xl font-bold">{activeBlog.comments}</p>
                      <p className="text-xs text-gray-600 mt-1">High engagement</p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center mb-2">
                        <TrendingUp className="w-4 h-4 text-purple-600 mr-2" />
                        <span className="text-sm font-medium">Engagement Rate</span>
                      </div>
                      <p className="text-2xl font-bold">7.2%</p>
                      <p className="text-xs text-gray-600 mt-1">Excellent performance</p>
                    </div>
                  </div>

                  <div className="p-4 border rounded-lg">
                    <h4 className="text-sm font-medium mb-3">Social Media Performance</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Instagram shares</span>
                        <span className="text-sm font-medium">24</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Twitter shares</span>
                        <span className="text-sm font-medium">18</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Facebook shares</span>
                        <span className="text-sm font-medium">15</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">LinkedIn shares</span>
                        <span className="text-sm font-medium">10</span>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="geography" className="mt-4 space-y-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="text-sm font-medium mb-3">Visitors by Country</h4>
                    <div className="space-y-3">
                      {activeBlog.geographicData.map((country, index) => (
                        <div key={country.country} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-6 h-6 bg-gray-200 rounded mr-3 flex items-center justify-center">
                              <span className="text-xs font-bold">{index + 1}</span>
                            </div>
                            <span className="text-sm">{country.country}</span>
                          </div>
                          <div className="flex items-center">
                            <div 
                              className="h-2 bg-purple-500 rounded mr-2"
                              style={{ width: `${(country.visitors / Math.max(...activeBlog.geographicData.map(c => c.visitors))) * 80}px` }}
                            />
                            <span className="text-sm font-medium">{country.visitors}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <h4 className="text-sm font-medium mb-2">Top Region</h4>
                      <p className="text-lg font-bold">{activeBlog.geographicData[0].country}</p>
                      <p className="text-xs text-gray-600 mt-1">{((activeBlog.geographicData[0].visitors / activeBlog.uniqueVisitors) * 100).toFixed(1)}% of total visitors</p>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <h4 className="text-sm font-medium mb-2">International Reach</h4>
                      <p className="text-lg font-bold">{activeBlog.geographicData.length} countries</p>
                      <p className="text-xs text-gray-600 mt-1">Global audience reach</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}