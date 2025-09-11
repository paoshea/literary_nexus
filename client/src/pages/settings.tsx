import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Settings, 
  Key, 
  Bot, 
  Globe, 
  User as UserIcon, 
  Shield, 
  Bell, 
  Moon, 
  Sun, 
  Trash2, 
  CreditCard, 
  Download, 
  Upload,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  Crown,
  Zap
} from "lucide-react";

// ---- Types to fix TS errors and provide strong typing ----
interface ProviderStatus {
  name: string;
  isConfigured: boolean;
  models?: string[];
}

interface SubscriptionInfo {
  planName?: string;
  status?: string;
  amount?: number;
  nextBillingDate?: string;
}

interface User {
  lifetimeMembership?: boolean;
  [key: string]: any;
}

interface UserSettingsData {
  firstName?: string;
  lastName?: string;
  email?: string;
  bio?: string;
  timezone?: string;
  language?: string;
  preferredAiProvider?: "openai" | "anthropic";
  notifications?: Partial<{
    emailNotifications: boolean;
    pushNotifications: boolean;
    achievementNotifications: boolean;
    bookUpdates: boolean;
    collaborationUpdates: boolean;
    weeklyDigest: boolean;
    marketingEmails: boolean;
  }>;
  privacy?: Partial<{
    profileVisibility: "public" | "organization" | "private";
    allowMessages: boolean;
    showReadingProgress: boolean;
    shareWritingStats: boolean;
    dataCollection: boolean;
    analyticsTracking: boolean;
  }>;
  general?: Partial<{
    theme: "light" | "dark" | "system";
    autoSave: boolean;
    autoBackup: boolean;
    collaborationMode: "real-time" | "async" | "review-only";
    defaultBookVisibility: "public" | "organization" | "private";
    editorMode: "rich-text" | "markdown" | "distraction-free";
  }>;
}

