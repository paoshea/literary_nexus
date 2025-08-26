import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Building2, 
  Users, 
  Settings, 
  Palette, 
  Globe, 
  Crown, 
  Shield, 
  UserPlus,
  Trash2,
  Edit,
  Save,
  AlertCircle,
  CheckCircle,
  Code,
  Webhook,
  Key,
  Monitor,
  Zap
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';

interface Organization {
  id: number;
  name: string;
  type: string;
  slug: string;
  domain?: string;
  subscriptionTier: string;
  subscriptionStatus: string;
  billingEmail: string;
  settings: any;
  memberCount: number;
  userRole: string;
  userPermissions: any;
  branding?: {
    logo?: string;
    primaryColor?: string;
    secondaryColor?: string;
    customCSS?: string;
    customFavicon?: string;
    organizationName: string;
    customDomain?: string;
    whiteLabel?: boolean;
  };
}

interface Member {
  id: number;
  userId: string;
  role: string;
  joinedAt: string;
  user: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
}

export default function OrganizationDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [brandingSettings, setBrandingSettings] = useState<any>({});
  const [featureSettings, setFeatureSettings] = useState<any>({});
  const [webhookSettings, setWebhookSettings] = useState<any>({});
  const [coreSettings, setCoreSettings] = useState<any>({});
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('author');

  // Fetch current organization
  const { data: organization, isLoading: orgLoading } = useQuery<{ data: Organization }>({
    queryKey: ['/api/organizations/current'],
    enabled: !!user,
  });

  // Fetch organization members
  const { data: membersResponse, isLoading: membersLoading } = useQuery<{ data: Member[] }>({
    queryKey: ['/api/organizations/members'],
    enabled: !!user && !!organization,
  });

  const members = membersResponse?.data || [];
  const org = organization?.data;

  // Initialize settings when organization loads
  useEffect(() => {
    if (org?.settings) {
      setBrandingSettings(org.settings.branding || {});
      setFeatureSettings(org.settings.features || {});
      setWebhookSettings(org.settings.integrations || {});
    }
    if (org) {
      setCoreSettings({
        name: org.name,
        type: org.type,
        billingEmail: org.billingEmail
      });
    }
  }, [org]);

  // Update branding settings mutation
  const updateBrandingMutation = useMutation({
    mutationFn: async (settings: any) => {
      const response = await apiRequest('PUT', '/api/organizations/settings', {
        branding: settings
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/current'] });
      toast({
        title: 'Branding Updated',
        description: 'Your organization branding has been successfully updated.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Update Failed',
        description: error.message || 'Failed to update branding settings.',
        variant: 'destructive',
      });
    },
  });

  // Update feature settings mutation
  const updateFeaturesMutation = useMutation({
    mutationFn: async (features: any) => {
      const response = await apiRequest('PUT', '/api/organizations/settings', {
        features
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/current'] });
      toast({
        title: 'Features Updated',
        description: 'Organization features have been successfully updated.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Update Failed',
        description: error.message || 'Failed to update feature settings.',
        variant: 'destructive',
      });
    },
  });

  // Update custom domain mutation
  const updateDomainMutation = useMutation({
    mutationFn: async (domain: string) => {
      const response = await apiRequest('PUT', '/api/organizations/domain', { domain });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/current'] });
      toast({
        title: 'Domain Updated',
        description: 'Custom domain has been successfully updated.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Domain Update Failed',
        description: error.message || 'Failed to update custom domain.',
        variant: 'destructive',
      });
    },
  });

  // Invite user mutation
  const inviteUserMutation = useMutation({
    mutationFn: async ({ email, role }: { email: string; role: string }) => {
      const response = await apiRequest('POST', '/api/organizations/invite', { email, role });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/members'] });
      setInviteEmail('');
      toast({
        title: 'Invitation Sent',
        description: 'User has been successfully invited to the organization.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Invitation Failed',
        description: error.message || 'Failed to invite user.',
        variant: 'destructive',
      });
    },
  });

  // Generate API key mutation
  const generateApiKeyMutation = useMutation({
    mutationFn: async (keyName: string) => {
      const response = await apiRequest('POST', '/api/organizations/api-keys/generate', { name: keyName });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/current'] });
      toast({
        title: 'API Key Generated',
        description: `New API key "${data.name}" has been created. Please save it securely.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Generation Failed',
        description: error.message || 'Failed to generate API key.',
        variant: 'destructive',
      });
    },
  });

  // Update core settings mutation
  const updateCoreSettingsMutation = useMutation({
    mutationFn: async (settings: any) => {
      const response = await apiRequest('PUT', '/api/organizations/core-settings', settings);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/current'] });
      toast({
        title: 'Settings Updated',
        description: 'Core organization settings have been successfully updated.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Update Failed',
        description: error.message || 'Failed to update organization settings.',
        variant: 'destructive',
      });
    },
  });

  // Revoke API key mutation
  const revokeApiKeyMutation = useMutation({
    mutationFn: async (keyName: string) => {
      const response = await apiRequest('DELETE', `/api/organizations/api-keys/${keyName}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/current'] });
      toast({
        title: 'API Key Revoked',
        description: 'API key has been successfully revoked.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Revocation Failed',
        description: error.message || 'Failed to revoke API key.',
        variant: 'destructive',
      });
    },
  });

  // Configure webhook mutation
  const configureWebhookMutation = useMutation({
    mutationFn: async (webhookConfig: any) => {
      const response = await apiRequest('POST', '/api/organizations/webhook/configure', webhookConfig);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/current'] });
      toast({
        title: 'Webhook Configured',
        description: 'Webhook has been successfully configured.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Configuration Failed',
        description: error.message || 'Failed to configure webhook.',
        variant: 'destructive',
      });
    },
  });

  // Remove user mutation
  const removeUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest('DELETE', `/api/organizations/members/${userId}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/organizations/members'] });
      toast({
        title: 'User Removed',
        description: 'User has been successfully removed from the organization.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Removal Failed',
        description: error.message || 'Failed to remove user.',
        variant: 'destructive',
      });
    },
  });

  const handleSaveBranding = () => {
    updateBrandingMutation.mutate(brandingSettings);
  };

  const handleSaveFeatures = () => {
    updateFeaturesMutation.mutate(featureSettings);
  };

  const handleUpdateDomain = (domain: string) => {
    if (domain.trim()) {
      updateDomainMutation.mutate(domain.trim());
    }
  };

  const handleInviteUser = () => {
    if (inviteEmail.trim()) {
      inviteUserMutation.mutate({ email: inviteEmail.trim(), role: inviteRole });
    }
  };

  const handleRemoveUser = (userId: string) => {
    if (confirm('Are you sure you want to remove this user from the organization?')) {
      removeUserMutation.mutate(userId);
    }
  };

  const handleConfigureWebhook = () => {
    if (webhookSettings.webhookUrl?.trim()) {
      configureWebhookMutation.mutate({
        url: webhookSettings.webhookUrl.trim(),
        events: ['book.published', 'member.added', 'subscription.updated'],
        secret: webhookSettings.webhookSecret || undefined
      });
    }
  };

  const handleGenerateApiKey = () => {
    const keyName = prompt('Enter a name for this API key:');
    if (keyName?.trim()) {
      generateApiKeyMutation.mutate(keyName.trim());
    }
  };

  const handleRevokeApiKey = (keyName: string) => {
    if (confirm(`Are you sure you want to revoke the API key "${keyName}"? This action cannot be undone.`)) {
      revokeApiKeyMutation.mutate(keyName);
    }
  };

  const handleSaveCoreSettings = () => {
    const updates: any = {};
    if (coreSettings.name !== org?.name) updates.name = coreSettings.name;
    if (coreSettings.type !== org?.type) updates.type = coreSettings.type;
    if (coreSettings.billingEmail !== org?.billingEmail) updates.billingEmail = coreSettings.billingEmail;
    
    if (Object.keys(updates).length > 0) {
      updateCoreSettingsMutation.mutate(updates);
    }
  };

  if (orgLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="h-screen flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="container mx-auto p-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No organization found. Please ensure you have access to an organization or create one.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const hasAdminAccess = ['owner', 'admin'].includes(org.userRole);
  const isEnterprise = ['professional', 'enterprise'].includes(org.subscriptionTier.toLowerCase());

  return (
    <div className="container mx-auto p-6 bg-white dark:bg-gray-800 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                <Building2 className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                {org.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1 sm:mt-2 text-sm sm:text-base">
                {org.type === 'publisher' ? 'Publishing Organization' : 'Independent Author'} • {org.memberCount} members
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <Badge variant={org.subscriptionStatus === 'active' ? 'default' : 'destructive'} className="text-xs sm:text-sm">
                {org.subscriptionTier} Plan
              </Badge>
              <Badge variant="outline" className="text-xs sm:text-sm">{org.userRole}</Badge>
            </div>
          </div>
        </div>

        {/* Enterprise Features Banner */}
        {!isEnterprise && hasAdminAccess && (
          <Alert className="mb-4 sm:mb-6 border-primary bg-primary/5">
            <Crown className="h-4 w-4" />
            <AlertDescription className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <span className="text-sm sm:text-base">Upgrade to Professional or Enterprise for white-label branding, custom domains, and API access.</span>
              <Button size="sm" className="w-full sm:w-auto">Upgrade Plan</Button>
            </AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1 h-auto p-1 bg-gray-100 dark:bg-gray-700">
            <TabsTrigger value="overview" className="text-xs sm:text-sm px-2 sm:px-3 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">Overview</TabsTrigger>
            <TabsTrigger value="branding" className="text-xs sm:text-sm px-2 sm:px-3 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">Brand</TabsTrigger>
            <TabsTrigger value="members" className="text-xs sm:text-sm px-2 sm:px-3 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">Team</TabsTrigger>
            <TabsTrigger value="domains" className="text-xs sm:text-sm px-2 sm:px-3 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">Domains</TabsTrigger>
            <TabsTrigger value="integrations" className="text-xs sm:text-sm px-2 sm:px-3 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">API</TabsTrigger>
            <TabsTrigger value="settings" className="text-xs sm:text-sm px-2 sm:px-3 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">Settings</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{org.memberCount}</div>
                  <p className="text-xs text-muted-foreground">
                    Active organization members
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Subscription</CardTitle>
                  <Crown className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{org.subscriptionTier}</div>
                  <p className="text-xs text-muted-foreground">
                    {org.subscriptionStatus} status
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Custom Domain</CardTitle>
                  <Globe className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {org.domain ? '✓' : '—'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {org.domain || 'Not configured'}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Common organization management tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('members')}
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Invite Team Members
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('branding')}
                    disabled={!isEnterprise}
                  >
                    <Palette className="h-4 w-4 mr-2" />
                    Customize Branding
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => setActiveTab('domains')}
                    disabled={!isEnterprise}
                  >
                    <Globe className="h-4 w-4 mr-2" />
                    Configure Custom Domain
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Organization Info</CardTitle>
                  <CardDescription>Basic organization details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Organization Type</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {org.type === 'publisher' ? 'Publishing Organization' : 'Independent Author'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Billing Email</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{org.billingEmail}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Organization Slug</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {org.slug}.bookbridge.com
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* White-Label Branding Tab */}
          <TabsContent value="branding" className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
            {!isEnterprise ? (
              <Alert>
                <Crown className="h-4 w-4" />
                <AlertDescription>
                  White-label branding is available on Professional and Enterprise plans. 
                  <Button variant="link" className="p-0 h-auto ml-1">Upgrade to unlock</Button>
                </AlertDescription>
              </Alert>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Visual Branding</CardTitle>
                    <CardDescription>
                      Customize your organization's visual identity
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="logo">Logo URL</Label>
                      <Input
                        id="logo"
                        value={brandingSettings.logo || ''}
                        onChange={(e) => setBrandingSettings({ ...brandingSettings, logo: e.target.value })}
                        placeholder="https://your-domain.com/logo.png"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="primaryColor">Primary Color</Label>
                      <Input
                        id="primaryColor"
                        type="color"
                        value={brandingSettings.primaryColor || '#3B82F6'}
                        onChange={(e) => setBrandingSettings({ ...brandingSettings, primaryColor: e.target.value })}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="secondaryColor">Secondary Color</Label>
                      <Input
                        id="secondaryColor"
                        type="color"
                        value={brandingSettings.secondaryColor || '#64748B'}
                        onChange={(e) => setBrandingSettings({ ...brandingSettings, secondaryColor: e.target.value })}
                      />
                    </div>

                    <div>
                      <Label htmlFor="favicon">Custom Favicon URL</Label>
                      <Input
                        id="favicon"
                        value={brandingSettings.customFavicon || ''}
                        onChange={(e) => setBrandingSettings({ ...brandingSettings, customFavicon: e.target.value })}
                        placeholder="https://your-domain.com/favicon.ico"
                      />
                    </div>
                    
                    <Button 
                      onClick={handleSaveBranding}
                      disabled={updateBrandingMutation.isPending}
                      className="w-full"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {updateBrandingMutation.isPending ? 'Saving...' : 'Save Branding'}
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Custom CSS</CardTitle>
                    <CardDescription>
                      Advanced styling customization
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="customCSS">Custom CSS</Label>
                      <Textarea
                        id="customCSS"
                        value={brandingSettings.customCSS || ''}
                        onChange={(e) => setBrandingSettings({ ...brandingSettings, customCSS: e.target.value })}
                        placeholder="/* Your custom CSS here */"
                        rows={10}
                        className="font-mono"
                      />
                    </div>
                    
                    <Alert>
                      <Code className="h-4 w-4" />
                      <AlertDescription>
                        Custom CSS will be applied to your organization's pages. Use with caution.
                      </AlertDescription>
                    </Alert>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {/* Team Members Tab */}
          <TabsContent value="members" className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
            {hasAdminAccess && (
              <Card>
                <CardHeader>
                  <CardTitle>Invite New Member</CardTitle>
                  <CardDescription>
                    Add team members to your organization
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    <Input
                      placeholder="Enter email address"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="flex-1"
                    />
                    <Select value={inviteRole} onValueChange={setInviteRole}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reader">Reader</SelectItem>
                        <SelectItem value="author">Author</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={handleInviteUser}
                      disabled={!inviteEmail.trim() || inviteUserMutation.isPending}
                    >
                      <UserPlus className="h-4 w-4 mr-2" />
                      Invite
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Organization Members</CardTitle>
                <CardDescription>
                  Manage your team members and their roles
                </CardDescription>
              </CardHeader>
              <CardContent>
                {membersLoading ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            {member.user.firstName?.[0] || member.user.email[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium">
                              {member.user.firstName && member.user.lastName 
                                ? `${member.user.firstName} ${member.user.lastName}`
                                : member.user.email
                              }
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {member.user.email}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={member.role === 'owner' ? 'default' : 'outline'}>
                            {member.role}
                          </Badge>
                          {hasAdminAccess && member.role !== 'owner' && member.userId !== user?.id && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRemoveUser(member.userId)}
                              disabled={removeUserMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Custom Domains Tab */}
          <TabsContent value="domains" className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
            {!isEnterprise ? (
              <Alert>
                <Globe className="h-4 w-4" />
                <AlertDescription>
                  Custom domains are available on Professional and Enterprise plans.
                  <Button variant="link" className="p-0 h-auto ml-1">Upgrade to unlock</Button>
                </AlertDescription>
              </Alert>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Custom Domain Configuration</CardTitle>
                  <CardDescription>
                    Configure a custom domain for your organization
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="domain">Custom Domain</Label>
                    <div className="flex gap-2">
                      <Input
                        id="domain"
                        defaultValue={org.domain || ''}
                        placeholder="your-domain.com"
                        onBlur={(e) => {
                          if (e.target.value !== org.domain) {
                            handleUpdateDomain(e.target.value);
                          }
                        }}
                      />
                      <Button variant="outline">
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <Alert>
                    <Monitor className="h-4 w-4" />
                    <AlertDescription>
                      <strong>DNS Configuration Required:</strong><br />
                      Point your domain's CNAME record to: <code>{org.slug}.bookbridge.com</code>
                    </AlertDescription>
                  </Alert>

                  <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
                    <h4 className="font-medium mb-2">Current Configuration</h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium">Default URL:</span> {org.slug}.bookbridge.com
                      </div>
                      {org.domain && (
                        <div>
                          <span className="font-medium">Custom Domain:</span> {org.domain}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* API & Integrations Tab */}
          <TabsContent value="integrations" className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>API Access</CardTitle>
                  <CardDescription>
                    Enterprise API access for integrations
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="apiAccess">Enable API Access</Label>
                    <Switch
                      id="apiAccess"
                      checked={featureSettings.apiAccess || false}
                      onCheckedChange={(checked) => 
                        setFeatureSettings({ ...featureSettings, apiAccess: checked })
                      }
                      disabled={!isEnterprise}
                    />
                  </div>
                  
                  {!isEnterprise && (
                    <Alert>
                      <Key className="h-4 w-4" />
                      <AlertDescription>
                        API access requires Professional or Enterprise plan.
                      </AlertDescription>
                    </Alert>
                  )}

                  {isEnterprise && featureSettings.apiAccess && (
                    <div className="space-y-4">
                      <div>
                        <Label>API Endpoint</Label>
                        <code className="block p-2 bg-gray-100 dark:bg-gray-800 rounded text-sm">
                          https://api.bookbridge.com/v1/{org.slug}
                        </code>
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <Label>API Keys</Label>
                          <Button
                            size="sm"
                            onClick={handleGenerateApiKey}
                            disabled={generateApiKeyMutation.isPending}
                          >
                            <Key className="h-4 w-4 mr-2" />
                            {generateApiKeyMutation.isPending ? 'Generating...' : 'Generate Key'}
                          </Button>
                        </div>
                        
                        {webhookSettings.apiKeys && Object.keys(webhookSettings.apiKeys).length > 0 ? (
                          <div className="space-y-2">
                            {Object.entries(webhookSettings.apiKeys).map(([name, key]: [string, any]) => (
                              <div key={name} className="flex items-center justify-between p-2 border rounded">
                                <div>
                                  <p className="font-medium text-sm">{name}</p>
                                  <code className="text-xs text-gray-600 dark:text-gray-400">
                                    {key.substring(0, 8)}...{key.substring(key.length - 4)}
                                  </code>
                                </div>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleRevokeApiKey(name)}
                                  disabled={revokeApiKeyMutation.isPending}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            No API keys generated yet. Create one to get started.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Webhooks</CardTitle>
                  <CardDescription>
                    Configure webhooks for real-time updates
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="webhookUrl">Webhook URL</Label>
                    <Input
                      id="webhookUrl"
                      value={webhookSettings.webhookUrl || ''}
                      onChange={(e) => setWebhookSettings({ ...webhookSettings, webhookUrl: e.target.value })}
                      placeholder="https://your-app.com/webhook"
                      disabled={!isEnterprise || !featureSettings.apiAccess}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="webhookSecret">Webhook Secret (Optional)</Label>
                    <Input
                      id="webhookSecret"
                      type="password"
                      value={webhookSettings.webhookSecret || ''}
                      onChange={(e) => setWebhookSettings({ ...webhookSettings, webhookSecret: e.target.value })}
                      placeholder="Optional webhook verification secret"
                      disabled={!isEnterprise || !featureSettings.apiAccess}
                    />
                  </div>
                  
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={handleConfigureWebhook}
                    disabled={!isEnterprise || !featureSettings.apiAccess || !webhookSettings.webhookUrl?.trim() || configureWebhookMutation.isPending}
                  >
                    <Webhook className="h-4 w-4 mr-2" />
                    {configureWebhookMutation.isPending ? 'Configuring...' : 'Configure Webhook'}
                  </Button>
                  
                  {isEnterprise && featureSettings.apiAccess && webhookSettings.webhookUrl && (
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        Webhook configured for: book.published, member.added, subscription.updated
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Feature Toggles</CardTitle>
                <CardDescription>
                  Enable advanced enterprise features
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* White-label Mode Toggle */}
                <div className="border-2 border-dashed border-blue-200 dark:border-blue-800 rounded-lg p-4 bg-blue-50/30 dark:bg-blue-950/20">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <Label htmlFor="whiteLabel" className="text-base font-semibold">White-label Mode</Label>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Hide BookBridge branding completely
                      </p>
                    </div>
                    <div className="ml-4 p-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 shadow-sm">
                      <Switch
                        id="whiteLabel"
                        checked={featureSettings.whiteLabel || false}
                        onCheckedChange={(checked) => 
                          setFeatureSettings({ ...featureSettings, whiteLabel: checked })
                        }
                        disabled={!isEnterprise}
                        className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-200 dark:data-[state=unchecked]:bg-gray-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Single Sign-On Toggle */}
                <div className="border-2 border-dashed border-green-200 dark:border-green-800 rounded-lg p-4 bg-green-50/30 dark:bg-green-950/20">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <Label htmlFor="ssoEnabled" className="text-base font-semibold">Single Sign-On (SSO)</Label>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Enable SAML/OAuth SSO integration
                      </p>
                    </div>
                    <div className="ml-4 p-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 shadow-sm">
                      <Switch
                        id="ssoEnabled"
                        checked={featureSettings.ssoEnabled || false}
                        onCheckedChange={(checked) => 
                          setFeatureSettings({ ...featureSettings, ssoEnabled: checked })
                        }
                        disabled={!isEnterprise}
                        className="data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-gray-200 dark:data-[state=unchecked]:bg-gray-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button 
                    onClick={handleSaveFeatures}
                    disabled={updateFeaturesMutation.isPending}
                    className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
                    size="lg"
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    {updateFeaturesMutation.isPending ? 'Saving Features...' : 'Save Features'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6 bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
            <Card>
              <CardHeader>
                <CardTitle>Organization Settings</CardTitle>
                <CardDescription>
                  Manage organization preferences and configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="orgName">Organization Name</Label>
                  <Input 
                    id="orgName"
                    value={coreSettings.name || ''} 
                    onChange={(e) => setCoreSettings({ ...coreSettings, name: e.target.value })}
                    disabled={!hasAdminAccess}
                  />
                </div>
                
                <div>
                  <Label htmlFor="orgType">Organization Type</Label>
                  <Select 
                    value={coreSettings.type} 
                    onValueChange={(value) => setCoreSettings({ ...coreSettings, type: value })}
                    disabled={!hasAdminAccess}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="publisher">Publishing Organization</SelectItem>
                      <SelectItem value="independent_author">Independent Author</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="billingEmail">Billing Email</Label>
                  <Input 
                    id="billingEmail"
                    type="email"
                    value={coreSettings.billingEmail || ''} 
                    onChange={(e) => setCoreSettings({ ...coreSettings, billingEmail: e.target.value })}
                    disabled={!hasAdminAccess}
                  />
                </div>

                {hasAdminAccess ? (
                  <Button
                    onClick={handleSaveCoreSettings}
                    disabled={updateCoreSettingsMutation.isPending}
                    className="w-full"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {updateCoreSettingsMutation.isPending ? 'Saving...' : 'Save Organization Settings'}
                  </Button>
                ) : (
                  <Alert>
                    <Shield className="h-4 w-4" />
                    <AlertDescription>
                      Organization settings can only be modified by owners and admins.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}