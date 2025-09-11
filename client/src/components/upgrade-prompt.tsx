import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Zap, Lock } from "lucide-react";
import { TIER_INFO, type SubscriptionTier, getNextTier } from "@/lib/subscription-utils";

interface UpgradePromptProps {
  currentTier: SubscriptionTier;
  requiredTier: SubscriptionTier;
  featureName: string;
  children: React.ReactNode;
  className?: string;
}

export function UpgradePrompt({ 
  currentTier, 
  requiredTier, 
  featureName, 
  children, 
  className = "" 
}: UpgradePromptProps) {
  const [isOpen, setIsOpen] = useState(false);
  const nextTier = getNextTier(currentTier);
  const targetTier = nextTier || requiredTier;
  const tierInfo = TIER_INFO[targetTier];

  const handleUpgrade = () => {
    // Navigate to subscription page
    window.location.href = `/subscribe?tier=${targetTier}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className={`relative ${className}`}>
          {children}
          <div className="absolute inset-0 bg-gray-50/80 backdrop-blur-sm rounded-lg flex items-center justify-center">
            <div className="text-center p-4">
              <Lock className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 font-medium">Upgrade Required</p>
              <p className="text-xs text-gray-500">Click to learn more</p>
            </div>
          </div>
        </div>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-600" />
            Upgrade to Access {featureName}
          </DialogTitle>
          <DialogDescription>
            This feature requires a {TIER_INFO[requiredTier].name} subscription or higher.
          </DialogDescription>
        </DialogHeader>
        
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-lg">
              {tierInfo.name} Plan
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                ${tierInfo.price}/month
              </Badge>
            </CardTitle>
            <CardDescription>
              Includes {tierInfo.features.length} premium features to enhance your experience
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-3">
            <div className="space-y-2">
              {tierInfo.features.slice(0, 4).map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>{feature}</span>
                </div>
              ))}
              {tierInfo.features.length > 4 && (
                <p className="text-xs text-gray-500 ml-6">
                  + {tierInfo.features.length - 4} more features
                </p>
              )}
            </div>
            
            <div className="pt-3 border-t">
              <Button onClick={handleUpgrade} className="w-full" size="sm">
                <Crown className="h-4 w-4 mr-2" />
                Upgrade to {tierInfo.name}
              </Button>
            </div>
          </CardContent>
        </Card>
        
        <div className="text-center">
          <p className="text-xs text-gray-500">
            Cancel anytime • 14-day money-back guarantee
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface LockedFeatureCardProps {
  title: string;
  description: string;
  currentTier: SubscriptionTier;
  requiredTier: SubscriptionTier;
  features?: string[];
  className?: string;
}

export function LockedFeatureCard({
  title,
  description,
  currentTier,
  requiredTier,
  features = [],
  className = ""
}: LockedFeatureCardProps) {
  return (
    <UpgradePrompt 
      currentTier={currentTier} 
      requiredTier={requiredTier} 
      featureName={title}
      className={className}
    >
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-gray-400" />
            {title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        {features.length > 0 && (
          <CardContent>
            <ul className="space-y-1 text-sm text-gray-600">
              {features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 bg-gray-300 rounded-full" />
                  {feature}
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>
    </UpgradePrompt>
  );
}

interface UpgradeButtonProps {
  currentTier: SubscriptionTier;
  requiredTier: SubscriptionTier;
  featureName: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
}

export function UpgradeButton({
  currentTier,
  requiredTier,
  featureName,
  variant = "outline",
  size = "sm",
  className = ""
}: UpgradeButtonProps) {
  const nextTier = getNextTier(currentTier);
  const targetTier = nextTier || requiredTier;
  const tierInfo = TIER_INFO[targetTier];

  const handleUpgrade = () => {
    window.location.href = `/subscribe?tier=${targetTier}`;
  };

  return (
    <Button 
      onClick={handleUpgrade} 
      variant={variant} 
      size={size}
      className={className}
    >
      <Crown className="h-4 w-4 mr-2" />
      Upgrade to {tierInfo.name}
    </Button>
  );
}