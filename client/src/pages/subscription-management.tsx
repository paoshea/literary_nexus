import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  CreditCard, 
  TrendingUp, 
  Users, 
  BarChart3, 
  AlertCircle,
  CheckCircle,
  Clock,
  DollarSign,
  Activity,
  Settings,
  Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatDistance } from 'date-fns';

interface SubscriptionPlan {
  id: number;
  name: string;
  type: string;
  priceMonthly: number;
  priceYearly: number;
  features: Record<string, any>;
  maxBooks: number | null;
  stripePriceIdMonthly: string | null;
  stripePriceIdYearly: string | null;
  active: boolean;
}

interface UserSubscription {
  id: number;
  userId: string;
  planId: number;
  status: string;
  billingPeriod: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  stripeSubscriptionId: string | null;
}

interface UsageData {
  aiQueriesUsed: number;
  booksPublished: number;
  storageUsed: number;
  readerEngagements: number;
  period: string;
  periodStart: string;
  periodEnd: string;
}

interface PaymentHistory {
  id: number;
  amount: number;
  currency: string;
  status: string;
  description: string;
  paymentDate: string;
}

export default function SubscriptionManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');

  // Fetch subscription data
  const { data: plans = [], isLoading: plansLoading } = useQuery<SubscriptionPlan[]>({
    queryKey: ['/api/subscription/plans'],
    enabled: !!user,
  });

  const { data: userTier, isLoading: tierLoading } = useQuery<{
    tier: string;
    subscription: UserSubscription;
  }>({
    queryKey: ['/api/subscription/user-tier'],
    enabled: !!user,
  });

  const { data: usage, isLoading: usageLoading } = useQuery<UsageData>({
    queryKey: ['/api/subscription/usage', 'all'],
    enabled: !!user,
  });

  const { data: paymentHistory = [], isLoading: historyLoading } = useQuery<PaymentHistory[]>({
    queryKey: ['/api/subscription/payment-history'],
    enabled: !!user,
  });

  // Cancel subscription mutation
  const cancelSubscriptionMutation = useMutation({
    mutationFn: () => apiRequest('/api/stripe/cancel-subscription', {
      method: 'POST',
    }),
    onSuccess: () => {
      toast({
        title: "Subscription Canceled",
        description: "Your subscription has been canceled successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/user-tier'] });
    },
    onError: (error: any) => {
      toast({
        title: "Cancellation Failed",
        description: error.message || "Failed to cancel subscription",
        variant: "destructive",
      });
    },
  });

  const formatPrice = (priceInCents: number) => {
    return priceInCents === 0 ? 'Free' : `$${(priceInCents / 100).toFixed(2)}`;
  };

  const getUsagePercentage = (used: number, limit: number) => {
    if (limit === -1 || limit === null) return 0; // Unlimited
    return Math.min((used / limit) * 100, 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600';
      case 'canceled': return 'text-red-600';
      case 'past_due': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getCurrentPlan = () => {
    if (!userTier?.subscription || !plans.length) return null;
    return plans.find(plan => plan.id === userTier.subscription.planId);
  };

  const currentPlan = getCurrentPlan();

  if (!user) {
    return (
      <div className="container mx-auto p-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please log in to manage your subscription.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Subscription Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your BookBridge subscription and monitor usage
          </p>
        </div>
        {currentPlan && userTier?.subscription?.status === 'active' && (
          <Button
            variant="outline"
            onClick={() => cancelSubscriptionMutation.mutate()}
            disabled={cancelSubscriptionMutation.isPending}
          >
            {cancelSubscriptionMutation.isPending ? 'Canceling...' : 'Cancel Subscription'}
          </Button>
        )}
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="usage">Usage & Limits</TabsTrigger>
          <TabsTrigger value="billing">Billing History</TabsTrigger>
          <TabsTrigger value="plans">Change Plan</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Current Plan */}
            <Card>
              <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
                <CreditCard className="h-4 w-4 ml-auto" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {currentPlan?.name || 'Free'}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {userTier?.subscription?.billingPeriod === 'yearly' ? 'Yearly' : 'Monthly'} billing
                </p>
                {userTier?.subscription && (
                  <Badge className={`mt-2 ${getStatusColor(userTier.subscription.status)}`}>
                    {userTier.subscription.status.charAt(0).toUpperCase() + userTier.subscription.status.slice(1)}
                  </Badge>
                )}
              </CardContent>
            </Card>

            {/* Next Billing */}
            <Card>
              <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Next Billing</CardTitle>
                <Clock className="h-4 w-4 ml-auto" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {userTier?.subscription?.currentPeriodEnd 
                    ? formatDistance(new Date(userTier.subscription.currentPeriodEnd), new Date(), { addSuffix: true })
                    : 'N/A'
                  }
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {currentPlan && userTier?.subscription?.billingPeriod === 'yearly'
                    ? formatPrice(currentPlan.priceYearly)
                    : currentPlan
                    ? formatPrice(currentPlan.priceMonthly)
                    : 'Free'
                  }
                </p>
              </CardContent>
            </Card>

            {/* Total Spending */}
            <Card>
              <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Spending</CardTitle>
                <DollarSign className="h-4 w-4 ml-auto" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${paymentHistory.reduce((sum, payment) => sum + payment.amount, 0).toFixed(2)}
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {paymentHistory.length} payments
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Usage Overview */}
          {usage && currentPlan && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Usage This Month
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>AI Queries</span>
                      <span>{usage.aiQueriesUsed} / {currentPlan.features.aiQueries || 'Unlimited'}</span>
                    </div>
                    <Progress 
                      value={getUsagePercentage(usage.aiQueriesUsed, currentPlan.features.aiQueries)} 
                      className="h-2"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Books Published</span>
                      <span>{usage.booksPublished} / {currentPlan.maxBooks || 'Unlimited'}</span>
                    </div>
                    <Progress 
                      value={getUsagePercentage(usage.booksPublished, currentPlan.maxBooks)} 
                      className="h-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Storage Used</span>
                      <span>{(usage.storageUsed / 1024).toFixed(1)}GB</span>
                    </div>
                    <Progress 
                      value={getUsagePercentage(usage.storageUsed, 5120)} // Assuming 5GB limit
                      className="h-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Reader Engagement</span>
                      <span>{usage.readerEngagements}</span>
                    </div>
                    <Progress 
                      value={getUsagePercentage(usage.readerEngagements, 10000)} 
                      className="h-2"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Usage Tab */}
        <TabsContent value="usage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Usage Analytics</CardTitle>
              <CardDescription>
                Track your usage across all BookBridge features
              </CardDescription>
            </CardHeader>
            <CardContent>
              {usage ? (
                <div className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-4">
                      <h3 className="font-semibold">AI Features</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span>AI Queries Used</span>
                          <Badge variant="secondary">{usage.aiQueriesUsed}</Badge>
                        </div>
                        <Progress value={getUsagePercentage(usage.aiQueriesUsed, currentPlan?.features.aiQueries)} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Content Creation</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span>Books Published</span>
                          <Badge variant="secondary">{usage.booksPublished}</Badge>
                        </div>
                        <Progress value={getUsagePercentage(usage.booksPublished, currentPlan?.maxBooks)} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Storage</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span>Storage Used</span>
                          <Badge variant="secondary">{(usage.storageUsed / 1024).toFixed(2)} GB</Badge>
                        </div>
                        <Progress value={getUsagePercentage(usage.storageUsed, 5120)} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Engagement</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span>Reader Engagements</span>
                          <Badge variant="secondary">{usage.readerEngagements}</Badge>
                        </div>
                        <Progress value={getUsagePercentage(usage.readerEngagements, 10000)} />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Usage period: {new Date(usage.periodStart).toLocaleDateString()} - {new Date(usage.periodEnd).toLocaleDateString()}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No usage data available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing Tab */}
        <TabsContent value="billing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Payment History</CardTitle>
              <CardDescription>
                View your billing history and payment records
              </CardDescription>
            </CardHeader>
            <CardContent>
              {paymentHistory.length > 0 ? (
                <div className="space-y-4">
                  {paymentHistory.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">{payment.description}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {new Date(payment.paymentDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${payment.amount.toFixed(2)}</p>
                        <Badge 
                          variant={payment.status === 'succeeded' ? 'default' : 'destructive'}
                        >
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No payment history available
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Plans Tab */}
        <TabsContent value="plans" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((plan) => (
              <Card key={plan.id} className={`relative ${currentPlan?.id === plan.id ? 'ring-2 ring-blue-500' : ''}`}>
                {currentPlan?.id === plan.id && (
                  <Badge className="absolute -top-2 left-4 bg-blue-500">Current Plan</Badge>
                )}
                
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription className="capitalize">{plan.type} plan</CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="text-3xl font-bold">
                    {formatPrice(selectedPlan === 'yearly' ? plan.priceYearly : plan.priceMonthly)}
                    <span className="text-lg font-normal text-gray-600 dark:text-gray-400">
                      /{selectedPlan === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>
                  
                  <ul className="space-y-2 text-sm">
                    {Object.entries(plan.features || {}).map(([feature, value]) => (
                      <li key={feature} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="capitalize">{feature.replace(/([A-Z])/g, ' $1').toLowerCase()}: {
                          value === true ? 'Included' : 
                          value === false ? 'Not included' :
                          value === -1 ? 'Unlimited' : value
                        }</span>
                      </li>
                    ))}
                  </ul>
                  
                  {currentPlan?.id !== plan.id && (
                    <Button className="w-full">
                      <Zap className="w-4 h-4 mr-2" />
                      Upgrade to {plan.name}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}