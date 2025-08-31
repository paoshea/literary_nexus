import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Zap, 
  ArrowRight, 
  Crown, 
  Lock, 
  TrendingUp,
  Star,
  AlertTriangle
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getUserTier, getNextTier, TIER_INFO } from '@/lib/subscription-utils';
import type { AuthenticatedUser } from '@shared/schema';

interface ContextualUpgradePromptProps {
  feature: string;
  context: 'limit-reached' | 'feature-locked' | 'usage-high' | 'recommendation';
  customMessage?: string;
  showInline?: boolean;
}

export default function ContextualUpgradePrompt({ 
  feature, 
  context, 
  customMessage,
  showInline = false 
}: ContextualUpgradePromptProps) {
  const { user } = useAuth();
  
  if (!user) return null;
  
  const userTier = getUserTier(user);
  const nextTier = getNextTier(userTier);
  const nextTierInfo = nextTier ? TIER_INFO[nextTier] : null;
  
  if (!nextTier || !nextTierInfo) return null;

  const getContextMessage = () => {
    switch (context) {
      case 'limit-reached':
        return `You've reached your ${feature} limit on the ${TIER_INFO[userTier].name} plan.`;
      case 'feature-locked':
        return `${feature} is available with ${nextTierInfo.name} and above.`;
      case 'usage-high':
        return `You're using ${feature} heavily. Consider upgrading for more capacity.`;
      case 'recommendation':
        return `Unlock ${feature} and more advanced features with ${nextTierInfo.name}.`;
      default:
        return customMessage || `Upgrade to ${nextTierInfo.name} for enhanced ${feature}.`;
    }
  };

  const getContextIcon = () => {
    switch (context) {
      case 'limit-reached':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'feature-locked':
        return <Lock className="h-4 w-4 text-amber-500" />;
      case 'usage-high':
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'recommendation':
        return <Star className="h-4 w-4 text-green-500" />;
      default:
        return <Zap className="h-4 w-4 text-primary" />;
    }
  };

  const getContextVariant = () => {
    switch (context) {
      case 'limit-reached':
        return 'border-red-200 bg-red-50 dark:bg-red-900/20';
      case 'feature-locked':
        return 'border-amber-200 bg-amber-50 dark:bg-amber-900/20';
      case 'usage-high':
        return 'border-blue-200 bg-blue-50 dark:bg-blue-900/20';
      case 'recommendation':
        return 'border-green-200 bg-green-50 dark:bg-green-900/20';
      default:
        return 'border-primary/20 bg-primary/5';
    }
  };

  if (showInline) {
    return (
      <Alert className={`${getContextVariant()} mb-4`}>
        {getContextIcon()}
        <AlertDescription className="flex items-center justify-between">
          <span>{getContextMessage()}</span>
          <Button size="sm" variant="outline" asChild>
            <Link href="/subscription-management">
              <Crown className="h-3 w-3 mr-1" />
              Upgrade to {nextTierInfo.name}
            </Link>
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className={`${getContextVariant()} border-2`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getContextIcon()}
            <CardTitle className="text-lg">Upgrade Available</CardTitle>
          </div>
          <Badge variant="outline" className="bg-white/50">
            {nextTierInfo.name}
          </Badge>
        </div>
        <CardDescription>{getContextMessage()}</CardDescription>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div>
            <h4 className="font-medium mb-2">What you'll get with {nextTierInfo.name}:</h4>
            <ul className="space-y-1">
              {nextTierInfo.features.slice(0, 3).map((feat, index) => (
                <li key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                  <ArrowRight className="h-3 w-3 mr-2 text-green-500" />
                  {feat}
                </li>
              ))}
              {nextTierInfo.features.length > 3 && (
                <li className="text-sm text-gray-500 italic">
                  +{nextTierInfo.features.length - 3} more features
                </li>
              )}
            </ul>
          </div>
          
          <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
            <div>
              <span className="text-2xl font-bold">{nextTierInfo.price}</span>
              {nextTier !== 'platform_owner' && (
                <span className="text-sm text-gray-500 ml-1">per month</span>
              )}
            </div>
            <Button asChild>
              <Link href="/subscription-management">
                <Crown className="h-4 w-4 mr-2" />
                Upgrade Now
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Specific prompt components for common scenarios
export function BookLimitPrompt() {
  return (
    <ContextualUpgradePrompt 
      feature="book publishing" 
      context="limit-reached"
      showInline
    />
  );
}

export function AnalyticsPrompt() {
  return (
    <ContextualUpgradePrompt 
      feature="advanced analytics" 
      context="feature-locked"
    />
  );
}

export function CollaborationPrompt() {
  return (
    <ContextualUpgradePrompt 
      feature="team collaboration" 
      context="feature-locked"
    />
  );
}

export function RevenueToolsPrompt() {
  return (
    <ContextualUpgradePrompt 
      feature="revenue optimization tools" 
      context="recommendation"
      customMessage="Unlock payment analytics, failed payment recovery, and revenue insights for Self-Publishers and Publishers."
    />
  );
}