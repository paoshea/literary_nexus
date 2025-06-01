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
  Heart,
  Upload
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

export default function PublishingDashboard() {
  const { toast } = useToast();

  // Fetch user subscription
  const { data: subscription, isLoading: subscriptionLoading } = useQuery({
    queryKey: ["/api/user/subscription"],
    retry: false,
  });

  // Fetch publishing limits
  const { data: limits, isLoading: limitsLoading } = useQuery({
    queryKey: ["/api/self-publishing/limits"],
    retry: false,
  });

  // Fetch publishing analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/self-publishing/analytics"],
    retry: false,
  });

  // Fetch subscription plans
  const { data: plans, isLoading: plansLoading } = useQuery({
    queryKey: ["/api/subscription-plans"],
    retry: false,
  });

  const publishBookMutation = useMutation({
    mutationFn: async (bookId: number) => {
      return await apiRequest("POST", `/api/books/${bookId}/publish`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Book published successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const isLoading = subscriptionLoading || limitsLoading || analyticsLoading || plansLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Publishing Dashboard</h1>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">Choose your publishing path and manage your books</p>
        </div>
        {subscription && (
          <Badge variant={subscription.status === 'active' ? 'default' : 'secondary'} className="self-start md:self-center">
            {subscription.plan?.name || 'Free'} Plan
          </Badge>
        )}
      </div>

      <Tabs defaultValue="overview" className="space-y-4 md:space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 gap-1">
          <TabsTrigger value="overview" className="text-xs md:text-sm">Overview</TabsTrigger>
          <TabsTrigger value="ai-tools" className="text-xs md:text-sm">AI Tools</TabsTrigger>
          <TabsTrigger value="traditional" className="text-xs md:text-sm">Traditional</TabsTrigger>
          <TabsTrigger value="self-publishing" className="text-xs md:text-sm">Self-Pub</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 md:space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Books</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics?.totalBooks || 0}</div>
                <div className="text-xs text-muted-foreground">
                  {limits?.remainingBooks !== undefined ? `${limits.remainingBooks} remaining` : 'Unlimited'}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Readers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics?.totalReaders || 0}</div>
                <div className="text-xs text-muted-foreground">
                  Across all books
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${analytics?.monthlyRevenue || 0}</div>
                <div className="text-xs text-muted-foreground">
                  From self-publishing
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Heart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analytics?.averageRating || 0}/5</div>
                <div className="text-xs text-muted-foreground">
                  Reader satisfaction
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Current Subscription Status */}
          <Card>
            <CardHeader>
              <CardTitle>Your Subscription</CardTitle>
              <CardDescription>Current plan and publishing limits</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <div>
                  <h3 className="font-semibold">{subscription?.plan?.name || 'Free Tier'}</h3>
                  <p className="text-sm text-muted-foreground">
                    {subscription?.plan?.bookLimit ? `${subscription.plan.bookLimit} books per month` : 'Limited features'}
                  </p>
                </div>
                <Badge variant={subscription?.status === 'active' ? 'default' : 'secondary'}>
                  {subscription?.status || 'inactive'}
                </Badge>
              </div>
              
              {limits && (
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Books Published This Month</span>
                    <span>{limits.totalPublished || 0}/{limits.monthlyLimit || 0}</span>
                  </div>
                  <Progress 
                    value={limits.monthlyLimit ? (limits.totalPublished / limits.monthlyLimit) * 100 : 0} 
                    className="h-2" 
                  />
                  <p className="text-xs text-muted-foreground">
                    {limits.totalPublished < limits.monthlyLimit ? 
                      `You can publish ${limits.monthlyLimit - limits.totalPublished} more books this month` :
                      'Monthly limit reached'
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Available Plans */}
          <Card>
            <CardHeader>
              <CardTitle>Upgrade Your Plan</CardTitle>
              <CardDescription>Unlock more publishing features and increase your reach</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Array.isArray(plans) ? plans.map((plan: SelfPublishingPlan) => (
                  <div key={plan.id} className="border rounded-lg p-4 text-center">
                    <h3 className="font-semibold">{plan.name}</h3>
                    <div className="text-2xl font-bold my-2">${plan.monthlyPrice}/mo</div>
                    <p className="text-sm text-muted-foreground mb-4">
                      Up to {plan.bookLimit} books
                    </p>
                    <Button 
                      variant={subscription?.plan?.id === plan.id ? "secondary" : "default"}
                      disabled={subscription?.plan?.id === plan.id}
                      size="sm"
                    >
                      {subscription?.plan?.id === plan.id ? "Current Plan" : "Upgrade"}
                    </Button>
                  </div>
                )) : (
                  <p className="text-gray-500">No plans available</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Analytics Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Engagement Metrics</CardTitle>
                <CardDescription>How readers interact with your books</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Download className="h-4 w-4" />
                    Total Downloads
                  </span>
                  <span className="font-bold">{analytics?.totalDownloads || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Reader Engagement
                  </span>
                  <span className="font-bold">{analytics?.readerEngagement || 0}%</span>
                </div>
                <Progress value={analytics?.readerEngagement || 0} className="h-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Popular Genres</CardTitle>
                <CardDescription>Your most successful book categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analytics?.topGenres?.map((genre: any, index: number) => (
                    <div key={index} className="flex justify-between items-center">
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
              <CardDescription>Enhance your writing and publishing process with AI assistance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  onClick={() => window.location.href = '/ai-writing'}
                >
                  <Sparkles className="h-6 w-6" />
                  <span>AI Writing Assistant</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  onClick={() => window.location.href = '/ai-editing-suggestions'}
                >
                  <Zap className="h-6 w-6" />
                  <span>AI Editing Suggestions</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center space-y-2"
                  disabled
                >
                  <BarChart3 className="h-6 w-6" />
                  <span>Content Analytics</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>AI Usage Statistics</CardTitle>
              <CardDescription>Track your AI tool usage and remaining credits</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Sparkles className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">AI tools ready to use</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Start using AI writing assistance to enhance your content
                </p>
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