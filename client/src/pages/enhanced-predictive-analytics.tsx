import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  LineChart as LineChartIcon, 
  Brain,
  Target,
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Cpu,
  Database,
  TrendingUpIcon,
  Shield,
  Award,
  Sparkles,
  Layers,
  GitBranch,
  Download,
  FileText,
  Code
} from 'lucide-react';

const CHART_COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'];

/* ---------- Types to fix TS errors ---------- */

interface SimpleAnalyticsData {
  predictions?: Partial<Record<'revenue' | 'users' | 'engagement' | 'churn' | 'ltv' | string, number>>;
  growth?: Partial<Record<'revenue' | 'users' | 'engagement' | 'churn' | 'ltv' | string, number>>;
  confidence?: Partial<Record<'revenue' | 'users' | 'engagement' | 'churn' | 'ltv' | string, number>>;
}

interface ValidationData {
  updated: string;   // ISO date string
  accuracy: number;  // 0..1
}

interface ModelInfo {
  id: string | number;
  name: string;
  status: string;
  isActive: boolean;
  description?: string;
  provider?: string;
  accuracy: number; // 0..1
  cost: number;     // cost per 1K tokens
  lastUsed?: string;
}

interface ModelsData {
  activeCount: number;
  ensembleEnabled?: boolean;
  models: ModelInfo[];
}

interface PerformanceModelRow {
  name: string;
  version: string;
  accuracy: number; // 0..1
  f1Score: number;  // 0..1
  dataPoints: number;
}

interface PerformanceData {
  ensemble: {
    averageAccuracy: number;   // 0..1
    weightedAccuracy: number;  // 0..1
    consensusStrength: number; // 0..1
    disagreementRate: number;  // 0..1
  };
  models: PerformanceModelRow[];
}

