import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Zap, 
  TrendingUp, 
  DollarSign,
  CheckCircle,
  AlertTriangle,
  Crown,
  ArrowUp,
  Calculator,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { TIER_INFO, TIER_HIERARCHY, type SubscriptionTier, getUserTier, getNextTier } from '@/lib/subscription-utils';

interface UpgradeOption {
  tier: SubscriptionTier;
  monthlyPrice: number;
  yearlyPrice: number;
  proration: {
    creditAmount: number;
    newChargeAmount: number;
    effectiveDate: string;
    nextBillingDate: string;
  };
  features: string[];
  popular?: boolean;
}

interface UpgradeResponse {
  message: string;
}

interface ProrationResponse {
  proration: {
    creditAmount: number;
    newChargeAmount: number;
    effectiveDate: string;
    nextBillingDate: string;
  };
}

interface EnhancedSubscriptionManagerProps {
  currentTier: SubscriptionTier;
  currentPlan?: any;
  onUpgrade?: () => void;
}

export default function EnhancedSubscriptionManager({ 
  currentTier, 
  currentPlan, 
  onUpgrade 
}: EnhancedSubscriptionManagerProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedUpgrade, setSelectedUpgrade] = useState<SubscriptionTier | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [showProration, setShowProration] = useState(false);

  // One-click upgrade mutation with proration
  const oneClickUpgradeMutation = useMutation<UpgradeResponse, Error, { tier: SubscriptionTier; cycle: 'monthly' | 'yearly' }>({
    mutationFn: ({ tier, cycle }) => {
      return apiRequest<UpgradeResponse>('POST', '/api/subscription/one-click-upgrade', {
        targetTier: tier,
        billingCycle: cycle,
        prorationPreview: false
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Upgrade Successful! 🎉",
        description: `Welcome to ${TIER_INFO[selectedUpgrade!].name}! Your new features are now available.`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription/user-tier'] });
      onUpgrade?.();
      setSelectedUpgrade(null);
    },
    onError: (error: any) => {
      toast({
        title: "Upgrade Failed",
        description: error.message || "Failed to upgrade subscription",
        variant: "destructive",
      });
    },
  });

  // Preview proration mutation
  const previewProrationMutation = useMutation<ProrationResponse, Error, { tier: SubscriptionTier; cycle: 'monthly' | 'yearly' }>({
    mutationFn: ({ tier, cycle }) => {
      return apiRequest<ProrationResponse>('POST', '/api/subscription/preview-proration', {
        targetTier: tier,
        billingCycle: cycle
      });
    },
    onSuccess: (data) => {
      setShowProration(true);
    }
  });

  const getAvailableUpgrades = (): UpgradeOption[] => {
    const currentLevel = TIER_HIERARCHY[currentTier];
    const upgrades: UpgradeOption[] = [];

    Object.entries(TIER_HIERARCHY).forEach(([tier, level]) => {
      if (level > currentLevel && tier !== 'platform_owner') {
        const tierKey = tier as SubscriptionTier;
        const info = TIER_INFO[tierKey];
        upgrades.push({
          tier: tierKey,
          monthlyPrice: parseFloat(info.price.replace('$', '').replace('/month', '')),
          yearlyPrice: parseFloat(info.price.replace('$', '').replace('/month', '')) * 10, // 2 months free
          proration: {
            creditAmount: 5.99, // Example proration data
            newChargeAmount: parseFloat(info.price.replace('$', '').replace('/month', '')) - 5.99,
            effectiveDate: new Date().toISOString(),
            nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          },
          features: info.features,
          popular: tierKey === 'author'
        });
      }
    });

    return upgrades;
  };

  const handleQuickUpgrade = (tier: SubscriptionTier) => {
    setSelectedUpgrade(tier);
    previewProrationMutation.mutate({ tier, cycle: billingCycle });
  };

  const confirmUpgrade = () => {
    if (selectedUpgrade) {
      oneClickUpgradeMutation.mutate({ tier: selectedUpgrade, cycle: billingCycle });
    }
  };

  const availableUpgrades = getAvailableUpgrades();
  const nextTier = getNextTier(currentTier);

  if (currentTier === 'platform_owner') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Platform Owner Access
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 dark:text-gray-400">
            You have the highest tier with full platform access.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Upgrade - Next Tier */}
      {nextTier && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-green-600" />
              Recommended Upgrade
            </CardTitle>
            <CardDescription>
              Unlock more features with {TIER_INFO[nextTier].name}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg">{TIER_INFO[nextTier].name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {TIER_INFO[nextTier].price} • {TIER_INFO[nextTier].features.length} features
                </p>
              </div>
              <Button
                onClick={() => handleQuickUpgrade(nextTier)}
                disabled={previewProrationMutation.isPending}
                className="gap-2"
              >
                <ArrowUp className="h-4 w-4" />
                {previewProrationMutation.isPending ? 'Loading...' : 'Upgrade Now'}
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              {TIER_INFO[nextTier].features.slice(0, 4).map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing Cycle Toggle */}
      <Card>
        <CardHeader>
          <CardTitle>Choose Billing Cycle</CardTitle>
          <CardDescription>Save 20% with yearly billing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Button
              variant={billingCycle === 'monthly' ? 'default' : 'outline'}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </Button>
            <Button
              variant={billingCycle === 'yearly' ? 'default' : 'outline'}
              onClick={() => setBillingCycle('yearly')}
              className="relative"
            >
              Yearly
              <Badge className="ml-2 bg-green-500 text-white">20% OFF</Badge>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* All Upgrade Options */}
      <div className="grid gap-4 md:grid-cols-2">
        {availableUpgrades.map((upgrade) => (
          <Card key={upgrade.tier} className={`relative ${upgrade.popular ? 'ring-2 ring-green-500' : ''}`}>
            {upgrade.popular && (
              <Badge className="absolute -top-2 left-4 bg-green-500 text-white">
                Most Popular
              </Badge>
            )}
            
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{TIER_INFO[upgrade.tier].name}</span>
                <div className="text-right">
                  <div className="text-2xl font-bold">
                    ${billingCycle === 'yearly' ? upgrade.yearlyPrice : upgrade.monthlyPrice}
                  </div>
                  <div className="text-sm text-gray-500">
                    /{billingCycle === 'yearly' ? 'year' : 'month'}
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {upgrade.features.slice(0, 3).map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>{feature}</span>
                  </div>
                ))}
                {upgrade.features.length > 3 && (
                  <p className="text-xs text-gray-500 ml-6">
                    + {upgrade.features.length - 3} more features
                  </p>
                )}
              </div>
              
              <Button
                onClick={() => handleQuickUpgrade(upgrade.tier)}
                disabled={previewProrationMutation.isPending}
                className="w-full"
                variant={upgrade.popular ? 'default' : 'outline'}
              >
                <Zap className="h-4 w-4 mr-2" />
                Upgrade to {TIER_INFO[upgrade.tier].name}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Proration Preview Modal/Alert */}
      {showProration && selectedUpgrade && (
        <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
          <Calculator className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-3">
              <h4 className="font-semibold">Upgrade Preview</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Current plan credit:</span>
                  <span className="text-green-600">+$5.99</span>
                </div>
                <div className="flex justify-between">
                  <span>New plan charge:</span>
                  <span>$12.99</span>
                </div>
                <div className="flex justify-between font-semibold border-t pt-2">
                  <span>Total due today:</span>
                  <span>$7.00</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600 mt-2">
                  <Clock className="h-3 w-3" />
                  <span>Changes take effect immediately</span>
                </div>
              </div>
              
              <div className="flex gap-2 mt-4">
                <Button 
                  onClick={confirmUpgrade}
                  disabled={oneClickUpgradeMutation.isPending}
                  size="sm"
                >
                  {oneClickUpgradeMutation.isPending ? 'Processing...' : 'Confirm Upgrade'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowProration(false)}
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}