import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getTierQuotas, getUserTier, getUpgradePressureMessage, getConversionMessage } from "@/lib/subscription-utils";
import { Zap, Sparkles, Crown, TrendingUp, Clock } from "lucide-react";

interface AICreditTrackerProps {
  className?: string;
  showUpgradePrompt?: boolean;
  compact?: boolean;
}

interface DailyStatsResponse {
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  isUnlimited: boolean;
  resetTime: string;
}

function getTimeUntilReset(resetTime: Date): string {
  const now = new Date();
  const diff = resetTime.getTime() - now.getTime();
  
  if (diff < 0) return "soon";
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export default function AICreditTracker({ className = "", showUpgradePrompt = true, compact = false }: AICreditTrackerProps) {
  const { user } = useAuth();
  const [engagementLevel, setEngagementLevel] = useState<'low' | 'medium' | 'high'>('medium');
  
  const { data: dailyStats, isLoading } = useQuery<DailyStatsResponse>({
    queryKey: ['/api/ai-credits/daily-stats'],
    enabled: !!user,
    refetchInterval: 60000
  });

  if (!user) return null;
  
  const userTier = getUserTier(user as any);
  const quotas = getTierQuotas(userTier);
  
  const isUnlimited = dailyStats?.isUnlimited || quotas.aiCreditsDaily === -1;
  const remaining = dailyStats?.remaining || 0;
  const used = dailyStats?.used || 0;
  const limit = dailyStats?.limit || quotas.aiCreditsDaily;
  const percentage = dailyStats?.percentage || 0;
  const resetTime = dailyStats?.resetTime ? new Date(dailyStats.resetTime) : null;
  
  const isNearLimit = percentage > 80;
  
  if (compact) {
    if (isLoading) {
      return (
        <div className={`flex items-center gap-2 ${className}`}>
          <Zap className="h-4 w-4 text-blue-500 animate-pulse" />
          <span className="text-sm font-medium">...</span>
        </div>
      );
    }

    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Zap className={`h-4 w-4 ${isUnlimited ? 'text-yellow-500' : isNearLimit ? 'text-orange-500' : 'text-blue-500'}`} />
        <span className="text-sm font-medium">
          {isUnlimited ? '∞' : `${remaining}/${limit}`} AI
        </span>
        {isNearLimit && !isUnlimited && (
          <Badge variant="outline" className="text-xs">
            Low
          </Badge>
        )}
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className={`h-5 w-5 ${isUnlimited ? 'text-yellow-500' : 'text-blue-500'}`} />
            <CardTitle className="text-base">AI Credits</CardTitle>
          </div>
          {isUnlimited && (
            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
              <Crown className="h-3 w-3 mr-1" />
              Unlimited
            </Badge>
          )}
        </div>
        <CardDescription>
          {isUnlimited 
            ? "Unlimited AI interactions with your current plan"
            : `Daily AI interactions: ${remaining} of ${limit} remaining`
          }
        </CardDescription>
      </CardHeader>
      
      {!isUnlimited && (
        <CardContent className="space-y-4">
          {isLoading ? (
            <div className="text-center text-sm text-muted-foreground py-4">
              Loading credit usage...
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Daily Usage</span>
                  <span className={isNearLimit ? 'text-orange-600 font-medium' : 'text-muted-foreground'}>
                    {used}/{limit}
                  </span>
                </div>
                <Progress 
                  value={percentage} 
                  className={`h-2 ${isNearLimit ? '[&>div]:bg-orange-500' : '[&>div]:bg-blue-500'}`} 
                />
          </div>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="text-center p-2 bg-muted rounded-lg">
              <div className="font-medium text-blue-600">{quotas.voiceAISessions}</div>
              <div className="text-xs text-muted-foreground">Voice AI Sessions</div>
            </div>
            <div className="text-center p-2 bg-muted rounded-lg">
              <div className="font-medium text-purple-600">{quotas.aiPersonalities}</div>
              <div className="text-xs text-muted-foreground">AI Personalities</div>
            </div>
          </div>
          
          {/* Upgrade Pressure Point */}
          {showUpgradePrompt && isNearLimit && (
            <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-blue-500 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                    {getUpgradePressureMessage('ai_credits', userTier)}
                  </p>
                  <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                    {getConversionMessage(userTier, engagementLevel)}
                  </p>
                </div>
              </div>
              <Button size="sm" className="mt-2 w-full" variant="outline">
                <TrendingUp className="h-3 w-3 mr-1" />
                View Upgrade Options
              </Button>
            </div>
          )}
          
              {/* Reset Information */}
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>
                  Resets {resetTime ? `in ${getTimeUntilReset(resetTime)}` : 'at midnight UTC'}
                </span>
              </div>
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
}