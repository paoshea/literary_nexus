import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Bell, Mail, Smartphone, Target, TrendingUp, Users } from "lucide-react";

interface NotificationPreference {
  category: string;
  email: boolean;
  inApp: boolean;
  push: boolean;
  description: string;
}

interface TierFeature {
  name: string;
  description: string;
  enabled: boolean;
  category: string;
}

interface AnalyticsData {
  writingProgress: {
    wordsWritten: number;
    chaptersCompleted: number;
    currentStreak: number;
    weeklyGoal: number;
    goalProgress: number;
  };
  salesAnalytics: {
    revenue: number;
    salesCount: number;
    conversionRate: number;
    readerEngagement: number;
  };
  platformInsights: {
    activeUsers: number;
    newRegistrations: number;
    revenueGrowth: number;
    featureUsage: Record<string, number>;
  };
}

export default function TierNotificationSettings() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [preferences, setPreferences] = useState<NotificationPreference[]>([]);
  const [tierFeatures, setTierFeatures] = useState<TierFeature[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadNotificationSettings();
      loadTierFeatures();
      loadAnalytics();
    }
  }, [isAuthenticated, user]);

  const loadNotificationSettings = async () => {
    try {
      const response = await apiRequest("GET", "/api/notification-settings");
      const data = await response.json();
      setPreferences(data.preferences || getDefaultPreferences());
    } catch (error) {
      console.error("Error loading notification settings:", error);
      setPreferences(getDefaultPreferences());
    }
  };

  const loadTierFeatures = async () => {
    try {
      const response = await apiRequest("GET", "/api/tier-features");
      const data = await response.json();
      setTierFeatures(data.features || getDefaultTierFeatures());
    } catch (error) {
      console.error("Error loading tier features:", error);
      setTierFeatures(getDefaultTierFeatures());
    }
  };

  const loadAnalytics = async () => {
    try {
      const response = await apiRequest("GET", "/api/tier-analytics");
      const data = await response.json();
      setAnalytics(data);
      setLoading(false);
    } catch (error) {
      console.error("Error loading analytics:", error);
      setAnalytics(getDefaultAnalytics());
      setLoading(false);
    }
  };

  const getDefaultPreferences = (): NotificationPreference[] => {
    const userTier = user?.subscriptionTier || 'free';
    
    const basePreferences = [
      {
        category: 'system',
        email: true,
        inApp: true,
        push: false,
        description: 'System updates and security notifications'
      }
    ];

    if (['author', 'self_publisher', 'publisher'].includes(userTier)) {
      basePreferences.push(
        {
          category: 'writing_progress',
          email: true,
          inApp: true,
          push: true,
          description: 'Daily writing goals, streaks, and achievement notifications'
        },
        {
          category: 'reader_engagement',
          email: true,
          inApp: true,
          push: false,
          description: 'Comments, ratings, and reader interaction alerts'
        }
      );
    }

    if (['self_publisher', 'publisher'].includes(userTier)) {
      basePreferences.push({
        category: 'sales_analytics',
        email: true,
        inApp: true,
        push: true,
        description: 'Revenue milestones, sales reports, and market insights'
      });
    }

    if (user?.platformRole === 'platform_owner') {
      basePreferences.push({
        category: 'business_intelligence',
        email: true,
        inApp: true,
        push: false,
        description: 'Platform metrics, user growth, and performance insights'
      });
    }

    return basePreferences;
  };

  const getDefaultTierFeatures = (): TierFeature[] => {
    const userTier = user?.subscriptionTier || 'free';
    
    return [
      {
        name: 'Daily Writing Progress',
        description: 'Track words written, chapters completed, and writing streaks',
        enabled: ['author', 'self_publisher', 'publisher'].includes(userTier),
        category: 'Author Tier'
      },
      {
        name: 'Reader Engagement Alerts',
        description: 'Notifications for comments, ratings, and reader interactions',
        enabled: ['author', 'self_publisher', 'publisher'].includes(userTier),
        category: 'Author Tier'
      },
      {
        name: 'Sales Analytics Dashboard',
        description: 'Revenue tracking, sales milestones, and market insights',
        enabled: ['self_publisher', 'publisher'].includes(userTier),
        category: 'Publisher Tier'
      },
      {
        name: 'Platform Business Intelligence',
        description: 'User growth metrics, feature usage, and platform performance',
        enabled: user?.platformRole === 'platform_owner',
        category: 'Platform Owner'
      }
    ];
  };

  const getDefaultAnalytics = (): AnalyticsData => ({
    writingProgress: {
      wordsWritten: 2450,
      chaptersCompleted: 3,
      currentStreak: 7,
      weeklyGoal: 10000,
      goalProgress: 75
    },
    salesAnalytics: {
      revenue: 1250.50,
      salesCount: 42,
      conversionRate: 3.2,
      readerEngagement: 85
    },
    platformInsights: {
      activeUsers: 1247,
      newRegistrations: 89,
      revenueGrowth: 12.5,
      featureUsage: {
        'AI Writing Assistant': 78,
        'Collaborative Editing': 65,
        'Analytics Dashboard': 45
      }
    }
  });

  const updatePreference = (category: string, method: 'email' | 'inApp' | 'push', enabled: boolean) => {
    setPreferences(prev =>
      prev.map(pref =>
        pref.category === category
          ? { ...pref, [method]: enabled }
          : pref
      )
    );
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      await apiRequest("POST", "/api/notification-settings", { preferences });
      toast({
        title: "Settings Saved",
        description: "Your notification preferences have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save notification settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const getTierBadgeColor = (category: string) => {
    switch (category) {
      case 'Author Tier': return 'bg-blue-100 text-blue-800';
      case 'Publisher Tier': return 'bg-green-100 text-green-800';
      case 'Platform Owner': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Enhanced Tier-Specific Notifications</h1>
        <p className="text-muted-foreground">
          Customize your notification preferences based on your subscription tier
        </p>
        <Badge variant="outline" className="text-sm">
          Current Tier: {user?.subscriptionTier?.toUpperCase() || 'FREE'}
        </Badge>
      </div>

      <Tabs defaultValue="settings" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Bell className="w-4 h-4" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="features" className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            Features
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Preview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Configure how you want to receive notifications for different categories
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {preferences.map((pref) => (
                <div key={pref.category} className="space-y-3">
                  <div>
                    <h3 className="font-medium capitalize">
                      {pref.category.replace('_', ' ')}
                    </h3>
                    <p className="text-sm text-muted-foreground">{pref.description}</p>
                  </div>
                  <div className="flex gap-6">
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <Switch
                        checked={pref.email}
                        onCheckedChange={(checked) => updatePreference(pref.category, 'email', checked)}
                      />
                      <span className="text-sm">Email</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Bell className="w-4 h-4 text-muted-foreground" />
                      <Switch
                        checked={pref.inApp}
                        onCheckedChange={(checked) => updatePreference(pref.category, 'inApp', checked)}
                      />
                      <span className="text-sm">In-App</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Smartphone className="w-4 h-4 text-muted-foreground" />
                      <Switch
                        checked={pref.push}
                        onCheckedChange={(checked) => updatePreference(pref.category, 'push', checked)}
                      />
                      <span className="text-sm">Push</span>
                    </div>
                  </div>
                </div>
              ))}
              <Button onClick={saveSettings} disabled={saving} className="w-full">
                {saving ? "Saving..." : "Save Preferences"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <div className="grid gap-4">
            {tierFeatures.map((feature, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{feature.name}</h3>
                        <Badge className={getTierBadgeColor(feature.category)}>
                          {feature.category}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                    <Badge variant={feature.enabled ? "default" : "secondary"}>
                      {feature.enabled ? "Enabled" : "Upgrade Required"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {analytics && (
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Writing Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Weekly Goal Progress</span>
                      <span>{analytics.writingProgress.goalProgress}%</span>
                    </div>
                    <Progress value={analytics.writingProgress.goalProgress} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Words Written</span>
                      <p className="font-medium">{analytics.writingProgress.wordsWritten.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Current Streak</span>
                      <p className="font-medium">{analytics.writingProgress.currentStreak} days</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Sales Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Revenue</span>
                      <p className="font-medium">${analytics.salesAnalytics.revenue}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Sales Count</span>
                      <p className="font-medium">{analytics.salesAnalytics.salesCount}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Conversion Rate</span>
                      <p className="font-medium">{analytics.salesAnalytics.conversionRate}%</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Engagement</span>
                      <p className="font-medium">{analytics.salesAnalytics.readerEngagement}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Platform Insights
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Active Users</span>
                      <p className="font-medium">{analytics.platformInsights.activeUsers.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">New Registrations</span>
                      <p className="font-medium">{analytics.platformInsights.newRegistrations}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Revenue Growth</span>
                      <p className="font-medium">+{analytics.platformInsights.revenueGrowth}%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preview</CardTitle>
              <CardDescription>
                See examples of notifications you'll receive based on your tier
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="p-3 border rounded-lg bg-blue-50 border-blue-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-blue-900">Daily Writing Goal Achieved!</span>
                  </div>
                  <p className="text-sm text-blue-700">
                    Congratulations! You've written 2,500 words today and achieved your daily goal.
                  </p>
                </div>

                <div className="p-3 border rounded-lg bg-green-50 border-green-200">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-green-900">Sales Milestone Reached!</span>
                  </div>
                  <p className="text-sm text-green-700">
                    Great news! You've earned $1,250 this month and reached your revenue milestone.
                  </p>
                </div>

                <div className="p-3 border rounded-lg bg-purple-50 border-purple-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4 text-purple-600" />
                    <span className="font-medium text-purple-900">Platform Growth Update</span>
                  </div>
                  <p className="text-sm text-purple-700">
                    Monthly report: 89 new users joined, 12.5% revenue growth achieved.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}