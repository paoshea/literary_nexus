import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import { User, Settings, Shield, Key, Bell, Palette, Trash2, Upload } from "lucide-react";

const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  bio: z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Confirm password is required"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const notificationSchema = z.object({
  emailNotifications: z.boolean(),
  pushNotifications: z.boolean(),
  marketingEmails: z.boolean(),
  weeklyDigest: z.boolean(),
  newFeatures: z.boolean(),
});

const preferencesSchema = z.object({
  preferredAiProvider: z.enum(["openai", "anthropic", "deepseek"]),
  themePreference: z.enum(["light", "dark", "system"]),
  language: z.enum(["en", "es", "fr", "de"]),
  timezone: z.string(),
});

const apiKeysSchema = z.object({
  openaiApiKey: z.string().optional(),
  anthropicApiKey: z.string().optional(),
  deepseekApiKey: z.string().optional(),
});

type AiProvider = "openai" | "anthropic" | "deepseek";

interface UserSettings {
  firstName?: string;
  lastName?: string;
  email?: string;
  bio?: string;

  // notifications
  emailNotifications?: boolean;

  // preferences
  preferredAiProvider?: AiProvider;
  themePreference?: "light" | "dark" | "system";
  language?: "en" | "es" | "fr" | "de";
  timezone?: string;

  // api keys (presence indicates stored)
  openaiApiKey?: string | null;
  anthropicApiKey?: string | null;
  deepseekApiKey?: string | null;

  // media
  profileImageUrl?: string | null;
}

