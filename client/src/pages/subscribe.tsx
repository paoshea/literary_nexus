import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Check, 
  Crown, 
  Zap, 
  Users, 
  BookOpen, 
  PenTool, 
  Store,
  Building2,
  ArrowRight,
  Star
} from "lucide-react";
import { TIER_INFO, TIER_NAMES, TIER_PRICES, type SubscriptionTier } from "@/lib/subscription-utils";
import { Elements, useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const TIER_ICONS: Record<SubscriptionTier, any> = {
  free: BookOpen,
  reader: Users,
  author: PenTool,
  self_publisher: Store,
  publisher: Building2,
  platform_owner: Crown,
};

const TIER_COLORS: Record<SubscriptionTier, string> = {
  free: "bg-gray-100 text-gray-700 border-gray-200",
  reader: "bg-blue-100 text-blue-700 border-blue-200",
  author: "bg-green-100 text-green-700 border-green-200",
  self_publisher: "bg-purple-100 text-purple-700 border-purple-200",
  publisher: "bg-orange-100 text-orange-700 border-orange-200",
  platform_owner: "bg-red-100 text-red-700 border-red-200",
};

interface SubscribeFormProps {
  selectedTier: SubscriptionTier;
  onSuccess: () => void;
}

function SubscribeForm({ selectedTier, onSuccess }: SubscribeFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/subscribe/success`,
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Payment Successful",
          description: `Welcome to ${TIER_INFO[selectedTier].name}!`,
        });
        onSuccess();
      }
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing} 
        className="w-full"
        size="lg"
      >
        {isProcessing ? (
          "Processing..."
        ) : (
          <>
            <Crown className="h-4 w-4 mr-2" />
            Subscribe to {TIER_INFO[selectedTier].name} - ${TIER_INFO[selectedTier].price}/month
          </>
        )}
      </Button>
    </form>
  );
}

export default function Subscribe() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>('reader');
  const [clientSecret, setClientSecret] = useState("");
  const [showPayment, setShowPayment] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tierParam = urlParams.get('tier') as SubscriptionTier;
    if (tierParam && TIER_INFO[tierParam]) {
      setSelectedTier(tierParam);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/auth-login?redirect=/subscribe');
      return;
    }
  }, [isAuthenticated, setLocation]);

  const handleTierSelect = async (tier: SubscriptionTier) => {
    if (tier === 'free') {
      return; // Free tier doesn't need payment
    }

    setSelectedTier(tier);
    setShowPayment(true);

    try {
      const response = await apiRequest("POST", "/api/create-subscription", { 
        tier,
        priceId: getPriceIdForTier(tier)
      });
      const data = await response.json();
      setClientSecret(data.clientSecret);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
      setShowPayment(false);
    }
  };

  const getPriceIdForTier = (tier: SubscriptionTier): string => {
    // These would be actual Stripe price IDs from your Stripe dashboard
    const priceIds: Record<SubscriptionTier, string> = {
      free: '',
      reader: 'price_reader_monthly',
      author: 'price_author_monthly',
      self_publisher: 'price_self_publisher_monthly',
      publisher: 'price_publisher_monthly',
      platform_owner: '',
    };
    return priceIds[tier];
  };

  const handlePaymentSuccess = () => {
    setLocation('/dashboard');
    toast({
      title: "Welcome!",
      description: `You're now subscribed to ${TIER_INFO[selectedTier].name}. Enjoy your new features!`,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (showPayment && clientSecret) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-md">
        <div className="text-center mb-8">
          <Crown className="h-12 w-12 text-primary mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Complete Your Subscription</h1>
          <p className="text-gray-600">
            You're upgrading to {TIER_INFO[selectedTier].name} - ${TIER_INFO[selectedTier].price}/month
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <SubscribeForm selectedTier={selectedTier} onSuccess={handlePaymentSuccess} />
            </Elements>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <Button 
            variant="ghost" 
            onClick={() => setShowPayment(false)}
          >
            ← Back to plans
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Unlock the full power of BookBridge with a subscription that grows with your needs
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {(Object.entries(TIER_INFO) as [SubscriptionTier, typeof TIER_INFO[SubscriptionTier]][]).map(([tier, info]) => {
          const Icon = TIER_ICONS[tier];
          const isCurrentTier = user?.subscriptionTier === tier;
          const isPopular = tier === 'author';
          
          return (
            <Card 
              key={tier} 
              className={`relative ${TIER_COLORS[tier]} ${isPopular ? 'ring-2 ring-green-500' : ''} hover:shadow-lg transition-shadow`}
            >
              {isPopular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-500 text-white">
                  <Star className="h-3 w-3 mr-1" />
                  Most Popular
                </Badge>
              )}
              
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  <Icon className="h-8 w-8" />
                </div>
                <CardTitle className="text-2xl">{info.name}</CardTitle>
                <div className="text-3xl font-bold">
                  {tier === 'free' ? 'Free' : `$${info.price}`}
                  {tier !== 'free' && <span className="text-base font-normal">/month</span>}
                </div>
                <CardDescription className="text-sm">{tier === 'free' ? 'Get started with basic features' : `${info.features.length} features included`}</CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {info.features.slice(0, 5).map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                  {info.features.length > 5 && (
                    <li className="text-xs text-gray-500 ml-6">
                      + {info.features.length - 5} more features
                    </li>
                  )}
                </ul>
                
                <div className="pt-4">
                  {isCurrentTier ? (
                    <Button disabled className="w-full">
                      Current Plan
                    </Button>
                  ) : tier === 'free' ? (
                    <Button variant="outline" className="w-full" disabled>
                      Default Plan
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => handleTierSelect(tier)} 
                      className="w-full"
                      variant={isPopular ? "default" : "outline"}
                    >
                      Get Started
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="text-center mt-12 space-y-4">
        <p className="text-gray-600">
          All plans include 14-day money-back guarantee • Cancel anytime
        </p>
        <div className="flex justify-center gap-6 text-sm text-gray-500">
          <span>✓ Secure payments</span>
          <span>✓ No setup fees</span>
          <span>✓ Instant activation</span>
        </div>
      </div>
    </div>
  );
}