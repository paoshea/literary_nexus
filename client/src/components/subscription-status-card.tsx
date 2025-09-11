import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Crown, 
  Zap, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  CreditCard,
  Calendar
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getUserTier, getNextTier, TIER_INFO } from '@/lib/subscription-utils';
import type { AuthenticatedUser } from '@shared/schema';

interface SubscriptionStatusCardProps {
  showUpgradePrompts?: boolean;
  compact?: boolean;
}

interface Subscription {
  id: string;
  status: 'active' | 'cancelled' | 'expired' | 'past_due';
  planId: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  // Add other subscription properties as needed
}

export default function SubscriptionStatusCard({ 
  showUpgradePrompts = true, 
  compact = false 
}: SubscriptionStatusCardProps) {
  const { user } = useAuth();
  const [showFullFeatures, setShowFullFeatures] = useState(false);

  const { data: usage } = useQuery({
    queryKey: ['/api/subscription/usage'],
    enabled: !!user,
  });

  const { data: subscription } = useQuery<Subscription>({
    queryKey: ['/api/subscription/current'],
    enabled: !!user,
  });

  if (!user) return null;

  const userTier = getUserTier(user);
  const nextTier = getNextTier(userTier);
  const tierInfo = TIER_INFO[userTier];
  const nextTierInfo = nextTier ? TIER_INFO[nextTier] : null;

  const getStatusColor = (tier: string) => {
    switch (tier) {
      case 'free': return 'bg-gray-100 text-gray-800';
      case 'reader': return 'bg-blue-100 text-blue-800';
      case 'author': return 'bg-green-100 text-green-800';
      case 'self_publisher': return 'bg-purple-100 text-purple-800';
      case 'publisher': return 'bg-amber-100 text-amber-800';
      case 'platform_owner': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (compact) {
    return (
      <Card className="border-l-4 border-l-primary">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`px-2 py-1 rounded-md text-sm font-medium ${getStatusColor(userTier)}`}>
                <Crown className="h-3 w-3 inline mr-1" />
                {tierInfo.name}
              </div>
              {subscription?.status === 'active' && (
                <Badge variant="default" className="h-5">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              )}
            </div>
            {showUpgradePrompts && nextTier && (
              <Button size="sm" variant="outline" asChild>
                <Link href="/subscription-management">
                  <Zap className="h-3 w-3 mr-1" />
                  Upgrade
                </Link>
              </Button>
            )}
          </div>
          
          {userTier === 'free' && showUpgradePrompts && (
            <Alert className="mt-3 border-blue-200 bg-blue-50">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-sm">
                Upgrade to unlock advanced features and remove limits.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" />
              Current Plan
            </CardTitle>
            <CardDescription>Manage your subscription and billing</CardDescription>
          </div>
          {subscription && (subscription as any).status && (
            <Badge 
              variant={(subscription as any).status === 'active' ? 'default' : 'destructive'}
              className="h-6"
            >
              {(subscription as any).status === 'active' ? (
                <CheckCircle className="h-3 w-3 mr-1" />
              ) : (
                <AlertTriangle className="h-3 w-3 mr-1" />
              )}
              {(subscription as any).status.charAt(0).toUpperCase() + (subscription as any).status.slice(1)}
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Current Plan Details */}
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
          <div>
            <h3 className="font-semibold text-lg">{tierInfo.name}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Access to {tierInfo.features.length} features
            </p>
            {subscription && (subscription as any).nextBillingDate && (
              <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                <Calendar className="h-3 w-3" />
                Next billing: {new Date((subscription as any).nextBillingDate).toLocaleDateString()}
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{tierInfo.price}</div>
            {userTier !== 'free' && (
              <div className="text-sm text-gray-500">per month</div>
            )}
          </div>
        </div>

        {/* Current Plan Features */}
        <div className="space-y-3">
          <h4 className="font-medium">Current Plan Features:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {tierInfo.features.map((feature, index) => (
              <div key={index} className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                <CheckCircle className="h-3 w-3 mr-2 text-green-500" />
                {feature}
              </div>
            ))}
          </div>
        </div>

        {/* Upgrade Recommendations */}
        {showUpgradePrompts && nextTier && (
          <div className="space-y-3">
            <div className="p-4 border border-green-200 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-green-800 dark:text-green-200">
                    Recommended: {nextTierInfo?.name}
                  </h4>
                  <p className="text-sm text-green-600 dark:text-green-300">
                    {nextTierInfo?.price} • Unlock {nextTierInfo?.features.length} features
                  </p>
                </div>
                <Button size="sm" asChild>
                  <Link href="/subscription-management">
                    <Zap className="h-3 w-3 mr-1" />
                    Upgrade Now
                  </Link>
                </Button>
              </div>
              
              {!showFullFeatures ? (
                <div className="space-y-1">
                  {nextTierInfo?.features.slice(0, 3).map((feature, index) => (
                    <div key={index} className="text-sm text-green-700 dark:text-green-300">
                      • {feature}
                    </div>
                  ))}
                  {nextTierInfo && nextTierInfo.features.length > 3 && (
                    <button
                      onClick={() => setShowFullFeatures(true)}
                      className="text-sm text-green-600 hover:text-green-800 dark:text-green-400 underline"
                    >
                      +{nextTierInfo.features.length - 3} more features
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-1">
                  {nextTierInfo?.features.map((feature, index) => (
                    <div key={index} className="text-sm text-green-700 dark:text-green-300">
                      • {feature}
                    </div>
                  ))}
                  <button
                    onClick={() => setShowFullFeatures(false)}
                    className="text-sm text-green-600 hover:text-green-800 dark:text-green-400 underline"
                  >
                    Show less
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button variant="outline" asChild className="flex-1">
            <Link href="/payment-management">
              <CreditCard className="h-4 w-4 mr-2" />
              Billing
            </Link>
          </Button>
          
          <Button asChild className="flex-1">
            <Link href="/subscription-management">
              <Zap className="h-4 w-4 mr-2" />
              Manage Plan
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}