import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getUserTier, getTierQuotas, TIER_QUOTAS } from "@/lib/subscription-utils";
import { 
  Sparkles, X, Crown, Zap, BookOpen, Users, Brain, 
  TrendingUp, Gift, Star, CheckCircle, ArrowRight, 
  Lock, Unlock, Heart, Timer, MessageSquare
} from "lucide-react";

interface SmartPaywallProps {
  trigger: PaywallTrigger;
  feature: string;
  context?: PaywallContext;
  onDismiss?: () => void;
  variant?: 'inline' | 'modal' | 'banner';
}

type PaywallTrigger = 
  | 'credits_low' 
  | 'credits_exhausted' 
  | 'feature_locked' 
  | 'usage_limit' 
  | 'engagement_milestone'
  | 'session_time'
  | 'content_preview';

interface PaywallContext {
  creditsRemaining?: number;
  creditsLimit?: number;
  featureName?: string;
  upgradeReason?: string;
  engagementScore?: number;
  sessionMinutes?: number;
}

interface PlanRecommendation {
  tier: 'reader' | 'author' | 'self_publisher' | 'family';
  name: string;
  price: string;
  icon: any;
  color: string;
  highlight: string;
  benefits: string[];
  savings?: string;
}

const PLAN_RECOMMENDATIONS: Record<string, PlanRecommendation> = {
  reader: {
    tier: 'reader',
    name: 'Reader Pro',
    price: '$4.99',
    icon: BookOpen,
    color: 'blue',
    highlight: 'Most Popular for Readers',
    benefits: [
      '10 daily AI conversations',
      'Unlimited book clubs',
      'Enhanced mobile reader',
      'Advanced achievements',
      'Priority support'
    ]
  },
  author: {
    tier: 'author',
    name: 'Author',
    price: '$12.99',
    icon: Sparkles,
    color: 'emerald',
    highlight: 'Best for Writers',
    benefits: [
      '25 daily AI conversations',
      'Full AI writing toolkit',
      'Photo story creation',
      'Writing analytics',
      'Collaborative editing'
    ]
  },
  self_publisher: {
    tier: 'self_publisher',
    name: 'Self-Publisher Pro',
    price: '$24.99',
    icon: Crown,
    color: 'amber',
    highlight: 'Complete Publishing Suite',
    benefits: [
      '50 daily AI conversations',
      'Publishing marketplace access',
      'Sales & royalty analytics',
      'ISBN management',
      'Marketing tools'
    ]
  },
  family: {
    tier: 'family',
    name: 'Family Plan',
    price: '$19.99',
    icon: Users,
    color: 'purple',
    highlight: 'Best Value for Families',
    savings: 'Save 60% vs individual plans',
    benefits: [
      'Up to 6 family members',
      '1,000 shared AI credits/month',
      'AI Educational Tutor',
      'Parental controls',
      'Family reading activities'
    ]
  }
};

const TRIGGER_MESSAGES: Record<PaywallTrigger, { title: string; subtitle: string; urgency: 'low' | 'medium' | 'high' }> = {
  credits_low: {
    title: "You're running low on AI credits!",
    subtitle: "Upgrade to keep the conversations going",
    urgency: 'medium'
  },
  credits_exhausted: {
    title: "You've used all your daily AI credits",
    subtitle: "Upgrade now for unlimited AI power",
    urgency: 'high'
  },
  feature_locked: {
    title: "Unlock this premium feature",
    subtitle: "Upgrade to access advanced capabilities",
    urgency: 'medium'
  },
  usage_limit: {
    title: "You've reached your plan limit",
    subtitle: "Upgrade for more capacity",
    urgency: 'high'
  },
  engagement_milestone: {
    title: "You're a power user!",
    subtitle: "Get more with an upgraded plan",
    urgency: 'low'
  },
  session_time: {
    title: "You're on a roll!",
    subtitle: "Keep going with unlimited access",
    urgency: 'low'
  },
  content_preview: {
    title: "Continue reading with full access",
    subtitle: "Upgrade to unlock all content",
    urgency: 'medium'
  }
};

function getRecommendedPlan(trigger: PaywallTrigger, context?: PaywallContext): PlanRecommendation {
  if (trigger === 'credits_exhausted' || trigger === 'credits_low') {
    return PLAN_RECOMMENDATIONS.reader;
  }
  if (context?.featureName?.includes('writing') || context?.featureName?.includes('author')) {
    return PLAN_RECOMMENDATIONS.author;
  }
  if (context?.featureName?.includes('publish') || context?.featureName?.includes('sales')) {
    return PLAN_RECOMMENDATIONS.self_publisher;
  }
  return PLAN_RECOMMENDATIONS.reader;
}

