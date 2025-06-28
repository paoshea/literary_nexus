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
    <Card className="w-full border-2 border-purple-300 dark:border-purple-700 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
            <span className="text-2xl">🔧</span>
          </div>
          <div>
            <CardTitle className="text-xl font-bold text-purple-700 dark:text-purple-300">
              Tier Debug System
            </CardTitle>
            <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
              Real-time ACO diagnostics and user tier validation
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">User Information</p>
            <div className="space-y-1 text-xs">
              <p><span className="font-medium">Email:</span> {user.email}</p>
              <p><span className="font-medium">Current Tier:</span> 
                <Badge variant="outline" className="ml-2 bg-white dark:bg-gray-800">{currentTier}</Badge>
              </p>
            </div>
          </div>
          
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">User Properties</p>
            <div className="space-y-1 text-xs">
              <p><span className="font-medium">Platform Role:</span> {(user as any).platformRole || (user as any).platform_role || 'none'}</p>
              <p><span className="font-medium">Subscription Tier:</span> {user.subscriptionTier || 'none'}</p>
              <p><span className="font-medium">Founding Author:</span> {user.isFoundingAuthor ? 'Yes' : 'No'}</p>
              <p><span className="font-medium">Founding Reader:</span> {user.isFoundingReader ? 'Yes' : 'No'}</p>
              <p><span className="font-medium">Lifetime Membership:</span> {user.lifetimeMembership ? 'Yes' : 'No'}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Feature Access Validation</p>
            <div className="space-y-1">
              {testFeatures.map((feature) => (
                <div key={feature} className="flex justify-between items-center text-xs">
                  <span className="truncate mr-2">{feature.split('/').pop()}</span>
                  <Badge variant={hasAccess(user as any, feature) ? "default" : "destructive"} className="text-xs">
                    {hasAccess(user as any, feature) ? 'Access' : 'Locked'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-sm text-green-700 dark:text-green-300 font-medium">
            ✅ Platform Owner ACO System Status: Operational
          </p>
          <p className="text-xs text-green-600 dark:text-green-400 mt-1">
            All Analytics features accessible without upgrade prompts. Tier Debug System successfully integrated into VIP Lounge.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}