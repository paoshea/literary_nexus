import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { User, Settings, Shield, Key, Bell, Palette, ExternalLink, Globe } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Profile() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const [profileForm, setProfileForm] = useState({ firstName: "", lastName: "", email: "", bio: "" });
  const [prefsForm, setPrefsForm] = useState({ preferredAiProvider: "openai", platformRole: "author" });
  const [keysForm, setKeysForm] = useState({ openaiApiKey: "", anthropicApiKey: "", deepseekApiKey: "" });

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        bio: (user as any).bio || "",
      });
      setPrefsForm({
        preferredAiProvider: (user as any).preferredAiProvider || "openai",
        platformRole: (user as any).platformRole || "author",
      });
    }
  }, [user]);

  const saveProfile = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/auth/profile", profileForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile updated", description: "Your changes have been saved." });
      setIsEditing(false);
    },
    onError: (e: any) => toast({ title: "Update failed", description: e?.message || "Could not save profile", variant: "destructive" }),
  });

  const savePreferences = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/auth/preferences", prefsForm),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Preferences saved" });
    },
    onError: (e: any) => toast({ title: "Update failed", description: e?.message || "Could not save preferences", variant: "destructive" }),
  });

  const saveApiKeys = useMutation({
    mutationFn: () => {
      // Only send non-empty keys to avoid wiping existing values
      const payload: Record<string, string> = {};
      if (keysForm.openaiApiKey) payload.openaiApiKey = keysForm.openaiApiKey;
      if (keysForm.anthropicApiKey) payload.anthropicApiKey = keysForm.anthropicApiKey;
      if (keysForm.deepseekApiKey) payload.deepseekApiKey = keysForm.deepseekApiKey;
      return apiRequest("PATCH", "/api/auth/api-keys", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setKeysForm({ openaiApiKey: "", anthropicApiKey: "", deepseekApiKey: "" });
      toast({ title: "API keys updated" });
    },
    onError: (e: any) => toast({ title: "Update failed", description: e?.message || "Could not update API keys", variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>Please log in to view your profile.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile Settings</h1>
          <p className="text-gray-600">Manage your account preferences and settings</p>
        </div>

        <Tabs defaultValue="account" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-6">
            <TabsTrigger value="account" className="flex items-center gap-2">
              <User className="w-4 h-4" /><span className="hidden sm:inline">Account</span>
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center gap-2">
              <Settings className="w-4 h-4" /><span className="hidden sm:inline">Settings</span>
            </TabsTrigger>
            <TabsTrigger value="api-keys" className="flex items-center gap-2">
              <Key className="w-4 h-4" /><span className="hidden sm:inline">API Keys</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="w-4 h-4" /><span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
            <TabsTrigger value="appearance" className="flex items-center gap-2">
              <Palette className="w-4 h-4" /><span className="hidden sm:inline">Appearance</span>
            </TabsTrigger>
            <TabsTrigger value="language" className="flex items-center gap-2">
              <Globe className="w-4 h-4" /><span className="hidden sm:inline">Language</span>
            </TabsTrigger>
          </TabsList>

          {/* Account Tab */}
          <TabsContent value="account">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><User className="w-5 h-5" />Account Information</CardTitle>
                <CardDescription>Manage your personal information and account details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {(user as any).isFoundingAuthor && (
                    <Badge variant="default">Founding Author #{(user as any).foundingMemberNumber}</Badge>
                  )}
                  {(user as any).isPlatformAdmin && (
                    <Badge variant="destructive"><Shield className="w-3 h-3 mr-1" />Platform Admin</Badge>
                  )}
                  {(user as any).lifetimeMembership && (<Badge variant="secondary">Lifetime Member</Badge>)}
                  <Badge variant="outline">{(user as any).subscriptionTier}</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" value={profileForm.firstName} disabled={!isEditing}
                      onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" value={profileForm.lastName} disabled={!isEditing}
                      onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" value={profileForm.email} disabled={!isEditing}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea id="bio" placeholder="Tell us about yourself..." value={profileForm.bio} disabled={!isEditing} rows={3}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
                </div>

                <div className="flex gap-2">
                  {!isEditing ? (
                    <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
                  ) : (
                    <>
                      <Button onClick={() => saveProfile.mutate()} disabled={saveProfile.isPending}>
                        {saveProfile.isPending ? "Saving…" : "Save Changes"}
                      </Button>
                      <Button variant="outline" onClick={() => { setIsEditing(false); if (user) setProfileForm({ firstName: user.firstName || "", lastName: user.lastName || "", email: user.email || "", bio: (user as any).bio || "" }); }}>Cancel</Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences">
            <Card>
              <CardHeader>
                <CardTitle>Writing & Reading Preferences</CardTitle>
                <CardDescription>Customize your BookBridge experience</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="preferredAI">Preferred AI Provider</Label>
                  <Select value={prefsForm.preferredAiProvider} onValueChange={(v) => setPrefsForm({ ...prefsForm, preferredAiProvider: v })}>
                    <SelectTrigger><SelectValue placeholder="Select AI provider" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI (GPT-4)</SelectItem>
                      <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                      <SelectItem value="deepseek">DeepSeek</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="platformRole">Platform Role</Label>
                  <Select value={prefsForm.platformRole} onValueChange={(v) => setPrefsForm({ ...prefsForm, platformRole: v })}>
                    <SelectTrigger><SelectValue placeholder="Select your primary role" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="reader">Reader</SelectItem>
                      <SelectItem value="author">Author</SelectItem>
                      <SelectItem value="publisher">Publisher</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button onClick={() => savePreferences.mutate()} disabled={savePreferences.isPending}>
                  {savePreferences.isPending ? "Saving…" : "Save Preferences"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* API Keys Tab */}
          <TabsContent value="api-keys">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Key className="w-5 h-5" />API Keys</CardTitle>
                <CardDescription>Manage your AI service API keys for enhanced features. Leave blank to keep existing key.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="openaiKey">OpenAI API Key</Label>
                  <Input id="openaiKey" type="password" placeholder={(user as any).openaiApiKey ? "•••••••••••••••• (existing)" : "sk-..."}
                    value={keysForm.openaiApiKey} onChange={(e) => setKeysForm({ ...keysForm, openaiApiKey: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="anthropicKey">Anthropic API Key</Label>
                  <Input id="anthropicKey" type="password" placeholder={(user as any).anthropicApiKey ? "•••••••••••••••• (existing)" : "sk-ant-..."}
                    value={keysForm.anthropicApiKey} onChange={(e) => setKeysForm({ ...keysForm, anthropicApiKey: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deepseekKey">DeepSeek API Key</Label>
                  <Input id="deepseekKey" type="password" placeholder={(user as any).deepseekApiKey ? "•••••••••••••••• (existing)" : "sk-..."}
                    value={keysForm.deepseekApiKey} onChange={(e) => setKeysForm({ ...keysForm, deepseekApiKey: e.target.value })} />
                </div>
                <Button onClick={() => saveApiKeys.mutate()} disabled={saveApiKeys.isPending || (!keysForm.openaiApiKey && !keysForm.anthropicApiKey && !keysForm.deepseekApiKey)}>
                  {saveApiKeys.isPending ? "Saving…" : "Update API Keys"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Bell className="w-5 h-5" />Notification Preferences</CardTitle>
                <CardDescription>Choose how you want to be notified about platform activity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Bell className="w-12 h-12 mx-auto mb-4 text-primary" />
                  <p className="text-muted-foreground mb-4">Manage your email and platform notifications</p>
                  <Link href="/author-notification-settings">
                    <Button><Settings className="w-4 h-4 mr-2" />Open Notification Settings<ExternalLink className="w-4 h-4 ml-2" /></Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="language">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Globe className="w-5 h-5" />Language & Region</CardTitle>
                <CardDescription>Choose your display language and regional preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Globe className="w-12 h-12 mx-auto mb-4 text-primary" />
                  <p className="text-muted-foreground mb-4">Set your preferred language, date format, and region</p>
                  <Link href="/language-settings">
                    <Button data-testid="link-language-settings"><Globe className="w-4 h-4 mr-2" />Open Language & Region Settings<ExternalLink className="w-4 h-4 ml-2" /></Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Palette className="w-5 h-5" />Appearance Settings</CardTitle>
                <CardDescription>Customize the look and feel of your BookBridge experience</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Palette className="w-12 h-12 mx-auto mb-4 text-primary" />
                  <p className="text-muted-foreground mb-4">Personalize your theme, colors, and visual preferences</p>
                  <Link href="/theme-settings">
                    <Button><Palette className="w-4 h-4 mr-2" />Open Theme Settings<ExternalLink className="w-4 h-4 ml-2" /></Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