export default function SettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // AI Provider state
  const [openaiKey, setOpenaiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [showAnthropicKey, setShowAnthropicKey] = useState(false);

  // Account settings state
  const [accountSettings, setAccountSettings] = useState({
    firstName: "",
    lastName: "",
    email: "",
    bio: "",
    timezone: "UTC",
    language: "en",
    preferredAiProvider: "openai"
  });

  // Notification settings state
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    achievementNotifications: true,
    bookUpdates: true,
    collaborationUpdates: true,
    weeklyDigest: true,
    marketingEmails: false
  });

  // Privacy settings state
  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: "public",
    allowMessages: true,
    showReadingProgress: true,
    shareWritingStats: true,
    dataCollection: true,
    analyticsTracking: true
  });

  // General settings state
  const [generalSettings, setGeneralSettings] = useState({
    theme: "light",
    autoSave: true,
    autoBackup: true,
    collaborationMode: "real-time",
    defaultBookVisibility: "public",
    editorMode: "rich-text"
  });

  // Get current user data
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  // Get current subscription info
  const { data: subscription } = useQuery<SubscriptionInfo>({
    queryKey: ["/api/subscription/current"],
  });

  // Get current API providers status
  const { data: providers } = useQuery<ProviderStatus[]>({
    queryKey: ["/api/ai/providers"],
  });

  // Get current user settings (NOTE: React Query v5 removed onSuccess here — handle in effect)
  const { data: userSettings } = useQuery<UserSettingsData>({
    queryKey: ["/api/settings/user"],
  });

  // Sync userSettings into local state when it arrives
  useEffect(() => {
    if (!userSettings) return;

    setAccountSettings(prev => ({
      ...prev,
      firstName: userSettings.firstName ?? "",
      lastName: userSettings.lastName ?? "",
      email: userSettings.email ?? "",
      bio: userSettings.bio ?? "",
      timezone: userSettings.timezone ?? "UTC",
      language: userSettings.language ?? "en",
      preferredAiProvider: userSettings.preferredAiProvider ?? "openai",
    }));

    if (userSettings.notifications) {
      setNotificationSettings(prev => ({
        ...prev,
        ...userSettings.notifications,
      }));
    }

    if (userSettings.privacy) {
      setPrivacySettings(prev => ({
        ...prev,
        ...userSettings.privacy,
      }));
    }

    if (userSettings.general) {
      setGeneralSettings(prev => ({
        ...prev,
        ...userSettings.general,
      }));
    }
  }, [userSettings]);

  // Save API keys mutation
  const saveKeysMutation = useMutation({
    mutationFn: async (keys: { openaiKey?: string; anthropicKey?: string }) => {
      const response = await apiRequest("POST", "/api/ai/configure", keys);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "API Keys Saved",
        description: "Your AI provider configuration has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/providers"] });
      setOpenaiKey("");
      setAnthropicKey("");
    },
    onError: (error: Error) => {
      toast({
        title: "Configuration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Save account settings mutation
  const saveAccountMutation = useMutation({
    mutationFn: async (settings: typeof accountSettings) => {
      const response = await apiRequest("PUT", "/api/settings/account", settings);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Account Updated",
        description: "Your account settings have been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/settings/user"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Save notification settings mutation
  const saveNotificationsMutation = useMutation({
    mutationFn: async (settings: typeof notificationSettings) => {
      const response = await apiRequest("PUT", "/api/settings/notifications", settings);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Notifications Updated",
        description: "Your notification preferences have been saved.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Save privacy settings mutation
  const savePrivacyMutation = useMutation({
    mutationFn: async (settings: typeof privacySettings) => {
      const response = await apiRequest("PUT", "/api/settings/privacy", settings);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Privacy Updated",
        description: "Your privacy settings have been saved.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Save general settings mutation
  const saveGeneralMutation = useMutation({
    mutationFn: async (settings: typeof generalSettings) => {
      const response = await apiRequest("PUT", "/api/settings/general", settings);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Settings Updated",
        description: "Your general settings have been saved.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Save email notification settings mutation
  const saveEmailNotificationsMutation = useMutation({
    mutationFn: async (emailNotifications: boolean) => {
      const response = await apiRequest("PATCH", "/api/user/notification-settings", {
        emailNotifications
      });
      return response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Notification Settings Updated",
        description: data?.message ?? "Email notification preference saved.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Export data mutation
  const exportDataMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/data/export");
      return response.blob();
    },
    onSuccess: (blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `user_data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Data Exported",
        description: "Your data has been exported successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Export Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete account mutation
  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", "/api/auth/account");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Account Deleted",
        description: "Your account has been deleted successfully.",
      });
      window.location.href = '/';
    },
    onError: (error: Error) => {
      toast({
        title: "Deletion Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveKeys = () => {
    if (!openaiKey && !anthropicKey) {
      toast({
        title: "No Keys Provided",
        description: "Please enter at least one API key to configure.",
        variant: "destructive",
      });
      return;
    }

    const keys: { openaiKey?: string; anthropicKey?: string } = {};
    if (openaiKey) keys.openaiKey = openaiKey;
    if (anthropicKey) keys.anthropicKey = anthropicKey;

    saveKeysMutation.mutate(keys);
  };

  const maskKey = (key: string) => {
    if (!key || key.length < 8) return key;
    return key.substring(0, 4) + "••••••••" + key.substring(key.length - 4);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
          <Settings className="h-8 w-8" />
          Settings
        </h1>
        <p className="text-neutral-600">
          Manage your account preferences and AI provider configurations
        </p>
      </div>

      <Tabs defaultValue="ai" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="ai" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            AI Providers
          </TabsTrigger>
          <TabsTrigger value="account" className="flex items-center gap-2">
            <UserIcon className="h-4 w-4" />
            Account
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Privacy
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            General
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ai" className="space-y-6">
          {/* Current Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                AI Provider Status
              </CardTitle>
              <CardDescription>
                Current status of your configured AI providers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {providers?.map((provider) => (
                  <div key={provider.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-semibold">{provider.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {provider.models?.length || 0} models available
                      </p>
                    </div>
                    <Badge variant={provider.isConfigured ? "default" : "secondary"}>
                      {provider.isConfigured ? "Configured" : "Not Configured"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* API Key Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Configure API Keys
              </CardTitle>
              <CardDescription>
                Add your AI provider API keys to enable AI features. Your keys are stored securely and encrypted.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* OpenAI Configuration */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold">OpenAI</h4>
                  <Badge variant={providers?.find((p) => p.name === 'OpenAI')?.isConfigured ? "default" : "outline"}>
                    {providers?.find((p) => p.name === 'OpenAI')?.isConfigured ? "Configured" : "Not Configured"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="openai-key">API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      id="openai-key"
                      type={showOpenaiKey ? "text" : "password"}
                      placeholder="sk-..."
                      value={openaiKey}
                      onChange={(e) => setOpenaiKey(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                    >
                      {showOpenaiKey ? "Hide" : "Show"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Get your API key from{" "}
                    <a 
                      href="https://platform.openai.com/api-keys" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      OpenAI Dashboard
                    </a>
                  </p>
                </div>
              </div>

              {/* Anthropic Configuration */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold">Anthropic (Claude)</h4>
                  <Badge variant={providers?.find((p) => p.name === 'Anthropic')?.isConfigured ? "default" : "outline"}>
                    {providers?.find((p) => p.name === 'Anthropic')?.isConfigured ? "Configured" : "Not Configured"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="anthropic-key">API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      id="anthropic-key"
                      type={showAnthropicKey ? "text" : "password"}
                      placeholder="sk-ant-..."
                      value={anthropicKey}
                      onChange={(e) => setAnthropicKey(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAnthropicKey(!showAnthropicKey)}
                    >
                      {showAnthropicKey ? "Hide" : "Show"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Get your API key from{" "}
                    <a 
                      href="https://console.anthropic.com/account/keys" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      Anthropic Console
                    </a>
                  </p>
                </div>
              </div>

              <Button 
                onClick={handleSaveKeys}
                disabled={saveKeysMutation.isPending || (!openaiKey && !anthropicKey)}
                className="w-full"
              >
                {saveKeysMutation.isPending ? "Saving..." : "Save API Keys"}
              </Button>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h5 className="font-semibold text-blue-900 mb-2">Important Notes:</h5>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• API keys are stored securely and encrypted</li>
                  <li>• You only pay for what you use directly to the AI providers</li>
                  <li>• Keys are used only for your AI requests within this platform</li>
                  <li>• You can update or remove keys at any time</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account" className="space-y-6">
          {/* Account Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <UserIcon className="h-5 w-5" />
                <span>Account Information</span>
                {user?.lifetimeMembership && (
                  <Badge variant="secondary" className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
                    <Crown className="h-3 w-3 mr-1" />
                    Lifetime Member
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>Manage your personal information and account preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={accountSettings.firstName}
                    onChange={(e) => setAccountSettings(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="Enter your first name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={accountSettings.lastName}
                    onChange={(e) => setAccountSettings(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Enter your last name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={accountSettings.email}
                  onChange={(e) => setAccountSettings(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="Enter your email address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={accountSettings.bio}
                  onChange={(e) => setAccountSettings(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={accountSettings.timezone} onValueChange={(value) => setAccountSettings(prev => ({ ...prev, timezone: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UTC">UTC</SelectItem>
                      <SelectItem value="America/New_York">Eastern Time</SelectItem>
                      <SelectItem value="America/Chicago">Central Time</SelectItem>
                      <SelectItem value="America/Denver">Mountain Time</SelectItem>
                      <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                      <SelectItem value="Europe/London">London</SelectItem>
                      <SelectItem value="Europe/Paris">Paris</SelectItem>
                      <SelectItem value="Asia/Tokyo">Tokyo</SelectItem>
                      <SelectItem value="Asia/Shanghai">Shanghai</SelectItem>
                      <SelectItem value="Australia/Sydney">Sydney</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select value={accountSettings.language} onValueChange={(value) => setAccountSettings(prev => ({ ...prev, language: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="es">Español</SelectItem>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="de">Deutsch</SelectItem>
                      <SelectItem value="it">Italiano</SelectItem>
                      <SelectItem value="pt">Português</SelectItem>
                      <SelectItem value="ja">日本語</SelectItem>
                      <SelectItem value="zh">中文</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="preferredAiProvider">Preferred AI Provider</Label>
                <Select value={accountSettings.preferredAiProvider} onValueChange={(value) => setAccountSettings(prev => ({ ...prev, preferredAiProvider: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select AI provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="openai">OpenAI (GPT-4)</SelectItem>
                    <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={() => saveAccountMutation.mutate(accountSettings)}
                disabled={saveAccountMutation.isPending}
                className="w-full"
              >
                {saveAccountMutation.isPending ? "Saving..." : "Save Account Settings"}
              </Button>
            </CardContent>
          </Card>

          {/* Subscription Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5" />
                <span>Subscription</span>
              </CardTitle>
              <CardDescription>Manage your subscription and billing</CardDescription>
            </CardHeader>
            <CardContent>
              {subscription ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-lg">{subscription.planName || "Current Plan"}</h4>
                      <p className="text-sm text-muted-foreground">
                        Status: <Badge variant={subscription.status === 'active' ? 'default' : 'destructive'}>
                          {subscription.status || 'Unknown'}
                        </Badge>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">${subscription.amount || 0}/month</p>
                      {subscription.nextBillingDate && (
                        <p className="text-sm text-muted-foreground">
                          Next billing: {new Date(subscription.nextBillingDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <Separator />
                  <div className="flex space-x-2">
                    <Button variant="outline" className="flex-1">
                      Change Plan
                    </Button>
                    <Button variant="outline" className="flex-1">
                      Update Payment
                    </Button>
                    <Button variant="outline" className="flex-1">
                      Cancel Subscription
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No active subscription</p>
                  <Button>Subscribe Now</Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Account Actions */}
          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span>Danger Zone</span>
              </CardTitle>
              <CardDescription>Irreversible actions that affect your account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg">
                <div>
                  <h4 className="font-medium">Export Account Data</h4>
                  <p className="text-sm text-muted-foreground">Download all your data in JSON format</p>
                </div>
                <Button 
                  variant="outline"
                  onClick={() => exportDataMutation.mutate()}
                  disabled={exportDataMutation.isPending}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {exportDataMutation.isPending ? "Exporting..." : "Export Data"}
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg">
                <div>
                  <h4 className="font-medium text-destructive">Delete Account</h4>
                  <p className="text-sm text-muted-foreground">Permanently delete your account and all data</p>
                </div>
                <Button 
                  variant="destructive"
                  onClick={() => {
                    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
                      deleteAccountMutation.mutate();
                    }
                  }}
                  disabled={deleteAccountMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {deleteAccountMutation.isPending ? "Deleting..." : "Delete Account"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          {/* Privacy Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Privacy & Security</span>
              </CardTitle>
              <CardDescription>Control your privacy settings and data visibility</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Profile Visibility</Label>
                    <p className="text-sm text-muted-foreground">
                      Choose who can view your profile
                    </p>
                  </div>
                  <Select value={privacySettings.profileVisibility} onValueChange={(value) => setPrivacySettings(prev => ({ ...prev, profileVisibility: value as any }))}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="organization">Organization Only</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Allow Direct Messages</Label>
                    <p className="text-sm text-muted-foreground">
                      Let other users send you messages
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.allowMessages}
                    onCheckedChange={(checked) => setPrivacySettings(prev => ({ ...prev, allowMessages: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Show Reading Progress</Label>
                    <p className="text-sm text-muted-foreground">
                      Display your reading progress to others
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.showReadingProgress}
                    onCheckedChange={(checked) => setPrivacySettings(prev => ({ ...prev, showReadingProgress: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Share Writing Statistics</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow others to see your writing stats and achievements
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.shareWritingStats}
                    onCheckedChange={(checked) => setPrivacySettings(prev => ({ ...prev, shareWritingStats: checked }))}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Data Collection</Label>
                    <p className="text-sm text-muted-foreground">
                      Allow collection of usage data to improve the platform
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.dataCollection}
                    onCheckedChange={(checked) => setPrivacySettings(prev => ({ ...prev, dataCollection: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Analytics Tracking</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable analytics to help us understand platform usage
                    </p>
                  </div>
                  <Switch
                    checked={privacySettings.analyticsTracking}
                    onCheckedChange={(checked) => setPrivacySettings(prev => ({ ...prev, analyticsTracking: checked }))}
                  />
                </div>
              </div>

              <Button 
                onClick={() => savePrivacyMutation.mutate(privacySettings)}
                disabled={savePrivacyMutation.isPending}
                className="w-full"
              >
                {savePrivacyMutation.isPending ? "Saving..." : "Save Privacy Settings"}
              </Button>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Key className="h-5 w-5" />
                <span>Security</span>
              </CardTitle>
              <CardDescription>Manage your account security and access</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Two-Factor Authentication</h4>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                </div>
                <Button variant="outline">
                  Set Up 2FA
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Active Sessions</h4>
                  <p className="text-sm text-muted-foreground">Manage devices signed into your account</p>
                </div>
                <Button variant="outline">
                  View Sessions
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">API Keys</h4>
                  <p className="text-sm text-muted-foreground">Manage API access for third-party applications</p>
                </div>
                <Button variant="outline">
                  Manage Keys
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="space-y-6">
          {/* Appearance Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>Appearance</span>
              </CardTitle>
              <CardDescription>Customize the look and feel of the application</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="font-medium">Theme</Label>
                  <p className="text-sm text-muted-foreground">
                    Choose your preferred color scheme
                  </p>
                </div>
                <Select value={generalSettings.theme} onValueChange={(value) => setGeneralSettings(prev => ({ ...prev, theme: value }))}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">
                      <div className="flex items-center space-x-2">
                        <Sun className="h-4 w-4" />
                        <span>Light</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="dark">
                      <div className="flex items-center space-x-2">
                        <Moon className="h-4 w-4" />
                        <span>Dark</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Editor Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5" />
                <span>Editor Preferences</span>
              </CardTitle>
              <CardDescription>Configure how the writing editor behaves</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="font-medium">Auto-Save</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically save your work as you type
                  </p>
                </div>
                <Switch
                  checked={generalSettings.autoSave}
                  onCheckedChange={(checked) => setGeneralSettings(prev => ({ ...prev, autoSave: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="font-medium">Auto-Backup</Label>
                  <p className="text-sm text-muted-foreground">
                    Create automatic backups of your books
                  </p>
                </div>
                <Switch
                  checked={generalSettings.autoBackup}
                  onCheckedChange={(checked) => setGeneralSettings(prev => ({ ...prev, autoBackup: checked }))}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="font-medium">Editor Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    Choose your preferred editing experience
                  </p>
                </div>
                <Select value={generalSettings.editorMode} onValueChange={(value) => setGeneralSettings(prev => ({ ...prev, editorMode: value }))}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rich-text">Rich Text</SelectItem>
                    <SelectItem value="markdown">Markdown</SelectItem>
                    <SelectItem value="distraction-free">Distraction Free</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Collaboration Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Collaboration</span>
              </CardTitle>
              <CardDescription>Configure how you collaborate with others</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="font-medium">Collaboration Mode</Label>
                  <p className="text-sm text-muted-foreground">
                    How you prefer to work with other authors
                  </p>
                </div>
                <Select value={generalSettings.collaborationMode} onValueChange={(value) => setGeneralSettings(prev => ({ ...prev, collaborationMode: value }))}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="real-time">Real-time</SelectItem>
                    <SelectItem value="async">Asynchronous</SelectItem>
                    <SelectItem value="review-only">Review Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="font-medium">Default Book Visibility</Label>
                  <p className="text-sm text-muted-foreground">
                    Default visibility for new books you create
                  </p>
                </div>
                <Select value={generalSettings.defaultBookVisibility} onValueChange={(value) => setGeneralSettings(prev => ({ ...prev, defaultBookVisibility: value }))}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="organization">Organization</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Notification Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Notifications</span>
              </CardTitle>
              <CardDescription>Manage when and how you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive important updates via email
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.emailNotifications}
                    onCheckedChange={(checked) => {
                      setNotificationSettings(prev => ({ ...prev, emailNotifications: checked }));
                      saveEmailNotificationsMutation.mutate(checked);
                    }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Get real-time notifications in your browser
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.pushNotifications}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, pushNotifications: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Achievement Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Be notified when you unlock achievements
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.achievementNotifications}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, achievementNotifications: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Book Updates</Label>
                    <p className="text-sm text-muted-foreground">
                      Notifications for books you're following
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.bookUpdates}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, bookUpdates: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Collaboration Updates</Label>
                    <p className="text-sm text-muted-foreground">
                      Notifications for collaborative projects
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.collaborationUpdates}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, collaborationUpdates: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Weekly Digest</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive a weekly summary of your activity
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.weeklyDigest}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, weeklyDigest: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="font-medium">Marketing Emails</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive updates about new features and tips
                    </p>
                  </div>
                  <Switch
                    checked={notificationSettings.marketingEmails}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, marketingEmails: checked }))}
                  />
                </div>
              </div>

              <Button 
                onClick={() => saveNotificationsMutation.mutate(notificationSettings)}
                disabled={saveNotificationsMutation.isPending}
                className="w-full"
              >
                {saveNotificationsMutation.isPending ? "Saving..." : "Save Notification Settings"}
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Frequently used settings and actions</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button variant="outline" className="flex items-center justify-center space-x-2 h-12">
                <Upload className="h-4 w-4" />
                <span>Import Settings</span>
              </Button>
              <Button variant="outline" className="flex items-center justify-center space-x-2 h-12">
                <Download className="h-4 w-4" />
                <span>Export Settings</span>
              </Button>
              <Button variant="outline" className="flex items-center justify-center space-x-2 h-12">
                <CheckCircle2 className="h-4 w-4" />
                <span>Reset to Defaults</span>
              </Button>
              <Button 
                onClick={() => saveGeneralMutation.mutate(generalSettings)}
                disabled={saveGeneralMutation.isPending}
                className="flex items-center justify-center space-x-2 h-12"
              >
                {saveGeneralMutation.isPending ? "Saving..." : "Save All Settings"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
