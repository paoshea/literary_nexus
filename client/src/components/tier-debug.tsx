import { useAuth } from "@/hooks/useAuth";
import { getUserTier, hasAccess } from "@/lib/subscription-utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function TierDebug() {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || !user) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Tier Debug</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Not authenticated</p>
        </CardContent>
      </Card>
    );
  }

  const currentTier = getUserTier(user as any);
  
  // Test some key features
  const testFeatures = [
    '/ai-assistant',
    '/reading-timer',
    '/tag-recommendations',
    '/custom-reporting-dashboard',
    '/data-export-center',
    '/prediction-reports'
  ];

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Tier Debug Info</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium">Email:</p>
          <p className="text-xs text-gray-600">{user.email}</p>
        </div>
        
        <div>
          <p className="text-sm font-medium">Current Tier:</p>
          <Badge variant="outline">{currentTier}</Badge>
        </div>
        
        <div>
          <p className="text-sm font-medium">User Properties:</p>
          <div className="text-xs space-y-1">
            <p>Platform Role: {(user as any).platformRole || (user as any).platform_role || 'none'}</p>
            <p>Subscription Tier: {user.subscriptionTier || 'none'}</p>
            <p>Founding Author: {user.isFoundingAuthor ? 'true' : 'false'}</p>
            <p>Founding Reader: {user.isFoundingReader ? 'true' : 'false'}</p>
            <p>Lifetime Membership: {user.lifetimeMembership ? 'true' : 'false'}</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium">Feature Access:</p>
          <div className="space-y-1">
            {testFeatures.map((feature) => (
              <div key={feature} className="flex justify-between text-xs">
                <span>{feature.split('/').pop()}</span>
                <Badge variant={hasAccess(user as any, feature) ? "default" : "destructive"}>
                  {hasAccess(user as any, feature) ? 'Access' : 'Locked'}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}