export default function EnhancedPredictiveAnalytics() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [selectedTimeframe, setSelectedTimeframe] = useState('3months');
  const [selectedModel, setSelectedModel] = useState('enhanced');
  const [enhancedPrediction, setEnhancedPrediction] = useState<any>(null);
  const [modelPerformance, setModelPerformance] = useState<PerformanceData | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch predictive analytics data
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery<SimpleAnalyticsData>({
    queryKey: ['/api/predictive-analytics', selectedTimeframe, selectedMetric],
    enabled: isAuthenticated,
  });

  // Fetch AI models data
  const { data: modelsData, isLoading: modelsLoading } = useQuery<ModelsData>({
    queryKey: ['/api/predictive-analytics/models'],
    enabled: isAuthenticated,
  });


  // Fetch model performance data
  const { data: performanceData, isLoading: performanceLoading } = useQuery<PerformanceData>({
    queryKey: ['/api/predictive-analytics/performance'],
    enabled: isAuthenticated,
  });

  // Fetch validation data
  const { data: validationData, isLoading: validationLoading } = useQuery<ValidationData>({
    queryKey: ['/api/predictive-analytics/validation'],
    enabled: isAuthenticated,
  });

  // Enhanced prediction mutation
  const enhancedPredictionMutation = useMutation({
    mutationFn: async (params: { type: string; timeframe: string }) => {
      try {
        const response = await fetch('/api/predictive-analytics/generate', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(params)
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
          throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return data;
      } catch (error) {
        throw error;
      }
    },
    onSuccess: (data) => {
      if (data && data.type && data.prediction) {
        setEnhancedPrediction(data);
        toast({ title: "Forecast Generated", description: "AI-powered prediction completed successfully with comprehensive insights." });
      } else {
        toast({ title: "Generation Failed", description: "Received invalid prediction data. Please try again.", variant: "destructive" });
      }
    },
    onError: (error: any) => {
      console.error('Prediction generation error:', error);
      const errorMessage = error?.message || error?.toString() || "Unknown error occurred";
      toast({ title: "Generation Failed", description: `Unable to generate prediction: ${errorMessage}`, variant: "destructive" });
    }
  });

  // Seed data mutation
  const seedDataMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/predictive-analytics/seed-comprehensive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || `HTTP error! status: ${response.status}`);
      }

      return result;
    },
    onSuccess: () => {
      toast({ 
        title: "Analytics data seeded", 
        description: "Successfully generated comprehensive platform analytics data with 450 users, 1,247 books, and $18,750 revenue metrics." 
      });

      // Refresh predictions after seeding
      queryClient.invalidateQueries({ queryKey: ['/api/predictive-analytics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/predictive-analytics/validation'] });
      queryClient.invalidateQueries({ queryKey: ['/api/predictive-analytics/performance'] });
    },
    onError: (error: any) => {
      console.error('Seeding error:', error);
      toast({ 
        title: "Seeding failed", 
        description: `Failed to seed analytics data: ${error.message}`, 
        variant: "destructive" 
      });
    }
  });

  // Load enhanced prediction on component mount
  useEffect(() => {
    if (isAuthenticated && selectedModel === 'enhanced' && !enhancedPrediction && !enhancedPredictionMutation.isPending) {
      const timer = setTimeout(() => {
        enhancedPredictionMutation.mutate({
          type: selectedMetric,
          timeframe: selectedTimeframe
        });
      }, 1000); // Delay to ensure all data is loaded

      return () => clearTimeout(timer);
    }
  }, [selectedMetric, selectedTimeframe, selectedModel, isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  // Update performance data
  useEffect(() => {
    if (performanceData) {
      setModelPerformance(performanceData);
    }
  }, [performanceData]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Brain className="w-8 h-8 mx-auto mb-4 animate-pulse text-primary" />
          <p>Loading Enhanced Predictive Analytics...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
            <p className="text-muted-foreground">Please log in to access predictive analytics.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-literary px-4 sm:px-6 py-4 sm:py-8 pt-20 sm:pt-16">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* Enhanced Header with Literary Glassmorphic Styling */}
        <div className="glass-card p-6 sm:p-8 content-reveal">
          <div className="flex flex-col space-y-4 lg:flex-row lg:justify-between lg:items-center lg:space-y-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="glass-widget p-2 rounded-lg">
                  <Brain className="h-6 w-6 text-amber-600" />
                </div>
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-amber">
                  Predictive Analytics Module
                </h1>
              </div>
              <p className="font-body text-sm sm:text-base text-text-primary/70 max-w-2xl">
                AI-powered machine learning forecasting with comprehensive validation and ensemble predictions
              </p>
            </div>
          </div>
        </div>

        {/* Controls - Mobile First Design with Glass Styling */}
        <div className="glass-widget p-4 content-reveal">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger className="glass-input h-10 text-xs sm:text-sm touch-target">
                <SelectValue placeholder="Select model" />
              </SelectTrigger>
              <SelectContent className="glass-card border-amber-200/30">
                <SelectItem value="enhanced">Enhanced ML</SelectItem>
                <SelectItem value="simple">Simple Analytics</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="glass-input h-10 text-xs sm:text-sm touch-target">
                <SelectValue placeholder="Select metric" />
              </SelectTrigger>
              <SelectContent className="glass-card border-amber-200/30">
                <SelectItem value="revenue">Revenue Forecast</SelectItem>
                <SelectItem value="users">User Growth</SelectItem>
              <SelectItem value="engagement">Engagement Metrics</SelectItem>
              <SelectItem value="churn">Churn Prediction</SelectItem>
              <SelectItem value="ltv">Customer LTV</SelectItem>
            </SelectContent>
          </Select>

            <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
              <SelectTrigger className="glass-input h-10 text-xs sm:text-sm touch-target">
                <SelectValue placeholder="Select timeframe" />
              </SelectTrigger>
              <SelectContent className="glass-card border-amber-200/30">
                <SelectItem value="1week">1 Week</SelectItem>
                <SelectItem value="1month">1 Month</SelectItem>
                <SelectItem value="3months">3 Months</SelectItem>
                <SelectItem value="6months">6 Months</SelectItem>
                <SelectItem value="1year">1 Year</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              className="glass-button h-10 text-xs sm:text-sm touch-target"
              onClick={() => {
                if (selectedModel === 'enhanced') {
                  enhancedPredictionMutation.mutate({ type: selectedMetric, timeframe: selectedTimeframe });
                } else {
                  queryClient.invalidateQueries({ queryKey: ['/api/predictive-analytics'] });
                }
              }}
              disabled={analyticsLoading || enhancedPredictionMutation.isPending}
            >
              <Brain className="w-4 h-4 mr-2" />
              {enhancedPredictionMutation.isPending ? 'Generating...' : 'Generate Forecast'}
            </Button>

            <Button 
              className="glass-button h-10 text-xs sm:text-sm touch-target"
              onClick={() => seedDataMutation.mutate()}
              disabled={seedDataMutation.isPending}
              variant="outline"
            >
              <Database className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">{seedDataMutation.isPending ? 'Seeding...' : 'Seed Test Data'}</span>
              <span className="sm:hidden">{seedDataMutation.isPending ? 'Seeding...' : 'Seed'}</span>
            </Button>
          </div>
        </div>

        {/* Enhanced Tabs with Glassmorphic Styling */}
        <Tabs defaultValue="predictions" className="space-y-6 sm:space-y-8">
          <TabsList className="glass-card grid w-full grid-cols-5 h-auto p-1">
            <TabsTrigger value="predictions" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
              Predictions
            </TabsTrigger>
            <TabsTrigger value="ml-insights" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
              ML Insights
            </TabsTrigger>
            <TabsTrigger value="validation" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
              Validation
            </TabsTrigger>
            <TabsTrigger value="models" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
              Models
            </TabsTrigger>
            <TabsTrigger value="trends" className="glass-button font-body text-xs sm:text-sm px-2 sm:px-4 py-3 touch-target">
              Trends
            </TabsTrigger>
          </TabsList>

        <TabsContent value="predictions" className="space-y-4 sm:space-y-6">
          {enhancedPredictionMutation.isPending && (
            <Card className="text-center py-12">
              <CardContent>
                <Brain className="w-16 h-16 mx-auto mb-4 animate-pulse text-primary" />
                <h3 className="text-lg font-semibold mb-2">Generating Prediction...</h3>
                <p className="text-muted-foreground">
                  AI models are analyzing data to create your forecast
                </p>
              </CardContent>
            </Card>
          )}

          {!enhancedPrediction && !enhancedPredictionMutation.isPending && (
            <Card className="text-center py-12 border-dashed">
              <CardContent>
                <Brain className="w-16 h-16 mx-auto mb-4 text-primary animate-pulse" />
                <h3 className="text-lg font-semibold mb-2">Ready to Generate Forecast</h3>
                <p className="text-muted-foreground mb-6">
                  Click below to generate AI-powered predictions using machine learning models
                </p>
                <Button
                  onClick={() => enhancedPredictionMutation.mutate({ type: selectedMetric, timeframe: selectedTimeframe })}
                  disabled={analyticsLoading || enhancedPredictionMutation.isPending}
                  size="lg"
                  className="bg-primary hover:bg-primary/90"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate AI Forecast
                </Button>
              </CardContent>
            </Card>
          )}

          {selectedModel === 'enhanced' && enhancedPrediction ? (
            <div className="space-y-6 sm:space-y-8">
              {/* Enhanced Prediction Overview with Glassmorphic Cards */}
              <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-4">
                <div className="glass-widget p-6 content-reveal hover:glass-hover-effect transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="glass-widget-icon p-2 rounded-lg bg-blue-50/50">
                      <Sparkles className="h-5 w-5 text-blue-600" />
                    </div>
                    <Badge variant="secondary" className="glass-badge">ML</Badge>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-semibold text-primary-amber">ML Prediction</h3>
                    <div className="text-3xl font-bold text-text-primary">
                      {selectedMetric === 'revenue' ? '$' : ''}
                      {enhancedPrediction.prediction?.value?.toLocaleString() || 'N/A'}
                      {selectedMetric === 'users' ? ' users' : selectedMetric === 'revenue' ? '' : ''}
                    </div>
                    <div className="flex items-center space-x-2 pt-1">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <span className="font-body text-sm text-text-primary/60">
                        {enhancedPrediction.prediction?.seasonality?.trend} trend
                      </span>
                    </div>
                    <Progress value={(enhancedPrediction.confidence?.overall || 0) * 100} className="w-full mt-2" />
                    <div className="text-xs text-text-primary/50">
                      {Math.round((enhancedPrediction.confidence?.overall || 0) * 100)}% confidence
                    </div>
                  </div>
                </div>

                <div className="glass-widget p-6 content-reveal hover:glass-hover-effect transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="glass-widget-icon p-2 rounded-lg bg-green-50/50">
                      <Award className="h-5 w-5 text-green-600" />
                    </div>
                    <Badge variant="secondary" className="glass-badge">Accuracy</Badge>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-semibold text-primary-amber">Historical Accuracy</h3>
                    <div className="text-3xl font-bold text-text-primary">
                      {Math.round((enhancedPrediction.historicalValidation?.averageAccuracy || 0) * 100)}%
                    </div>
                    <div className="flex items-center space-x-2 pt-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="font-body text-sm text-text-primary/60">Avg accuracy</span>
                    </div>
                    <div className="text-xs text-text-primary/50">
                      Based on {enhancedPrediction.historicalValidation?.validationHistory?.length || 0} predictions
                    </div>
                  </div>
                </div>

                <div className="glass-widget p-6 content-reveal hover:glass-hover-effect transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="glass-widget-icon p-2 rounded-lg bg-purple-50/50">
                      <Shield className="h-5 w-5 text-purple-600" />
                    </div>
                    <Badge variant="secondary" className="glass-badge">Reliability</Badge>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-semibold text-primary-amber">Model Reliability</h3>
                    <div className="text-3xl font-bold text-text-primary">
                      {Math.round((enhancedPrediction.historicalValidation?.modelReliability || 0) * 100)}%
                    </div>
                    <div className="flex items-center space-x-2 pt-1">
                      <Cpu className="w-4 h-4 text-purple-600" />
                      <span className="font-body text-sm text-text-primary/60">Model strength</span>
                    </div>
                    <Progress value={(enhancedPrediction.historicalValidation?.modelReliability || 0) * 100} className="w-full mt-2" />
                  </div>
                </div>

                <div className="glass-widget p-6 content-reveal hover:glass-hover-effect transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="glass-widget-icon p-2 rounded-lg bg-orange-50/50">
                      <Database className="h-5 w-5 text-orange-600" />
                    </div>
                    <Badge variant="secondary" className="glass-badge">Quality</Badge>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-display text-lg font-semibold text-primary-amber">Data Quality</h3>
                    <div className="text-3xl font-bold text-text-primary">
                      {Math.round((enhancedPrediction.confidence?.dataQuality || 0) * 100)}%
                    </div>
                    <div className="flex items-center space-x-2 pt-1">
                      <Activity className="w-4 h-4 text-orange-600" />
                      <span className="font-body text-sm text-text-primary/60">Training data</span>
                    </div>
                    <Progress value={(enhancedPrediction.confidence?.dataQuality || 0) * 100} className="w-full mt-2" />
                  </div>
                </div>
              </div>

              {/* Prediction Factors */}
              <Card>
                <CardHeader>
                  <CardTitle>Key Prediction Factors</CardTitle>
                  <CardDescription>
                    Machine learning factors influencing the prediction
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {enhancedPrediction.prediction?.factors?.map((factor: any, index: number) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${factor.impact > 0 ? 'bg-green-500' : factor.impact < 0 ? 'bg-red-500' : 'bg-gray-500'}`} />
                          <span className="font-medium">{factor.name}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-sm text-muted-foreground">
                            Impact: {factor.impact > 0 ? '+' : ''}{Math.round(factor.impact * 100)}%
                          </div>
                          <Progress value={factor.importance * 100} className="w-20" />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Seasonality Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Seasonality & Trend Analysis</CardTitle>
                  <CardDescription>
                    Advanced pattern recognition and seasonal adjustments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="font-medium mb-3">Seasonal Factors</h4>
                      <div className="space-y-3">
                        {enhancedPrediction.prediction?.seasonality?.seasonalFactors?.map((factor: any, index: number) => (
                          <div key={index} className="flex items-center justify-between">
                            <span className="text-sm">{factor.period}</span>
                            <div className="flex items-center space-x-2">
                              <span className={`text-sm ${factor.multiplier > 1 ? 'text-green-600' : 'text-red-600'}`}>
                                {factor.multiplier > 1 ? '+' : ''}{Math.round((factor.multiplier - 1) * 100)}%
                              </span>
                              {factor.multiplier > 1 ? 
                                <ArrowUpRight className="w-4 h-4 text-green-600" /> : 
                                <ArrowDownRight className="w-4 h-4 text-red-600" />
                              }
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-3">Trend Properties</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Trend Direction</span>
                          <Badge variant={enhancedPrediction.prediction?.seasonality?.trend === 'increasing' ? 'default' : 'secondary'}>
                            {enhancedPrediction.prediction?.seasonality?.trend}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Cyclical Pattern</span>
                          <Badge variant={enhancedPrediction.prediction?.seasonality?.cyclical ? 'default' : 'outline'}>
                            {enhancedPrediction.prediction?.seasonality?.cyclical ? 'Yes' : 'No'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : analyticsData ? (
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Simple Analytics Fallback */}
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Revenue Forecast</CardTitle>
                    <DollarSign className="w-5 h-5 text-green-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-2xl font-bold text-green-600">
                      ${analyticsData.predictions?.revenue?.toLocaleString() || '0'}
                    </div>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-muted-foreground">
                        +{analyticsData.growth?.revenue || 0}% projected growth
                      </span>
                    </div>
                    <Progress value={analyticsData.confidence?.revenue || 0} className="w-full" />
                    <div className="text-xs text-muted-foreground">
                      {analyticsData.confidence?.revenue || 0}% confidence
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <Brain className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Predictions Available</h3>
                <p className="text-muted-foreground mb-4">
                  Generate your first AI-powered forecast to see predictions
                </p>
                <Button onClick={() => {
                  if (selectedModel === 'enhanced') {
                    enhancedPredictionMutation.mutate({ type: selectedMetric, timeframe: selectedTimeframe });
                  } else {
                    queryClient.invalidateQueries({ queryKey: ['/api/predictive-analytics'] });
                  }
                }}>
                  <Brain className="w-4 h-4 mr-2" />
                  Generate Forecast
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="ml-insights" className="space-y-4 sm:space-y-6">
          {enhancedPrediction?.businessInsights ? (
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUpIcon className="w-5 h-5 mr-2 text-green-600" />
                    Key Drivers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {enhancedPrediction.businessInsights.keyDrivers?.map((driver: string, index: number) => (
                      <div key={index} className="flex items-center space-x-3">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm">{driver}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
                    Risk Factors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {enhancedPrediction.businessInsights.riskFactors?.map((risk: string, index: number) => (
                      <div key={index} className="flex items-center space-x-3">
                        <AlertTriangle className="w-4 h-4 text-orange-600" />
                        <span className="text-sm">{risk}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="w-5 h-5 mr-2 text-blue-600" />
                    Opportunities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {enhancedPrediction.businessInsights.opportunities?.map((opportunity: string, index: number) => (
                      <div key={index} className="flex items-center space-x-3">
                        <Target className="w-4 h-4 text-blue-600" />
                        <span className="text-sm">{opportunity}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-purple-600" />
                    Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {enhancedPrediction.businessInsights.actionableRecommendations?.map((rec: string, index: number) => (
                      <div key={index} className="flex items-center space-x-3">
                        <Zap className="w-4 h-4 text-purple-600" />
                        <span className="text-sm">{rec}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <Brain className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No ML Insights Available</h3>
                <p className="text-muted-foreground">
                  Generate an enhanced prediction to see AI-powered business insights
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="validation" className="space-y-4 sm:space-y-6">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Prediction Accuracy History</CardTitle>
                <CardDescription>
                  Historical validation of model predictions
                </CardDescription>
              </CardHeader>
              <CardContent>
                {enhancedPrediction?.historicalValidation?.validationHistory ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={enhancedPrediction.historicalValidation.validationHistory.slice(-10)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tickFormatter={(date) => new Date(date).toLocaleDateString()}
                        />
                        <YAxis />
                        <Tooltip 
                          labelFormatter={(date) => new Date(date).toLocaleDateString()}
                          formatter={(value: any, name: string) => [
                            name === 'accuracy' ? `${Math.round(value * 100)}%` : value,
                            name === 'accuracy' ? 'Accuracy' : name
                          ]}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="accuracy" 
                          stroke="#3B82F6" 
                          strokeWidth={2}
                          dot={{ fill: '#3B82F6' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="py-8 text-center text-muted-foreground">
                    No validation history available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Validation Summary</CardTitle>
                <CardDescription>
                  Overall model performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                {validationData ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Predictions Updated</span>
                      <Badge variant="outline">{validationData.updated}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Average Accuracy</span>
                      <Badge variant="default">
                        {Math.round(validationData.accuracy * 100)}%
                      </Badge>
                    </div>
                    <Progress value={validationData.accuracy * 100} className="w-full" />
                  </div>
                ) : (
                  <div className="py-8 text-center text-muted-foreground">
                    {validationLoading ? "Loading validation data..." : "No validation data available"}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="models" className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="w-5 h-5 mr-2" />
                AI Models Status
              </CardTitle>
              <CardDescription>
                Active predictive models and their performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              {modelsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading AI models...</p>
                </div>
              ) : (modelsData?.activeCount ?? 0) > 0 ? (
                <div className="space-y-4">
                  <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-sm font-medium text-green-800 dark:text-green-200">
                      {modelsData?.activeCount ?? 0} AI model{(modelsData?.activeCount ?? 0) > 1 ? 's' : ''} configured
                    </div>
                    {modelsData?.ensembleEnabled && (
                      <div className="text-sm text-green-700 dark:text-green-300">
                        Ensemble predictions enabled for enhanced accuracy
                      </div>
                    )}
                  </div>

                  {modelsData?.models?.map((model: any) => (
                    <div key={model.id} className={`flex items-center justify-between p-4 border rounded-lg ${
                      model.isActive ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800' : 
                      'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-700'
                    }`}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{model.name}</h4>
                          <Badge variant={model.isActive ? "default" : "secondary"}>
                            {model.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{model.description}</p>
                        <p className="text-xs text-muted-foreground">Provider: {model.provider}</p>
                      </div>
                      <div className="text-right">
                        {model.isActive ? (
                          <>
                            <div className="text-sm font-medium">Accuracy: {(model.accuracy * 100).toFixed(1)}%</div>
                            <div className="text-sm text-muted-foreground">Cost: ${model.cost}/1K tokens</div>
                            {model.lastUsed && (
                              <div className="text-xs text-muted-foreground">
                                Last used: {new Date(model.lastUsed).toLocaleDateString()}
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-sm text-muted-foreground">
                            Configure API key in Settings
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Brain className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-semibold mb-2">No AI Models Configured</h3>
                  <p className="text-muted-foreground mb-4">
                    Configure AI API keys in your profile settings to enable predictive analytics
                  </p>
                  <Button 
                    onClick={() => window.open('/profile-settings', '_blank')}
                    variant="outline"
                  >
                    Configure AI Settings
                  </Button>
                  <div className="mt-4 text-xs text-muted-foreground">
                    Debug: activeCount={modelsData?.activeCount}, models={modelsData?.models?.length}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {(modelsData?.activeCount ?? 0) > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Model Performance Metrics</CardTitle>
                <CardDescription>
                  Real-time performance tracking across all active models
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {modelsData?.activeCount ?? 0}
                    </div>
                    <div className="text-sm text-muted-foreground">Active Models</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {Math.round((modelsData?.models?.filter((m: any) => m.isActive).reduce((acc: number, m: any) => acc + m.accuracy, 0) ?? 0) / (modelsData?.activeCount ?? 1) * 100)}%
                    </div>
                    <div className="text-sm text-muted-foreground">Avg. Accuracy</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      ${((modelsData?.models?.filter((m: any) => m.isActive).reduce((acc: number, m: any) => acc + m.cost, 0) ?? 0) / (modelsData?.activeCount ?? 1)).toFixed(3)}
                    </div>
                    <div className="text-sm text-muted-foreground">Avg. Cost/1K</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {modelPerformance ? (
            <div className="space-y-6">
              {/* Model Performance Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Ensemble Model Performance</CardTitle>
                  <CardDescription>
                    Combined performance of all ML models
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {Math.round(modelPerformance.ensemble.averageAccuracy * 100)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Average Accuracy</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {Math.round(modelPerformance.ensemble.weightedAccuracy * 100)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Weighted Accuracy</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {Math.round(modelPerformance.ensemble.consensusStrength * 100)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Consensus Strength</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">
                        {Math.round(modelPerformance.ensemble.disagreementRate * 100)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Disagreement Rate</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Individual Model Performance */}
              <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                {modelPerformance.models.map((model: any, index: number) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="text-lg">{model.name}</CardTitle>
                      <CardDescription>Version {model.version}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <div className="text-sm text-muted-foreground">Accuracy</div>
                            <div className="text-lg font-semibold">
                              {Math.round(model.accuracy * 100)}%
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-muted-foreground">F1 Score</div>
                            <div className="text-lg font-semibold">
                              {Math.round(model.f1Score * 100)}%
                            </div>
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground mb-2">Performance</div>
                          <Progress value={model.accuracy * 100} className="w-full" />
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Training Data</div>
                          <div className="text-sm">{model.dataPoints.toLocaleString()} samples</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <Cpu className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Loading Model Performance</h3>
                <p className="text-muted-foreground">
                  {performanceLoading ? "Gathering model metrics..." : "No performance data available"}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="trends" className="space-y-4 sm:space-y-6">
          {enhancedPrediction?.trendAnalysis ? (
            <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <GitBranch className="w-5 h-5 mr-2 text-blue-600" />
                    Short Term Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Direction</span>
                      <Badge variant="outline">{enhancedPrediction.trendAnalysis.shortTerm.trend}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Strength</span>
                      <span className="text-sm font-medium">
                        {Math.round(enhancedPrediction.trendAnalysis.shortTerm.strength * 100)}%
                      </span>
                    </div>
                    <Progress value={enhancedPrediction.trendAnalysis.shortTerm.strength * 100} className="w-full" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Layers className="w-5 h-5 mr-2 text-green-600" />
                    Medium Term Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items_center justify-between">
                      <span className="text-sm">Direction</span>
                      <Badge variant="outline">{enhancedPrediction.trendAnalysis.mediumTerm.trend}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Strength</span>
                      <span className="text-sm font-medium">
                        {Math.round(enhancedPrediction.trendAnalysis.mediumTerm.strength * 100)}%
                      </span>
                    </div>
                    <Progress value={enhancedPrediction.trendAnalysis.mediumTerm.strength * 100} className="w-full" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUpIcon className="w-5 h-5 mr-2 text-purple-600" />
                    Long Term Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Direction</span>
                      <Badge variant="outline">{enhancedPrediction.trendAnalysis.longTerm.trend}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Strength</span>
                      <span className="text-sm font-medium">
                        {Math.round(enhancedPrediction.trendAnalysis.longTerm.strength * 100)}%
                      </span>
                    </div>
                    <Progress value={enhancedPrediction.trendAnalysis.longTerm.strength * 100} className="w-full" />
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center">
                <LineChartIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Trend Analysis Available</h3>
                <p className="text-muted-foreground">
                  Generate an enhanced prediction to see detailed trend analysis
                </p>
              </CardContent>
            </Card>
          )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