function trackPaywallEvent(eventType: string, data: any) {
  fetch('/api/conversion/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType,
      feature: 'smart_paywall',
      context: data,
      timestamp: new Date().toISOString()
    })
  }).catch(() => {});
}

export function SmartPaywall({ trigger, feature, context, onDismiss, variant = 'inline' }: SmartPaywallProps) {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    trackPaywallEvent('paywall_shown', { trigger, feature, variant });
  }, [trigger, feature, variant]);

  if (!isVisible) return null;

  const userTier = user ? getUserTier(user as any) : 'free';
  if (userTier !== 'free') return null;

  const triggerInfo = TRIGGER_MESSAGES[trigger];
  const recommendedPlan = getRecommendedPlan(trigger, context);
  const Icon = recommendedPlan.icon;

  const handleDismiss = () => {
    trackPaywallEvent('paywall_dismissed', { trigger, feature });
    setIsVisible(false);
    onDismiss?.();
  };

  const handleUpgrade = (plan: string) => {
    trackPaywallEvent('paywall_upgrade_clicked', { trigger, feature, plan });
    navigate('/subscribe');
  };

  const handleViewAllPlans = () => {
    trackPaywallEvent('paywall_view_plans', { trigger, feature });
    navigate('/subscription-comparison');
  };

  const urgencyColors = {
    low: 'from-blue-500/10 to-purple-500/10 border-blue-200 dark:border-blue-800',
    medium: 'from-amber-500/10 to-orange-500/10 border-amber-200 dark:border-amber-800',
    high: 'from-red-500/10 to-pink-500/10 border-red-200 dark:border-red-800'
  };

  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
    purple: 'bg-purple-500'
  };

  if (variant === 'banner') {
    return (
      <div 
        className={`relative bg-gradient-to-r ${urgencyColors[triggerInfo.urgency]} border rounded-lg p-4 mb-4`}
        data-testid="banner-smart-paywall"
      >
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-2 p-1 hover:bg-black/10 rounded"
          data-testid="button-dismiss-paywall"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center justify-between gap-4 pr-8">
          <div className="flex items-center gap-3">
            <div className={`${colorClasses[recommendedPlan.color]} p-2 rounded-full`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-semibold">{triggerInfo.title}</p>
              <p className="text-sm text-muted-foreground">{triggerInfo.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleViewAllPlans}
              data-testid="button-view-plans"
            >
              View Plans
            </Button>
            <Button 
              size="sm" 
              onClick={() => handleUpgrade(recommendedPlan.tier)}
              className={`${colorClasses[recommendedPlan.color]} text-white`}
              data-testid="button-upgrade-now"
            >
              Upgrade Now
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'modal') {
    return (
      <Dialog open={isVisible} onOpenChange={(open) => !open && handleDismiss()}>
        <DialogContent className="sm:max-w-lg" data-testid="modal-smart-paywall">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className={`${colorClasses[recommendedPlan.color]} p-3 rounded-full`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl">{triggerInfo.title}</DialogTitle>
                <DialogDescription>{triggerInfo.subtitle}</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {context?.creditsRemaining !== undefined && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Credits Used Today</span>
                  <span className="font-medium">
                    {(context.creditsLimit || 3) - context.creditsRemaining} / {context.creditsLimit || 3}
                  </span>
                </div>
                <Progress 
                  value={((context.creditsLimit || 3) - context.creditsRemaining) / (context.creditsLimit || 3) * 100} 
                  className="h-2"
                />
              </div>
            )}

            <Card className="border-2 border-primary">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Icon className={`w-5 h-5 text-${recommendedPlan.color}-500`} />
                    {recommendedPlan.name}
                  </CardTitle>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{recommendedPlan.price}</p>
                    <p className="text-xs text-muted-foreground">/month</p>
                  </div>
                </div>
                <Badge variant="secondary" className="w-fit">
                  <Star className="w-3 h-3 mr-1" />
                  {recommendedPlan.highlight}
                </Badge>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2">
                  {recommendedPlan.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Lock className="w-4 h-4" />
              <span>Cancel anytime • 7-day money back guarantee</span>
            </div>
          </div>

          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={handleViewAllPlans}
              data-testid="button-modal-compare"
            >
              Compare Plans
            </Button>
            <Button 
              className={`flex-1 ${colorClasses[recommendedPlan.color]} text-white`}
              onClick={() => handleUpgrade(recommendedPlan.tier)}
              data-testid="button-modal-upgrade"
            >
              Upgrade to {recommendedPlan.name}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Card 
      className={`relative bg-gradient-to-br ${urgencyColors[triggerInfo.urgency]} border-2 overflow-hidden`}
      data-testid="card-smart-paywall"
    >
      <button
        onClick={handleDismiss}
        className="absolute top-3 right-3 p-1 hover:bg-black/10 rounded z-10"
        data-testid="button-dismiss-inline"
      >
        <X className="w-4 h-4" />
      </button>

      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className={`${colorClasses[recommendedPlan.color]} p-3 rounded-full`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="pr-8">
            <CardTitle className="text-lg">{triggerInfo.title}</CardTitle>
            <CardDescription>{triggerInfo.subtitle}</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {context?.creditsRemaining !== undefined && (
          <div className="bg-white/50 dark:bg-black/20 rounded-lg p-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="flex items-center gap-1">
                <Zap className="w-4 h-4" />
                Daily AI Credits
              </span>
              <span className="font-medium">
                {context.creditsRemaining} remaining
              </span>
            </div>
            <Progress 
              value={context.creditsRemaining / (context.creditsLimit || 3) * 100} 
              className="h-2"
            />
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Timer className="w-3 h-3" />
              Resets at midnight UTC
            </p>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold">{recommendedPlan.name}</p>
              <p className="text-sm text-muted-foreground">{recommendedPlan.highlight}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold">{recommendedPlan.price}</p>
              <p className="text-xs text-muted-foreground">/month</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {recommendedPlan.benefits.slice(0, 4).map((benefit, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-xs">
                <CheckCircle className="w-3 h-3 text-green-500 shrink-0" />
                <span className="truncate">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={handleViewAllPlans}
            data-testid="button-inline-compare"
          >
            Compare Plans
          </Button>
          <Button 
            className={`flex-1 ${colorClasses[recommendedPlan.color]} text-white`}
            onClick={() => handleUpgrade(recommendedPlan.tier)}
            data-testid="button-inline-upgrade"
          >
            <Unlock className="w-4 h-4 mr-1" />
            Upgrade
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          7-day money back guarantee • Cancel anytime
        </p>
      </CardContent>
    </Card>
  );
}

export function useSmartPaywall() {
  const { user } = useAuth();
  const [paywallState, setPaywallState] = useState<{
    isOpen: boolean;
    trigger: PaywallTrigger;
    feature: string;
    context?: PaywallContext;
    variant: 'inline' | 'modal' | 'banner';
  } | null>(null);

  const userTier = user ? getUserTier(user as any) : 'free';
  const isFreeUser = userTier === 'free';

  const showPaywall = (
    trigger: PaywallTrigger,
    feature: string,
    context?: PaywallContext,
    variant: 'inline' | 'modal' | 'banner' = 'modal'
  ) => {
    if (!isFreeUser) return;
    setPaywallState({ isOpen: true, trigger, feature, context, variant });
  };

  const hidePaywall = () => {
    setPaywallState(null);
  };

  const checkCreditsAndShowPaywall = (creditsRemaining: number, creditsLimit: number, feature: string) => {
    if (!isFreeUser) return false;
    
    if (creditsRemaining === 0) {
      showPaywall('credits_exhausted', feature, { creditsRemaining, creditsLimit }, 'modal');
      return true;
    }
    if (creditsRemaining === 1) {
      showPaywall('credits_low', feature, { creditsRemaining, creditsLimit }, 'banner');
      return true;
    }
    return false;
  };

  return {
    isFreeUser,
    paywallState,
    showPaywall,
    hidePaywall,
    checkCreditsAndShowPaywall,
    PaywallComponent: paywallState ? (
      <SmartPaywall
        trigger={paywallState.trigger}
        feature={paywallState.feature}
        context={paywallState.context}
        variant={paywallState.variant}
        onDismiss={hidePaywall}
      />
    ) : null
  };
}

export function CreditExhaustedPaywall({ creditsUsed, creditsLimit }: { creditsUsed: number; creditsLimit: number }) {
  return (
    <SmartPaywall
      trigger="credits_exhausted"
      feature="ai_credits"
      context={{ creditsRemaining: 0, creditsLimit }}
      variant="inline"
    />
  );
}

export function FeatureLockedPaywall({ featureName }: { featureName: string }) {
  return (
    <SmartPaywall
      trigger="feature_locked"
      feature={featureName}
      context={{ featureName }}
      variant="inline"
    />
  );
}
