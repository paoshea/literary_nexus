import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, 
  TrendingUp, 
  Target, 
  Users, 
  DollarSign, 
  BookOpen,
  Zap,
  Mail,
  Smartphone,
  BarChart3
} from "lucide-react";

interface NotificationResponse {
  message: string;
}

export function EnhancedNotificationDemo() {
  const { toast } = useToast();
  const [activeTest, setActiveTest] = useState<string | null>(null);

  const triggerNotification = useMutation<NotificationResponse, Error, string>({
    mutationFn: (endpoint: string) => {
      return apiRequest<NotificationResponse>("POST", `/api/notifications/test/${endpoint}`);
    },
    onSuccess: (data) => {
      toast({
        title: "✅ Notification Triggered",
        description: data.message,
        variant: "default",
      });
      setActiveTest(null);
    },
    onError: (error: any) => {
      toast({
        title: "❌ Notification Failed",
        description: error.message || "Failed to trigger notification",
        variant: "destructive",
      });
      setActiveTest(null);
    },
  });

  const handleTestNotification = (endpoint: string, testId: string) => {
    setActiveTest(testId);
    triggerNotification.mutate(endpoint);
  };

  const notificationTests = [
    {
      id: "all",
      endpoint: "all",
      title: "Test All Notifications",
      description: "Trigger all tier-specific notifications at once",
      icon: Zap,
      color: "bg-purple-500",
      category: "Comprehensive Test",
      features: [
        "Author writing progress alerts",
        "Weekly summary reports", 
        "Reader engagement notifications",
        "Sales milestone alerts"
      ]
    },
    {
      id: "author-progress",
      endpoint: "author-progress", 
      title: "Author Writing Progress",
      description: "Daily writing goal tracking with personalized encouragement",
      icon: Target,
      color: "bg-blue-500",
      category: "Author Tier",
      features: [
        "Words written tracking",
        "Goal progress percentage",
        "Writing streak monitoring",
        "Personalized encouragement"
      ]
    },
    {
      id: "weekly-summary",
      endpoint: "weekly-summary",
      title: "Weekly Progress Summary", 
      description: "Comprehensive weekly writing analytics and insights",
      icon: BarChart3,
      color: "bg-green-500",
      category: "Author Tier",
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
      description: "Real-time notifications about reader interactions",
      icon: Users,
      color: "bg-orange-500", 
      category: "Author Tier",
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
      description: "Revenue tracking and milestone celebration alerts",
      icon: DollarSign,
      color: "bg-emerald-500",
      category: "Self-Publisher Tier",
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
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Bell className="h-8 w-8 text-primary" />
          <h2 className="text-3xl font-bold">Enhanced Notification System</h2>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Test our comprehensive tier-specific notification system with intelligent personalization,
          progress tracking, and engagement analytics across all subscription tiers.
        </p>
      </div>

      {/* System Overview */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Notification System Features
          </CardTitle>
          <CardDescription>
            Advanced notification framework with tier-based personalization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <Mail className="h-6 w-6 mx-auto mb-2 text-blue-500" />
              <div className="font-semibold">Email Notifications</div>
              <div className="text-sm text-muted-foreground">Rich HTML templates</div>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <Smartphone className="h-6 w-6 mx-auto mb-2 text-green-500" />
              <div className="font-semibold">In-App Alerts</div>
              <div className="text-sm text-muted-foreground">Real-time notifications</div>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <Target className="h-6 w-6 mx-auto mb-2 text-purple-500" />
              <div className="font-semibold">Smart Personalization</div>
              <div className="text-sm text-muted-foreground">Dynamic content</div>
            </div>
            <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <BarChart3 className="h-6 w-6 mx-auto mb-2 text-orange-500" />
              <div className="font-semibold">Analytics Integration</div>
              <div className="text-sm text-muted-foreground">Data-driven insights</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Tests Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {notificationTests.map((test) => {
          const Icon = test.icon;
          const isLoading = activeTest === test.id;
          
          return (
            <Card key={test.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${test.color}`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{test.title}</CardTitle>
                      <Badge variant="outline" className="mt-1">
                        {test.category}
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
                    <div className="font-medium text-sm">Key Features:</div>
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
                        Triggering...
                      </>
                    ) : (
                      <>
                        <Bell className="h-4 w-4 mr-2" />
                        Test Notification
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Implementation Notes */}
      <Card className="bg-gray-50 dark:bg-gray-900">
        <CardHeader>
          <CardTitle className="text-lg">Implementation Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-medium mb-2">✅ Currently Implemented:</div>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Tier-specific notification templates</li>
                <li>• Email delivery with HTML formatting</li>
                <li>• In-app notification creation</li>
                <li>• Dynamic content personalization</li>
                <li>• Progress tracking simulation</li>
              </ul>
            </div>
            <div>
              <div className="font-medium mb-2">🚀 Future Enhancements:</div>
              <ul className="space-y-1 text-muted-foreground">
                <li>• Real analytics integration</li>
                <li>• Scheduled notification triggers</li>
                <li>• Advanced delivery tracking</li>
                <li>• A/B testing framework</li>
                <li>• Machine learning optimization</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}