import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, BarChart3 } from 'lucide-react';
import PaymentAnalyticsDashboard from '@/components/payment-analytics-dashboard';
import { hasAccessToTier, getUserTier } from '@/lib/subscription-utils';

export default function PaymentAnalytics() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Please log in to view payment analytics.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Check if user has access to payment analytics (Publisher tier and above)
  const userTier = getUserTier(user);
  if (userTier !== 'publisher' && userTier !== 'platform_owner') {
    return (
      <div className="container mx-auto p-6">
        <div className="max-w-2xl mx-auto text-center">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-center mb-4">
                <BarChart3 className="h-12 w-12 text-gray-400" />
              </div>
              <CardTitle>Payment Analytics</CardTitle>
              <CardDescription>
                Advanced payment insights and revenue optimization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-900/20">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription>
                  Payment Analytics is available for Publisher tier and above. 
                  Upgrade your subscription to access comprehensive revenue insights, 
                  failed payment recovery tools, and optimization recommendations.
                </AlertDescription>
              </Alert>
              
              <div className="space-y-3 pt-4">
                <h4 className="font-semibold">Payment Analytics Features:</h4>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Real-time revenue tracking and trends</li>
                  <li>• Subscription tier performance analysis</li>
                  <li>• Customer lifetime value calculations</li>
                  <li>• Churn rate monitoring and alerts</li>
                  <li>• Failed payment recovery workflows</li>
                  <li>• Revenue optimization insights</li>
                  <li>• Advanced payment method analytics</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <PaymentAnalyticsDashboard />
    </div>
  );
}