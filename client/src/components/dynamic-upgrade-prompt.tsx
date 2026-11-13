import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  X, 
  TrendingUp, 
  Zap,
  Users,
  Crown,
  ArrowRight
} from "lucide-react";
import { useAICredits } from "@/hooks/useAICredits";

interface UpgradePromptContext {
  trigger: 'credit_exhausted' | 'feature_blocked' | 'high_usage' | 'engagement';
  feature?: string;
  message: string;
  urgency: 'low' | 'medium' | 'high';
  recommendedPlan: 'reader' | 'author' | 'self_publisher';
}

const PLAN_INFO = {
  reader: {
    name: 'Reader Pro',
    price: '$4.99/month',
    icon: Users,
    color: 'blue',
    benefits: [
      '10 Daily AI Conversations',
      'Unlimited Book Clubs',
      'Enhanced Mobile Reader',
      'Advanced Achievements'
    ]
  },
  author: {
    name: 'Author',
    price: '$12.99/month',
    icon: Sparkles,
    color: 'emerald',
    benefits: [
      '25 Daily AI Conversations',
      'Full Writing Toolkit',
      'Photo Stories',
      'Writing Analytics'
    ]
  },
  self_publisher: {
    name: 'Self-Publisher Pro',
    price: '$24.99/month',
    icon: Crown,
    color: 'amber',
    benefits: [
      '50 Daily AI Conversations',
      'Publishing Marketplace',
      'Sales Analytics',
      'Business Tools'
    ]
  }
};

export function DynamicUpgradePrompt() {
  const { dailyStats: credits, isLoading } = useAICredits();
  const [promptContext, setPromptContext] = useState<UpgradePromptContext | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);
  const [lastShownTime, setLastShownTime] = useState<number>(0);

  useEffect(() => {
    if (isLoading || isDismissed) return;

    const now = Date.now();
    const minTimeBetweenPrompts = 30 * 60 * 1000; // 30 minutes

    if (now - lastShownTime < minTimeBetweenPrompts) return;

    // Detect upgrade opportunities
    if (credits && credits.remaining === 0 && !credits.isUnlimited) {
      setPromptContext({
        trigger: 'credit_exhausted',
        message: "You've used all your daily AI credits! Upgrade for more conversations.",
        urgency: 'high',
        recommendedPlan: 'reader'
      });
      setLastShownTime(now);
    } else if (credits && credits.remaining === 1 && !credits.isUnlimited) {
      setPromptContext({
        trigger: 'high_usage',
        message: "You're loving our AI features! Get more with Reader Pro.",
        urgency: 'medium',
        recommendedPlan: 'reader'
      });
      setLastShownTime(now);
    }
  }, [credits, isLoading, isDismissed, lastShownTime]);

  const handleDismiss = () => {
    setIsDismissed(true);
    setPromptContext(null);

    // Track dismissal
    fetch('/api/conversion/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'upgrade_prompt_dismissed',
        feature: 'dynamic_upgrade',
        context: { trigger: promptContext?.trigger }
      })
    }).catch(console.error);
  };

  const handleUpgradeClick = () => {
    // Track conversion event
    fetch('/api/conversion/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'upgrade_clicked',
        feature: 'dynamic_upgrade',
        context: { 
          trigger: promptContext?.trigger,
          plan: promptContext?.recommendedPlan
        }
      })
    }).catch(console.error);
  };

  if (!promptContext || isDismissed) return null;

  const planInfo = PLAN_INFO[promptContext.recommendedPlan];
  const Icon = planInfo.icon;

  const urgencyColors = {
    low: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
    medium: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
    high: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
  };

  return (
    <Card 
      className={`${urgencyColors[promptContext.urgency]} border-2 p-4 mb-6 relative`}
      data-testid="card-upgrade-prompt"
    >
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDismiss}
        className="absolute top-2 right-2 h-8 w-8 p-0"
        data-testid="button-dismiss-prompt"
      >
        <X className="h-4 w-4" />
      </Button>

      <div className="flex items-start gap-4 pr-8">
        <div className={`p-3 bg-${planInfo.color}-100 dark:bg-${planInfo.color}-900/30 rounded-lg`}>
          <Icon className={`h-6 w-6 text-${planInfo.color}-600 dark:text-${planInfo.color}-400`} />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-semibold text-gray-900 dark:text-white" data-testid="text-prompt-title">
              {promptContext.message}
            </h3>
            {promptContext.urgency === 'high' && (
              <Badge variant="destructive" className="text-xs" data-testid="badge-urgent">
                Limited Time
              </Badge>
            )}
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
              Upgrade to <span className="font-semibold">{planInfo.name}</span> for just {planInfo.price}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {planInfo.benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <Zap className="h-4 w-4 text-green-600 dark:text-green-400" />
                  {benefit}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              asChild
              size="sm"
              className="gap-2"
              onClick={handleUpgradeClick}
              data-testid="button-upgrade-now"
            >
              <a href="/pricing">
                Upgrade Now
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              asChild
              data-testid="button-compare-plans"
            >
              <a href="/pricing">
                Compare All Plans
              </a>
            </Button>
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            30-day money-back guarantee • Cancel anytime
          </p>
        </div>
      </div>
    </Card>
  );
}
