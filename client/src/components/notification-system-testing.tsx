import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Bell, 
  Mail, 
  Smartphone, 
  Target, 
  Users, 
  DollarSign, 
  TrendingUp,
  BarChart3,
  CheckCircle,
  XCircle,
  Clock,
  Zap,
  Settings,
  TestTube
} from "lucide-react";

interface NotificationTestResult {
  id: string;
  status: 'success' | 'error' | 'pending';
  message: string;
  timestamp: Date;
  details?: any;
}

interface NotificationTestResponse {
  message: string;
}

export function NotificationSystemTesting() {
  const { toast } = useToast();
  const [testResults, setTestResults] = useState<NotificationTestResult[]>([]);
  const [activeTest, setActiveTest] = useState<string | null>(null);

  const triggerNotification = useMutation<NotificationTestResponse, Error, string>({
    mutationFn: (endpoint: string) => {
      return apiRequest<NotificationTestResponse>("POST", `/api/notifications/test/${endpoint}`);
    },
    onSuccess: (data, variables) => {
      const result: NotificationTestResult = {
        id: `${variables}-${Date.now()}`,
        status: 'success',
        message: data.message || 'Notification triggered successfully',
        timestamp: new Date(),
        details: data
      };
      
      setTestResults(prev => [result, ...prev].slice(0, 10));
      toast({
        title: "✅ Notification Sent",
        description: result.message,
        variant: "default",
      });
      setActiveTest(null);
    },
    onError: (error: any, variables) => {
      const result: NotificationTestResult = {
        id: `${variables}-${Date.now()}`,
        status: 'error',
        message: error.message || 'Failed to trigger notification',
        timestamp: new Date(),
        details: error
      };
      
      setTestResults(prev => [result, ...prev].slice(0, 10));
      toast({
        title: "❌ Notification Failed",
        description: result.message,
        variant: "destructive",
      });
      setActiveTest(null);
    },
  });

  const handleTestNotification = (endpoint: string, testId: string) => {
    setActiveTest(testId);
    triggerNotification.mutate(endpoint);
  };

  const clearResults = () => {
    setTestResults([]);
    toast({
      title: "Test Results Cleared",
      description: "Notification test history has been cleared",
    });
  };

  const notificationTests = [
    {
      id: "all",
      endpoint: "all",
      title: "Test All Notifications",
      description: "Trigger comprehensive notification suite",
      icon: Zap,
      color: "bg-purple-500",
      tier: "Platform Owner",
      features: [
        "Author writing progress",
        "Weekly summary reports", 
        "Reader engagement alerts",
        "Sales milestone notifications"
      ]
    },
    {
      id: "author-progress",
      endpoint: "author-progress", 
      title: "Author Writing Progress",
      description: "Daily writing goal tracking with encouragement",
      icon: Target,
      color: "bg-blue-500",
      tier: "Author Tier",
      features: [
        "Words written tracking",
        "Goal progress percentage",
        "Writing streak monitoring",
        "Personalized motivation"
      ]
    },
    {
      id: "weekly-summary",
      endpoint: "weekly-summary",
      title: "Weekly Progress Summary", 
      description: "Comprehensive weekly analytics report",
      icon: BarChart3,
      color: "bg-green-500",
      tier: "Author Tier",
      features: [
        "Total weekly word count",
        "Chapters completed",
        "Daily average analysis",
        "Next week goal setting"
      ]
    },
    {
      id: "reader-engagement",
      endpoint: "reader-engagement",
      title: "Reader Engagement Alert",
      description: "Real-time reader interaction notifications",
      icon: Users,
      color: "bg-orange-500", 
      tier: "Author Tier",
      features: [
        "Comment notifications",
        "Reading time analytics",
        "Reader retention metrics",
        "Engagement insights"
      ]
    },
    {
      id: "sales-milestone",
      endpoint: "sales-milestone",
      title: "Sales Milestone Achievement",
      description: "Revenue tracking and celebration alerts",
      icon: DollarSign,
      color: "bg-emerald-500",
      tier: "Self-Publisher Tier",
      features: [
        "Revenue milestone tracking",
        "Sales count analysis", 
        "Monthly growth metrics",
        "Next milestone targets"
      ]
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="h-6 w-6" />
            Enhanced Notification System Testing
          </h2>
          <p className="text-muted-foreground mt-1">
            Test tier-specific notifications with real email delivery and in-app alerts
          </p>
        </div>
        <Badge variant="outline" className="px-3 py-1">
          <Settings className="h-3 w-3 mr-1" />
          Platform Owner Access
        </Badge>
      </div>

      {/* System Status */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950/20 dark:to-green-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <TestTube className="h-5 w-5" />
            Notification System Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <Mail className="h-6 w-6 mx-auto mb-2 text-blue-500" />
              <div className="font-semibold">Email Service</div>
              <Badge variant="default" className="mt-1">Active</Badge>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <Smartphone className="h-6 w-6 mx-auto mb-2 text-green-500" />
              <div className="font-semibold">In-App Notifications</div>
              <Badge variant="default" className="mt-1">Active</Badge>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <TrendingUp className="h-6 w-6 mx-auto mb-2 text-purple-500" />
              <div className="font-semibold">Analytics Integration</div>
              <Badge variant="default" className="mt-1">Active</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {notificationTests.map((test) => {
          const Icon = test.icon;
          const isLoading = activeTest === test.id;
          
          return (
            <Card key={test.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${test.color}`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{test.title}</CardTitle>
                      <Badge variant="secondary" className="mt-1">
                        {test.tier}
                      </Badge>
                    </div>
                  </div>
                </div>
                <CardDescription className="mt-2">
                  {test.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Features List */}
                  <div className="space-y-2">
                    <div className="font-medium text-sm">Test Features:</div>
                    <ul className="space-y-1">
                      {test.features.map((feature, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                          <div className="w-1 h-1 bg-primary rounded-full" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Test Button */}
                  <Button
                    onClick={() => handleTestNotification(test.endpoint, test.id)}
                    disabled={isLoading || triggerNotification.isPending}
                    className="w-full"
                    variant={test.id === "all" ? "default" : "outline"}
                  >
                    {isLoading ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2" />
                        Testing...
                      </>
                    ) : (
                      <>
                        <TestTube className="h-4 w-4 mr-2" />
                        Run Test
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Test Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Test Results History
            </CardTitle>
            {testResults.length > 0 && (
              <Button variant="outline" size="sm" onClick={clearResults}>
                Clear History
              </Button>
            )}
          </div>
          <CardDescription>
            Recent notification test results and delivery status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {testResults.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <TestTube className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No test results yet. Run a notification test to see results here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {testResults.map((result) => (
                <div key={result.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-shrink-0">
                    {result.status === 'success' ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : result.status === 'error' ? (
                      <XCircle className="h-5 w-5 text-red-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{result.message}</div>
                    <div className="text-xs text-muted-foreground">
                      {result.timestamp.toLocaleTimeString()}
                      {result.details?.userId && ` • User: ${result.details.userId}`}
                    </div>
                  </div>
                  <Badge variant={result.status === 'success' ? 'default' : 'destructive'}>
                    {result.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Implementation Notes */}
      <Card className="bg-gray-50 dark:bg-gray-900">
        <CardHeader>
          <CardTitle className="text-lg">System Implementation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-medium mb-2">✅ Active Features:</div>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Tier-specific notification templates</li>
                <li>• Email delivery with HTML formatting</li>
                <li>• In-app notification creation</li>
                <li>• Dynamic content personalization</li>
                <li>• Real-time testing interface</li>
              </ul>
            </div>
            <div>
              <div className="font-medium mb-2">🚀 Upcoming Enhancements:</div>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Scheduled notification triggers</li>
                <li>• Advanced analytics integration</li>
                <li>• A/B testing framework</li>
                <li>• Delivery tracking & metrics</li>
                <li>• Machine learning optimization</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}