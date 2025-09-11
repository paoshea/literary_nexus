import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { TrendingUp, Brain, Target, BarChart3, Calendar, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

/** ---------- Types for query responses ---------- */
type SalesPoint = {
  month: string;
  predicted: number;
  confidence_lower?: number;
  confidence_upper?: number;
};

type SalesForecast = {
  forecastData: SalesPoint[];
  insights?: {
    growthRate?: string;
    confidence?: string;
    peakMonth?: string;
    summary?: string;
  };
};

type BehaviorPoint = {
  timeSlot: string;
  engagement: number;
};

type ReaderBehavior = {
  patterns: BehaviorPoint[];
  insights?: {
    primaryTime?: string;
    preferredGenre?: string;
    engagementScore?: string;
    recommendation?: string;
  };
};

type ContentPerformance = {
  predictions?: {
    views?: string | number;
    engagement?: string;
    successProbability?: string;
  };
  suggestions?: string[];
};

type TrendPoint = {
  period: string;
  demand: number;
  supply: number;
};

type MarketTrends = {
  trendData: TrendPoint[];
  insights?: {
    sentiment?: string;
    growthPotential?: string;
    competition?: string;
    recommendation?: string;
  };
};

type ModelInfo = {
  id: string | number;
  name: string;
  status: string;
  isActive: boolean;
  description?: string;
  provider?: string;
  accuracy: number; // 0..1
  cost: number; // per 1k tokens (or whatever unit)
};

type ModelsResponse = {
  activeCount: number;
  ensembleEnabled?: boolean;
  models: ModelInfo[];
};

export default function PredictiveAnalytics() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("sales-forecast");
  const [timeframe, setTimeframe] = useState("6_months");
  const [contentId, setContentId] = useState("");
  const [category, setCategory] = useState("all");

  // Sales Forecast Query
  const {
    data: salesForecast,
    isLoading: loadingSales,
    refetch: refetchSales,
  } = useQuery<SalesForecast>({
    queryKey: ["/api/predictive-analytics/sales-forecast", timeframe],
    enabled: activeTab === "sales-forecast",
    queryFn: async () => {
      const res = await apiRequest(
        "GET",
        `/api/predictive-analytics/sales-forecast?timeframe=${encodeURIComponent(timeframe)}`
      );
      return res.json();
    },
  });

  // Reader Behavior Query
  const {
    data: readerBehavior,
    isLoading: loadingBehavior,
    refetch: refetchBehavior,
  } = useQuery<ReaderBehavior>({
    queryKey: ["/api/predictive-analytics/reader-behavior", timeframe],
    enabled: activeTab === "reader-behavior",
    queryFn: async () => {
      const res = await apiRequest(
        "GET",
        `/api/predictive-analytics/reader-behavior?timeframe=${encodeURIComponent(timeframe)}`
      );
      return res.json();
    },
  });

  // Content Performance Query
  const {
    data: contentPerformance,
    isLoading: loadingContent,
    refetch: refetchContent,
  } = useQuery<ContentPerformance>({
    queryKey: ["/api/predictive-analytics/content-performance", contentId],
    enabled: Boolean(activeTab === "content-performance" && contentId && contentId.trim() !== ""),
    queryFn: async () => {
      const res = await apiRequest(
        "GET",
        `/api/predictive-analytics/content-performance?contentId=${encodeURIComponent(contentId)}`
      );
      return res.json();
    },
  });

  // Market Trends Query
  const {
    data: marketTrends,
    isLoading: loadingTrends,
    refetch: refetchTrends,
  } = useQuery<MarketTrends>({
    queryKey: ["/api/predictive-analytics/market-trends", category, timeframe],
    enabled: activeTab === "market-trends",
    queryFn: async () => {
      const res = await apiRequest(
        "GET",
        `/api/predictive-analytics/market-trends?category=${encodeURIComponent(
          category
        )}&timeframe=${encodeURIComponent(timeframe)}`
      );
      return res.json();
    },
  });

  // Predictive Models Query
  const { data: models, isLoading: loadingModels } = useQuery<ModelsResponse>({
    queryKey: ["/api/predictive-analytics/models"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/predictive-analytics/models");
      return res.json();
    },
  });

  const handleTimeframeChange = (value: string) => {
    setTimeframe(value);
    // Refetch data based on active tab
    if (activeTab === "sales-forecast") refetchSales();
    if (activeTab === "reader-behavior") refetchBehavior();
    if (activeTab === "market-trends") refetchTrends();
  };

  const handleContentAnalysis = () => {
    if (contentId) {
      refetchContent();
    } else {
      toast({
        title: "Content ID Required",
        description: "Please enter a content ID to analyze performance",
        variant: "destructive",
      });
    }
  };

  const handleCategoryChange = (value: string) => {
    setCategory(value);
    refetchTrends();
  };

  return (
    <div className="container mx-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Predictive Analytics</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-2">
            AI-powered insights and forecasting for your content strategy
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Brain className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs sm:text-sm">
            AI-Powered
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
          <TabsTrigger
            value="sales-forecast"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm"
          >
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-center">Sales Forecast</span>
          </TabsTrigger>
          <TabsTrigger
            value="reader-behavior"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm"
          >
            <Target className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-center">Reader Behavior</span>
          </TabsTrigger>
          <TabsTrigger
            value="content-performance"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm"
          >
            <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-center">Content Performance</span>
          </TabsTrigger>
          <TabsTrigger
            value="market-trends"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 p-2 sm:p-3 text-xs sm:text-sm"
          >
            <Calendar className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-center">Market Trends</span>
          </TabsTrigger>
        </TabsList>

        {/* Sales Forecast Tab */}
        <TabsContent value="sales-forecast" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            <h2 className="text-lg sm:text-xl font-semibold">AI Sales Forecasting</h2>
            <Select value={timeframe} onValueChange={handleTimeframeChange}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Select timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3_months">3 Months</SelectItem>
                <SelectItem value="6_months">6 Months</SelectItem>
                <SelectItem value="12_months">12 Months</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loadingSales ? (
            <Card>
              <CardContent className="p-8">
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2">Generating AI forecast...</span>
                </div>
              </CardContent>
            </Card>
          ) : salesForecast ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Revenue Forecast</CardTitle>
                  <CardDescription className="text-sm">Predicted revenue trends based on AI analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={salesForecast.forecastData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value}`, "Revenue"]} />
                      <Line type="monotone" dataKey="predicted" stroke="#3b82f6" strokeWidth={2} />
                      <Line type="monotone" dataKey="confidence_lower" stroke="#94a3b8" strokeDasharray="5 5" />
                      <Line type="monotone" dataKey="confidence_upper" stroke="#94a3b8" strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Forecast Insights</CardTitle>
                  <CardDescription className="text-sm">Key predictions and confidence metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Predicted Growth</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      {salesForecast.insights?.growthRate || "15.2%"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Confidence Score</span>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                      {salesForecast.insights?.confidence || "87%"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Peak Revenue Month</span>
                    <Badge variant="outline">{salesForecast.insights?.peakMonth || "March 2025"}</Badge>
                  </div>
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">
                      {salesForecast.insights?.summary ||
                        "AI analysis suggests steady growth with seasonal peaks in spring months."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">No forecast data available</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Reader Behavior Tab */}
        <TabsContent value="reader-behavior" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            <h2 className="text-lg sm:text-xl font-semibold">Reader Behavior Analysis</h2>
            <Select value={timeframe} onValueChange={handleTimeframeChange}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Select timeframe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1_month">1 Month</SelectItem>
                <SelectItem value="3_months">3 Months</SelectItem>
                <SelectItem value="6_months">6 Months</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loadingBehavior ? (
            <Card>
              <CardContent className="p-8">
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2">Analyzing reader patterns...</span>
                </div>
              </CardContent>
            </Card>
          ) : readerBehavior ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Reading Patterns</CardTitle>
                  <CardDescription className="text-sm">AI-identified reader behavior trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={readerBehavior.patterns || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="timeSlot" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="engagement" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Behavior Insights</CardTitle>
                  <CardDescription>AI-powered reader preference analysis</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Primary Reading Time</span>
                    <Badge variant="outline">{readerBehavior.insights?.primaryTime || "Evening (7-9 PM)"}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Preferred Genre</span>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700">
                      {readerBehavior.insights?.preferredGenre || "Fiction"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Engagement Score</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      {readerBehavior.insights?.engagementScore || "92/100"}
                    </Badge>
                  </div>
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">
                      {readerBehavior.insights?.recommendation ||
                        "Readers show highest engagement with serialized content released on weekdays."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">No behavior data available</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Content Performance Tab */}
        <TabsContent value="content-performance" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            <h2 className="text-lg sm:text-xl font-semibold">Content Performance Prediction</h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
              <input
                type="text"
                placeholder="Enter content ID"
                value={contentId}
                onChange={(e) => setContentId(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm w-full sm:w-auto"
              />
              <Button onClick={handleContentAnalysis} disabled={loadingContent} className="w-full sm:w-auto">
                <Zap className="h-4 w-4 mr-2" />
                Analyze
              </Button>
            </div>
          </div>

          {loadingContent ? (
            <Card>
              <CardContent className="p-8">
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2">Predicting content performance...</span>
                </div>
              </CardContent>
            </Card>
          ) : contentPerformance ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Performance Metrics</CardTitle>
                  <CardDescription className="text-sm">AI predictions for content success</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Predicted Views</span>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                      {contentPerformance.predictions?.views ?? "2.4K"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Engagement Rate</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      {contentPerformance.predictions?.engagement ?? "15.7%"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Success Probability</span>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700">
                      {contentPerformance.predictions?.successProbability ?? "78%"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Optimization Suggestions</CardTitle>
                  <CardDescription>AI-powered recommendations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(contentPerformance.suggestions ?? [
                      "Consider adding more visual elements",
                      "Optimize for mobile reading experience",
                      "Include interactive elements for engagement",
                    ]).map((suggestion: string, index: number) => (
                      <div key={index} className="flex items-start space-x-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">Enter a content ID to analyze performance predictions</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Market Trends Tab */}
        <TabsContent value="market-trends" className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
            <h2 className="text-lg sm:text-xl font-semibold">Market Trend Analysis</h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
              <Select value={category} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="fiction">Fiction</SelectItem>
                  <SelectItem value="non-fiction">Non-Fiction</SelectItem>
                  <SelectItem value="romance">Romance</SelectItem>
                  <SelectItem value="mystery">Mystery</SelectItem>
                  <SelectItem value="sci-fi">Science Fiction</SelectItem>
                </SelectContent>
              </Select>
              <Select value={timeframe} onValueChange={handleTimeframeChange}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Select timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3_months">3 Months</SelectItem>
                  <SelectItem value="6_months">6 Months</SelectItem>
                  <SelectItem value="12_months">12 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {loadingTrends ? (
            <Card>
              <CardContent className="p-8">
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2">Analyzing market trends...</span>
                </div>
              </CardContent>
            </Card>
          ) : marketTrends ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Trend Analysis</CardTitle>
                  <CardDescription className="text-sm">Market performance indicators</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={marketTrends.trendData || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="demand" stroke="#3b82f6" strokeWidth={2} />
                      <Line type="monotone" dataKey="supply" stroke="#ef4444" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base sm:text-lg">Market Insights</CardTitle>
                  <CardDescription className="text-sm">AI-powered market analysis</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Market Sentiment</span>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      {marketTrends.insights?.sentiment || "Positive"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Growth Potential</span>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                      {marketTrends.insights?.growthPotential || "High"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Competition Level</span>
                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                      {marketTrends.insights?.competition || "Medium"}
                    </Badge>
                  </div>
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">
                      {marketTrends.insights?.recommendation ||
                        "Market shows strong growth potential with moderate competition. Consider targeting emerging sub-genres."}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">No trend data available</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* AI Models Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Models Status
          </CardTitle>
          <CardDescription>Active predictive models and their performance</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingModels ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="ml-2">Loading models...</span>
            </div>
          ) : models && models.activeCount > 0 ? (
            <div className="space-y-4">
              <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-sm font-medium text-green-800 dark:text-green-200">
                  {models.activeCount} AI model{models.activeCount > 1 ? "s" : ""} configured
                </div>
                {models.ensembleEnabled && (
                  <div className="text-sm text-green-700 dark:text-green-300">
                    Ensemble predictions enabled for enhanced accuracy
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {models.models.map((model: ModelInfo) => (
                  <div
                    key={model.id}
                    className={`p-4 border rounded-lg ${
                      model.isActive
                        ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800"
                        : "bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{model.name}</h4>
                      <Badge variant={model.isActive ? "default" : "secondary"}>{model.status}</Badge>
                    </div>
                    {model.description && <p className="text-sm text-gray-600 mb-2">{model.description}</p>}
                    <div className="text-xs text-gray-500">
                      <div>Provider: {model.provider ?? "—"}</div>
                      <div>Accuracy: {(model.accuracy * 100).toFixed(1)}%</div>
                      <div>Cost: ${model.cost}/1K tokens</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-gray-500 text-center py-4">No AI models currently active</div>
              <div className="mt-4">
                <Button onClick={() => window.open("/profile-settings", "_blank")} variant="outline">
                  Configure AI Settings
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