export default function ProfileSettings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("profile");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const { data: userSettings, isLoading } = useQuery<UserSettings>({
    queryKey: ["/api/auth/user"],
    enabled: !!user,
  });

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      bio: "",
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const notificationForm = useForm({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      emailNotifications: true,
      pushNotifications: false,
      marketingEmails: false,
      weeklyDigest: true,
      newFeatures: true,
    },
  });

  const preferencesForm = useForm({
    resolver: zodResolver(preferencesSchema),
    defaultValues: {
      preferredAiProvider: "openai" as "openai" | "anthropic" | "deepseek",
      themePreference: "light" as "light" | "dark" | "system", 
      language: "en" as "en" | "es" | "fr" | "de",
      timezone: "UTC",
    },
  });

  const apiKeysForm = useForm({
    resolver: zodResolver(apiKeysSchema),
    defaultValues: {
      openaiApiKey: "",
      anthropicApiKey: "",
      deepseekApiKey: "",
    },
  });

  useEffect(() => {
    if (userSettings) {
      // ✅ use ?? to provide defaults
      profileForm.reset({
        firstName: userSettings.firstName ?? "",
        lastName: userSettings.lastName ?? "",
        email: userSettings.email ?? "",
        bio: userSettings.bio ?? "",
      });

      notificationForm.reset({
        emailNotifications: userSettings.emailNotifications ?? true,
        pushNotifications: false,
        marketingEmails: false,
        weeklyDigest: true,
        newFeatures: true,
      });

      preferencesForm.reset({
        preferredAiProvider: userSettings.preferredAiProvider ?? "openai",
        themePreference: "light",
        language: "en",
        timezone: "UTC",
      });

      apiKeysForm.reset({
        openaiApiKey: userSettings.openaiApiKey ? "••••••••••••••••" : "",
        anthropicApiKey: userSettings.anthropicApiKey ? "••••••••••••••••" : "",
        deepseekApiKey: userSettings.deepseekApiKey ? "••••••••••••••••" : "",
      });

      if (userSettings.profileImageUrl) {
        setPreviewUrl(userSettings.profileImageUrl);
      }
    }
  }, [userSettings, profileForm, notificationForm, preferencesForm, apiKeysForm]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: z.infer<typeof profileSchema>) => {
      return apiRequest("PATCH", "/api/auth/profile", data);
    },
    onSuccess: () => {
      toast({ title: "Profile updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating profile",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updatePasswordMutation = useMutation({
    mutationFn: async (data: z.infer<typeof passwordSchema>) => {
      return apiRequest("PATCH", "/api/auth/password", data);
    },
    onSuccess: () => {
      toast({ title: "Password updated successfully" });
      passwordForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error updating password",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateNotificationsMutation = useMutation({
    mutationFn: async (data: z.infer<typeof notificationSchema>) => {
      return apiRequest("PATCH", "/api/auth/notifications", data);
    },
    onSuccess: () => {
      toast({ title: "Notification preferences updated" });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating notifications",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: z.infer<typeof preferencesSchema>) => {
      return apiRequest("PATCH", "/api/auth/preferences", data);
    },
    onSuccess: () => {
      toast({ title: "Preferences updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating preferences",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateApiKeysMutation = useMutation({
    mutationFn: async (data: z.infer<typeof apiKeysSchema>) => {
      return apiRequest("PATCH", "/api/auth/api-keys", data);
    },
    onSuccess: () => {
      toast({ title: "API keys updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error updating API keys",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("profileImage", file);
      return apiRequest("POST", "/api/auth/profile-image", formData);
    },
    onSuccess: (data: any) => {
      toast({ title: "Profile image updated successfully" });
      setPreviewUrl(data.profileImageUrl);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error uploading image",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", "/api/auth/account");
    },
    onSuccess: () => {
      toast({ title: "Account deleted successfully" });
      window.location.href = "/";
    },
    onError: (error: any) => {
      toast({
        title: "Error deleting account",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileImage(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleImageUpload = () => {
    if (profileImage) {
      uploadImageMutation.mutate(profileImage);
    }
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      deleteAccountMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center space-x-2">
          <Settings className="w-6 h-6" />
          <h1 className="text-3xl font-bold">Profile Settings</h1>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="profile" className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Security</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center space-x-2">
              <Bell className="w-4 h-4" />
              <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center space-x-2">
              <Palette className="w-4 h-4" />
              <span className="hidden sm:inline">Preferences</span>
            </TabsTrigger>
            <TabsTrigger value="api-keys" className="flex items-center space-x-2">
              <Key className="w-4 h-4" />
              <span className="hidden sm:inline">API Keys</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>
                  Update your personal information and profile picture.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Profile Image Section */}
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="profileImage">Profile Picture</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        id="profileImage"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById("profileImage")?.click()}
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Choose Image
                      </Button>
                      {profileImage && (
                        <Button
                          type="button"
                          onClick={handleImageUpload}
                          disabled={uploadImageMutation.isPending}
                        >
                          Upload
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Profile Form */}
                <form
                  onSubmit={profileForm.handleSubmit((data) => updateProfileMutation.mutate(data))}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        {...profileForm.register("firstName")}
                        placeholder="Enter your first name"
                      />
                      {profileForm.formState.errors.firstName && (
                        <p className="text-sm text-red-500">
                          {profileForm.formState.errors.firstName.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        {...profileForm.register("lastName")}
                        placeholder="Enter your last name"
                      />
                      {profileForm.formState.errors.lastName && (
                        <p className="text-sm text-red-500">
                          {profileForm.formState.errors.lastName.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      {...profileForm.register("email")}
                      placeholder="Enter your email address"
                    />
                    {profileForm.formState.errors.email && (
                      <p className="text-sm text-red-500">
                        {profileForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      {...profileForm.register("bio")}
                      placeholder="Tell us about yourself..."
                      rows={4}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="w-full md:w-auto"
                  >
                    {updateProfileMutation.isPending ? "Updating..." : "Update Profile"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>
                    Update your password to keep your account secure.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={passwordForm.handleSubmit((data) => updatePasswordMutation.mutate(data))}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        {...passwordForm.register("currentPassword")}
                        placeholder="Enter your current password"
                      />
                      {passwordForm.formState.errors.currentPassword && (
                        <p className="text-sm text-red-500">
                          {passwordForm.formState.errors.currentPassword.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        {...passwordForm.register("newPassword")}
                        placeholder="Enter your new password"
                      />
                      {passwordForm.formState.errors.newPassword && (
                        <p className="text-sm text-red-500">
                          {passwordForm.formState.errors.newPassword.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        {...passwordForm.register("confirmPassword")}
                        placeholder="Confirm your new password"
                      />
                      {passwordForm.formState.errors.confirmPassword && (
                        <p className="text-sm text-red-500">
                          {passwordForm.formState.errors.confirmPassword.message}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      disabled={updatePasswordMutation.isPending}
                      className="w-full md:w-auto"
                    >
                      {updatePasswordMutation.isPending ? "Updating..." : "Update Password"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Trash2 className="w-5 h-5 text-red-500" />
                    <span>Danger Zone</span>
                  </CardTitle>
                  <CardDescription>
                    Permanently delete your account and all associated data.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Alert>
                    <AlertDescription>
                      Once you delete your account, there is no going back. Please be certain.
                    </AlertDescription>
                  </Alert>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteAccount}
                    disabled={deleteAccountMutation.isPending}
                    className="mt-4"
                  >
                    {deleteAccountMutation.isPending ? "Deleting..." : "Delete Account"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>
                  Configure how you want to receive notifications.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={notificationForm.handleSubmit((data) => updateNotificationsMutation.mutate(data))}
                  className="space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Email Notifications</Label>
                        <p className="text-sm text-gray-500">
                          Receive notifications via email
                        </p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("emailNotifications")}
                        onCheckedChange={(checked) => notificationForm.setValue("emailNotifications", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Push Notifications</Label>
                        <p className="text-sm text-gray-500">
                          Receive push notifications in your browser
                        </p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("pushNotifications")}
                        onCheckedChange={(checked) => notificationForm.setValue("pushNotifications", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Marketing Emails</Label>
                        <p className="text-sm text-gray-500">
                          Receive promotional emails and updates
                        </p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("marketingEmails")}
                        onCheckedChange={(checked) => notificationForm.setValue("marketingEmails", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Weekly Digest</Label>
                        <p className="text-sm text-gray-500">
                          Receive a weekly summary of your activity
                        </p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("weeklyDigest")}
                        onCheckedChange={(checked) => notificationForm.setValue("weeklyDigest", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>New Features</Label>
                        <p className="text-sm text-gray-500">
                          Get notified about new features and updates
                        </p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("newFeatures")}
                        onCheckedChange={(checked) => notificationForm.setValue("newFeatures", checked)}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={updateNotificationsMutation.isPending}
                    className="w-full md:w-auto"
                  >
                    {updateNotificationsMutation.isPending ? "Updating..." : "Update Preferences"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preferences">
            <Card>
              <CardHeader>
                <CardTitle>Application Preferences</CardTitle>
                <CardDescription>
                  Customize your application experience.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={preferencesForm.handleSubmit((data) => updatePreferencesMutation.mutate(data))}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Preferred AI Provider</Label>
                      <Select
                        value={preferencesForm.watch("preferredAiProvider")}
                        onValueChange={(value) => preferencesForm.setValue("preferredAiProvider", value as any)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="openai">OpenAI</SelectItem>
                          <SelectItem value="anthropic">Anthropic</SelectItem>
                          <SelectItem value="deepseek">DeepSeek</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Theme</Label>
                      <Select
                        value={preferencesForm.watch("themePreference")}
                        onValueChange={(value) => preferencesForm.setValue("themePreference", value as any)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="system">System</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Language</Label>
                      <Select
                        value={preferencesForm.watch("language")}
                        onValueChange={(value) => preferencesForm.setValue("language", value as any)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="es">Español</SelectItem>
                          <SelectItem value="fr">Français</SelectItem>
                          <SelectItem value="de">Deutsch</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Timezone</Label>
                      <Select
                        value={preferencesForm.watch("timezone")}
                        onValueChange={(value) => preferencesForm.setValue("timezone", value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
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
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={updatePreferencesMutation.isPending}
                    className="w-full md:w-auto"
                  >
                    {updatePreferencesMutation.isPending ? "Updating..." : "Update Preferences"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="api-keys">
            <Card>
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>
                  Manage your AI provider API keys for enhanced functionality.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert className="mb-6">
                  <Shield className="w-4 h-4" />
                  <AlertDescription>
                    Your API keys are encrypted and stored securely. They are only used to make requests on your behalf.
                  </AlertDescription>
                </Alert>

                <form
                  onSubmit={apiKeysForm.handleSubmit((data) => updateApiKeysMutation.mutate(data))}
                  className="space-y-6"
                >
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="openaiApiKey">OpenAI API Key</Label>
                      <Input
                        id="openaiApiKey"
                        type="password"
                        {...apiKeysForm.register("openaiApiKey")}
                        placeholder="sk-..."
                      />
                      <p className="text-sm text-gray-500">
                        Used for GPT models and advanced AI features
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="anthropicApiKey">Anthropic API Key</Label>
                      <Input
                        id="anthropicApiKey"
                        type="password"
                        {...apiKeysForm.register("anthropicApiKey")}
                        placeholder="sk-ant-..."
                      />
                      <p className="text-sm text-gray-500">
                        Used for Claude models and analysis features
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="deepseekApiKey">DeepSeek API Key</Label>
                      <Input
                        id="deepseekApiKey"
                        type="password"
                        {...apiKeysForm.register("deepseekApiKey")}
                        placeholder="sk-..."
                      />
                      <p className="text-sm text-gray-500">
                        Used for DeepSeek models and cost-effective AI operations
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">Current Provider: {userSettings?.preferredAiProvider || "openai"}</Badge>
                  </div>

                  <Button
                    type="submit"
                    disabled={updateApiKeysMutation.isPending}
                    className="w-full md:w-auto"
                  >
                    {updateApiKeysMutation.isPending ? "Updating..." : "Update API Keys"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}