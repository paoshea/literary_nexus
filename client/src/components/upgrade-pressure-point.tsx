import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  getUserTier, 
  getUpgradePressureMessage, 
  getConversionMessage,
  getNextTier,
  TIER_NAMES,
  TIER_PRICES
} from "@/lib/subscription-utils";
import { 
  Sparkles, TrendingUp, Crown, Zap, Lock, 
  Star, ArrowRight, Gift
} from "lucide-react";

interface UpgradePressurePointProps {
  feature: string;
  trigger: 'limit_reached' | 'feature_preview' | 'enhanced_capability' | 'time_based';
  message?: string;
  className?: string;
  variant?: 'subtle' | 'prominent' | 'urgent';
  showBenefits?: boolean;
  compact?: boolean;
}

export default function UpgradePressurePoint({ 
  feature, 
  trigger, 
  message, 
  className = "",
  variant = 'subtle',
  showBenefits = true,
  compact = false
}: UpgradePressurePointProps) {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  
  if (!user || dismissed) return null;
  
  const userTier = getUserTier(user as any);
  const nextTier = getNextTier(userTier);
  
  if (!nextTier) return null; // Already at highest tier
  
  const pressureMessage = message || getUpgradePressureMessage(feature, userTier);
  const conversionMessage = getConversionMessage(userTier, 'medium');
  
  const benefits = {
    ai_credits: ['Unlimited daily AI conversations', 'Advanced AI analysis', 'Priority AI response time'],
    voice_ai: ['Unlimited voice sessions', 'Advanced pronunciation feedback', 'Multi-language support'],
    collaboration: ['Full editing access', 'Real-time collaboration', 'Team workspace'],
    analytics: ['Advanced analytics dashboard', 'Predictive insights', 'Custom reports'],
    export: ['Multiple export formats', 'Professional layouts', 'White-label options'],
    workflows: ['Automated publishing', 'Custom workflow templates', 'API integrations']
  };
  
  const featureBenefits = benefits[feature as keyof typeof benefits] || [];
  
  if (compact) {
    return (
      <div className={`flex items-center gap-2 p-2 bg-blue-50 dark:bg-blue-950 rounded border border-blue-200 dark:border-blue-800 ${className}`}>
        <Lock className="h-4 w-4 text-blue-500" />
        <span className="text-sm text-blue-800 dark:text-blue-200 flex-1">
          {pressureMessage}
        </span>
        <Button size="sm" variant="outline" className="text-xs">
          Upgrade
        </Button>
      </div>
    );
  }
  
  const variantStyles = {
    subtle: "border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950",
    prominent: "border-purple-200 dark:border-purple-800 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950",
    urgent: "border-orange-200 dark:border-orange-800 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950"
  };
  
  const iconColor = {
    subtle: "text-blue-500",
    prominent: "text-purple-500", 
    urgent: "text-orange-500"
  };
  
  return (
    <Alert className={`${variantStyles[variant]} ${className}`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded ${variant === 'urgent' ? 'bg-orange-100 dark:bg-orange-900' : variant === 'prominent' ? 'bg-purple-100 dark:bg-purple-900' : 'bg-blue-100 dark:bg-blue-900'}`}>
          {variant === 'urgent' ? (
            <Zap className={`h-4 w-4 ${iconColor[variant]}`} />
          ) : variant === 'prominent' ? (
            <Crown className={`h-4 w-4 ${iconColor[variant]}`} />
          ) : (
            <Sparkles className={`h-4 w-4 ${iconColor[variant]}`} />
          )}
        </div>
        
        <div className="flex-1 space-y-2">
          <AlertDescription className="font-medium">
            {pressureMessage}
          </AlertDescription>
          
          {conversionMessage && (
            <p className="text-sm text-muted-foreground">
              {conversionMessage}
            </p>
          )}
          
          {showBenefits && featureBenefits.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Unlock with {TIER_NAMES[nextTier]}:
              </p>
              <div className="grid grid-cols-1 gap-1">
                {featureBenefits.slice(0, 3).map((benefit, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs">
                    <Star className="h-3 w-3 text-yellow-500" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-2 pt-2">
            <Button size="sm" className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              Upgrade to {TIER_NAMES[nextTier]}
              <Badge variant="secondary" className="ml-1 text-xs">
                {TIER_PRICES[nextTier]}
              </Badge>
            </Button>
            
            {variant !== 'urgent' && (
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={() => setDismissed(true)}
                className="text-xs"
              >
                Maybe later
              </Button>
            )}
          </div>
          
          {variant === 'prominent' && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Gift className="h-3 w-3" />
              <span>30-day money-back guarantee</span>
            </div>
          )}
        </div>
      </div>
    </Alert>
  );
}