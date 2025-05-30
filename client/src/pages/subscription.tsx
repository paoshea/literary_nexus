import { useState } from 'react';
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Check, Star, Zap, Users, BookOpen, MessageSquare, BarChart3, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Load Stripe
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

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

const CheckoutForm = ({ plan, billingPeriod }: { plan: SubscriptionPlan; billingPeriod: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/subscription?success=true`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <Button type="submit" disabled={!stripe || isProcessing} className="w-full">
        {isProcessing ? 'Processing...' : `Subscribe to ${plan.name}`}
      </Button>
    </form>
  );
};

const PlanCard = ({ plan, currentPlan, onSubscribe }: { 
  plan: SubscriptionPlan; 
  currentPlan?: UserSubscription;
  onSubscribe: (planId: number, billingPeriod: string) => void;
}) => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const isCurrentPlan = currentPlan?.planId === plan.id;
  const price = billingPeriod === 'yearly' ? plan.priceYearly : plan.priceMonthly;
  const yearlyDiscount = plan.priceYearly > 0 ? Math.round((1 - (plan.priceYearly / 12) / (plan.priceMonthly / 100)) * 100) : 0;

  const getFeatureIcon = (feature: string) => {
    switch (feature) {
      case 'selfPublishing': return <BookOpen className="w-4 h-4" />;
      case 'aiQueries': return <Zap className="w-4 h-4" />;
      case 'readerMessaging': return <MessageSquare className="w-4 h-4" />;
      case 'advancedAnalytics': return <BarChart3 className="w-4 h-4" />;
      case 'communityAccess': return <Users className="w-4 h-4" />;
      case 'whiteLabelPortal': return <Globe className="w-4 h-4" />;
      default: return <Check className="w-4 h-4" />;
    }
  };

  const formatFeatureName = (feature: string) => {
    return feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
  };

  const formatPrice = (priceInCents: number) => {
    return priceInCents === 0 ? 'Free' : `$${(priceInCents / 100).toFixed(0)}`;
  };

  return (
    <Card className={`relative ${isCurrentPlan ? 'ring-2 ring-blue-500' : ''} ${plan.name.includes('Professional') ? 'border-blue-200 dark:border-blue-800' : ''}`}>
      {plan.name.includes('Professional') && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-blue-500 text-white">
            <Star className="w-3 h-3 mr-1" />
            Most Popular
          </Badge>
        </div>
      )}
      
      <CardHeader>
        <CardTitle className="text-xl">{plan.name}</CardTitle>
        <CardDescription className="text-sm text-gray-600 dark:text-gray-400">
          {plan.type === 'author' ? 'For content creators and writers' : 'For book enthusiasts'}
        </CardDescription>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Button
              variant={billingPeriod === 'monthly' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setBillingPeriod('monthly')}
            >
              Monthly
            </Button>
            <Button
              variant={billingPeriod === 'yearly' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setBillingPeriod('yearly')}
            >
              Yearly
              {yearlyDiscount > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  Save {yearlyDiscount}%
                </Badge>
              )}
            </Button>
          </div>
          
          <div className="text-3xl font-bold">
            {formatPrice(price)}
            {price > 0 && (
              <span className="text-lg font-normal text-gray-600 dark:text-gray-400">
                /{billingPeriod === 'yearly' ? 'year' : 'month'}
              </span>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2">
          {Object.entries(plan.features).map(([feature, value]) => {
            if (value === false) return null;
            
            return (
              <div key={feature} className="flex items-center gap-2 text-sm">
                {getFeatureIcon(feature)}
                <span>
                  {formatFeatureName(feature)}
                  {feature === 'aiQueries' && typeof value === 'number' && value > 0 && (
                    <span className="text-gray-600 dark:text-gray-400">
                      : {value === -1 ? 'Unlimited' : `${value}/month`}
                    </span>
                  )}
                </span>
              </div>
            );
          })}
          
          {plan.maxBooks && (
            <div className="flex items-center gap-2 text-sm">
              <BookOpen className="w-4 h-4" />
              <span>
                {plan.maxBooks === -1 ? 'Unlimited books' : `Up to ${plan.maxBooks} books/month`}
              </span>
            </div>
          )}
        </div>

        <Separator />

        {isCurrentPlan ? (
          <Button variant="outline" disabled className="w-full">
            Current Plan
          </Button>
        ) : (
          <Button 
            onClick={() => onSubscribe(plan.id, billingPeriod)}
            className="w-full"
            variant={plan.name.includes('Professional') ? 'default' : 'outline'}
          >
            {price === 0 ? 'Start Free' : 'Subscribe'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

const SubscriptionPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<{ plan: SubscriptionPlan; billingPeriod: string } | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const { data: plans = [] } = useQuery({
    queryKey: ['/api/subscription-plans'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/subscription-plans?type=author');
      return response.json();
    }
  });

  const { data: currentSubscription } = useQuery({
    queryKey: ['/api/user/subscription'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/user/subscription');
      return response.json();
    },
    enabled: !!user
  });

  const createSubscriptionMutation = useMutation({
    mutationFn: async ({ planId, billingPeriod }: { planId: number; billingPeriod: string }) => {
      const response = await apiRequest('POST', '/api/stripe/create-subscription', {
        planId,
        billingPeriod
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Subscription Activated",
          description: data.message,
        });
        queryClient.invalidateQueries({ queryKey: ['/api/user/subscription'] });
      } else if (data.clientSecret) {
        setClientSecret(data.clientSecret);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Subscription Error",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    }
  });

  const handleSubscribe = (planId: number, billingPeriod: string) => {
    const plan = plans.find((p: SubscriptionPlan) => p.id === planId);
    if (!plan) return;

    setSelectedPlan({ plan, billingPeriod });
    createSubscriptionMutation.mutate({ planId, billingPeriod });
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in to view subscription plans</h1>
          <Button onClick={() => window.location.href = '/auth/login'}>
            Log In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Choose Your Author Plan</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Unlock your publishing potential with our comprehensive self-publishing platform. 
          From basic book creation to enterprise-level marketing tools.
        </p>
      </div>

      {currentSubscription && (
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Current Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p><strong>Plan:</strong> {plans.find((p: SubscriptionPlan) => p.id === currentSubscription.planId)?.name || 'Unknown'}</p>
              <p><strong>Status:</strong> <Badge variant={currentSubscription.status === 'active' ? 'default' : 'secondary'}>{currentSubscription.status}</Badge></p>
              <p><strong>Billing:</strong> {currentSubscription.billingPeriod}</p>
              <p><strong>Next billing:</strong> {new Date(currentSubscription.currentPeriodEnd).toLocaleDateString()}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan: SubscriptionPlan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            currentPlan={currentSubscription}
            onSubscribe={handleSubscribe}
          />
        ))}
      </div>

      {clientSecret && selectedPlan && (
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Complete Your Subscription</CardTitle>
              <CardDescription>
                Subscribe to {selectedPlan.plan.name} - {selectedPlan.billingPeriod}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <CheckoutForm plan={selectedPlan.plan} billingPeriod={selectedPlan.billingPeriod} />
              </Elements>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SubscriptionPage;