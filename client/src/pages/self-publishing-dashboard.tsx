import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  BookOpen, 
  TrendingUp, 
  DollarSign, 
  Users, 
  FileText, 
  BarChart3,
  Sparkles,
  Crown,
  Zap,
  Download,
  Eye,
  Heart
} from "lucide-react";

interface SelfPublishingPlan {
  id: number;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  bookLimit: number;
  features: Record<string, any>;
  isActive: boolean;
}

interface UserSubscription {
  id: number;
  userId: string;
  planId: number;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  plan: SelfPublishingPlan;
}

interface PublishingAnalytics {
  totalBooks: number;
  totalReaders: number;
  monthlyRevenue: number;
  averageRating: number;
  totalDownloads: number;
  readerEngagement: number;
  topGenres: Array<{ genre: string; count: number }>;
  monthlyStats: Array<{ month: string; books: number; revenue: number }>;
}

export default function SelfPublishingDashboard() {
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<number | null>(null);

  // Fetch user's current subscription
  const { data: subscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ["/api/self-publishing/subscription"],
    retry: false,
  });

  // Fetch available plans
  const { data: plans = [], isLoading: plansLoading } = useQuery({
    queryKey: ["/api/self-publishing/plans"],
    retry: false,
  });

  // Fetch publishing analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/self-publishing/analytics"],
    retry: false,
  });

  // Fetch publishing limits
  const { data: limits, isLoading: limitsLoading } = useQuery({
    queryKey: ["/api/self-publishing/limits"],
    retry: false,
  });

  // Subscription mutation
  const subscribeMutation = useMutation({
    mutationFn: async (planId: number) => {
      await apiRequest("POST", "/api/self-publishing/subscribe", { planId });
    },
    onSuccess: () => {
      toast({
        title: "Subscription Updated",
        description: "Your subscription has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/subscription"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/limits"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Subscription Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'basic': return <FileText className="h-5 w-5" />;
      case 'professional': return <Zap className="h-5 w-5" />;
      case 'enterprise': return <Crown className="h-5 w-5" />;
      default: return <BookOpen className="h-5 w-5" />;
    }
  };

  const getPlanColor = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'basic': return 'bg-blue-500';
      case 'professional': return 'bg-purple-500';
      case 'enterprise': return 'bg-gold-500';
      default: return 'bg-gray-500';
    }
  };

  if (subscriptionLoading || plansLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Publishing Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Choose your publishing path and manage your books</p>
        </div>
        {subscription && (
          <Badge variant="secondary" className="text-lg px-4 py-2">
            <div className={`w-3 h-3 rounded-full ${getPlanColor(subscription.plan?.name)} mr-2`} />
            {subscription.plan?.name} Plan
          </Badge>
        )}
      </div>

      {/* Publishing Path Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="traditional">Traditional Publishing</TabsTrigger>
          <TabsTrigger value="self-publishing">Self-Publishing</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Books</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalBooks || 0}</div>
            <p className="text-xs text-muted-foreground">
              {limits?.remainingBooks !== undefined ? `${limits.remainingBooks} remaining` : ''}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Readers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalReaders || 0}</div>
            <p className="text-xs text-muted-foreground">Across all books</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analytics?.monthlyRevenue?.toFixed(2) || '0.00'}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.averageRating?.toFixed(1) || '0.0'}</div>
            <p className="text-xs text-muted-foreground">Out of 5.0</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="subscription" className="space-y-6">
        <TabsList>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="ai-tools">AI Tools</TabsTrigger>
          <TabsTrigger value="publishing">Publishing</TabsTrigger>
        </TabsList>

        <TabsContent value="subscription" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Current Subscription</CardTitle>
              <CardDescription>Manage your self-publishing plan and billing</CardDescription>
            </CardHeader>
            <CardContent>
              {subscription ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getPlanIcon(subscription.plan?.name)}
                      <div>
                        <h3 className="font-semibold">{subscription.plan?.name} Plan</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          ${subscription.plan?.monthlyPrice}/month
                        </p>
                      </div>
                    </div>
                    <Badge variant={subscription.status === 'active' ? 'default' : 'secondary'}>
                      {subscription.status}
                    </Badge>
                  </div>
                  
                  {limits && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Books Published</span>
                        <span>{limits.totalPublished} / {limits.monthlyLimit === 0 ? '∞' : limits.monthlyLimit}</span>
                      </div>
                      {limits.monthlyLimit > 0 && (
                        <Progress 
                          value={(limits.totalPublished / limits.monthlyLimit) * 100} 
                          className="h-2"
                        />
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400">No active subscription</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Available Plans</CardTitle>
              <CardDescription>Choose the plan that fits your publishing needs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {plans.map((plan: SelfPublishingPlan) => (
                  <div
                    key={plan.id}
                    className={`border rounded-lg p-6 cursor-pointer transition-all ${
                      selectedPlan === plan.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' : 'hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedPlan(plan.id)}
                  >
                    <div className="flex items-center space-x-2 mb-4">
                      {getPlanIcon(plan.name)}
                      <h3 className="font-semibold">{plan.name}</h3>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="text-2xl font-bold">${plan.monthlyPrice}</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">per month</div>
                      <div className="text-sm">
                        {plan.bookLimit === 0 ? 'Unlimited books' : `${plan.bookLimit} books/month`}
                      </div>
                    </div>

                    <div className="space-y-1 mb-4">
                      {plan.features.ai_queries && (
                        <div className="text-sm flex items-center">
                          <Sparkles className="h-3 w-3 mr-1" />
                          {plan.features.ai_queries === -1 ? 'Unlimited' : plan.features.ai_queries} AI queries
                        </div>
                      )}
                      {plan.features.formats && (
                        <div className="text-sm flex items-center">
                          <Download className="h-3 w-3 mr-1" />
                          {Array.isArray(plan.features.formats) 
                            ? plan.features.formats.join(', ') 
                            : 'All formats'}
                        </div>
                      )}
                      {plan.features.analytics && (
                        <div className="text-sm flex items-center">
                          <BarChart3 className="h-3 w-3 mr-1" />
                          {plan.features.analytics} analytics
                        </div>
                      )}
                    </div>

                    {subscription?.plan?.id !== plan.id && (
                      <Button
                        className="w-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          subscribeMutation.mutate(plan.id);
                        }}
                        disabled={subscribeMutation.isPending}
                      >
                        {subscribeMutation.isPending ? 'Processing...' : 'Select Plan'}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Reader Engagement</CardTitle>
                <CardDescription>How readers interact with your content</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Downloads</span>
                    <span className="font-semibold">{analytics?.totalDownloads || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Engagement Score</span>
                    <span className="font-semibold">{analytics?.readerEngagement?.toFixed(1) || '0.0'}%</span>
                  </div>
                  <Progress value={analytics?.readerEngagement || 0} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Genres</CardTitle>
                <CardDescription>Your most popular book categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analytics?.topGenres?.slice(0, 5).map((genre, index) => (
                    <div key={genre.genre} className="flex justify-between items-center">
                      <span className="text-sm">{genre.genre}</span>
                      <Badge variant="secondary">{genre.count}</Badge>
                    </div>
                  )) || <p className="text-gray-500">No data available</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai-tools" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Publishing Tools</CardTitle>
              <CardDescription>Enhance your content with artificial intelligence</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  onClick={() => window.location.href = '/ai-writing'}
                >
                  <Sparkles className="h-6 w-6" />
                  <span>Generate Metadata</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  onClick={() => window.location.href = '/ai-writing'}
                >
                  <FileText className="h-6 w-6" />
                  <span>Writing Assistance</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  onClick={() => window.location.href = '/ai-writing'}
                >
                  <Eye className="h-6 w-6" />
                  <span>Content Review</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  onClick={() => window.location.href = '/ai-writing'}
                >
                  <TrendingUp className="h-6 w-6" />
                  <span>Market Analysis</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="publishing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publishing Status</CardTitle>
              <CardDescription>Manage your published and draft books</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">No books published yet</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Start your self-publishing journey by creating your first book
                </p>
                <Button onClick={() => window.location.href = '/create-book'}>
                  <BookOpen className="h-4 w-4 mr-2" />
                  Create New Book
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="traditional" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Submit to Publishers
                </CardTitle>
                <CardDescription>
                  Submit your manuscripts to traditional publishers and track submission status
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                  <h4 className="font-medium mb-2">Submission Requirements</h4>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• Complete manuscript (minimum 50,000 words)</li>
                    <li>• Professional query letter</li>
                    <li>• Synopsis (1-2 pages)</li>
                    <li>• Author biography</li>
                  </ul>
                </div>
                <Button className="w-full" disabled>
                  <Upload className="h-4 w-4 mr-2" />
                  Submit Manuscript (Coming Soon)
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Submission History</CardTitle>
                <CardDescription>Track your submissions and responses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No submissions yet</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Your submission history will appear here
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Publishing Partners</CardTitle>
              <CardDescription>Connect with established publishers and literary agents</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg text-center">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <h4 className="font-medium">Literary Agents</h4>
                  <p className="text-sm text-muted-foreground mt-1">Find representation for your work</p>
                </div>
                <div className="p-4 border rounded-lg text-center">
                  <Users className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <h4 className="font-medium">Publishing Houses</h4>
                  <p className="text-sm text-muted-foreground mt-1">Submit directly to publishers</p>
                </div>
                <div className="p-4 border rounded-lg text-center">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <h4 className="font-medium">Market Analysis</h4>
                  <p className="text-sm text-muted-foreground mt-1">Understand market trends</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="self-publishing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Self-Publishing Tools</CardTitle>
              <CardDescription>Complete control over your publishing journey</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  onClick={() => window.location.href = '/create-book'}
                >
                  <BookOpen className="h-6 w-6" />
                  <span>Create New Book</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  onClick={() => window.location.href = '/ai-writing'}
                >
                  <Sparkles className="h-6 w-6" />
                  <span>AI Writing Assistant</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}