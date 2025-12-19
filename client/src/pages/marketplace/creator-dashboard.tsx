import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Plus, Edit2, Eye, Send, TrendingUp, DollarSign, Users, Package, Sparkles, FileText, Wand2, Workflow, Layers } from 'lucide-react';

type ContentType = 'prompt' | 'template' | 'persona' | 'workflow' | 'bundle' | 'summary' | 'analysis' | 'study_guide';
type AccessModel = 'one_time' | 'subscription' | 'credit' | 'free_preview';
type ItemStatus = 'draft' | 'pending_review' | 'published' | 'rejected' | 'suspended';

interface Creator {
  id: number;
  userId: number;
  displayName: string;
  bio: string | null;
  totalEarnings: string;
  totalSales: number;
  isVerified: boolean;
  followerCount: number;
}

interface ContentItem {
  id: number;
  creatorId: number;
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  contentType: ContentType;
  accessModel: AccessModel;
  basePrice: string;
  creditCost: number;
  status: ItemStatus;
  averageRating: string | null;
  reviewCount: number;
  viewCount: number;
  purchaseCount: number;
}

interface Analytics {
  totalRevenue: string;
  totalSales: number;
  totalViews: number;
  averageRating: string;
  topItems: ContentItem[];
}

const CONTENT_TYPES = [
  { value: 'prompt', label: 'AI Prompt', icon: Sparkles, description: 'Custom prompts for AI writing assistance' },
  { value: 'template', label: 'Template', icon: FileText, description: 'Story outlines, character sheets, plot structures' },
  { value: 'persona', label: 'AI Persona', icon: Wand2, description: 'Custom AI personalities for writing assistance' },
  { value: 'workflow', label: 'Workflow', icon: Workflow, description: 'Multi-step writing processes and automation' },
  { value: 'bundle', label: 'Bundle', icon: Layers, description: 'Curated collection of multiple items' },
  { value: 'summary', label: 'Summary', icon: FileText, description: 'AI-generated book or chapter summaries' },
  { value: 'analysis', label: 'Analysis', icon: Sparkles, description: 'Literary analysis, themes, character studies' },
  { value: 'study_guide', label: 'Study Guide', icon: FileText, description: 'Comprehensive study materials and notes' },
] as const;

const ACCESS_MODELS = [
  { value: 'one_time', label: 'One-Time Purchase', description: 'Pay once, own forever' },
  { value: 'subscription', label: 'Subscription', description: 'Monthly access fee' },
  { value: 'credit', label: 'AI Credits', description: 'Purchase with platform credits' },
  { value: 'free_preview', label: 'Free Preview', description: 'Free with optional paid upgrades' },
] as const;

const STATUS_COLORS: Record<ItemStatus, string> = {
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  pending_review: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  published: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  suspended: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
};

export default function CreatorDashboard() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);

  const { data: creatorData, isLoading: creatorLoading } = useQuery<{ creator: Creator | null }>({
    queryKey: ['/api/marketplace/me/creator'],
  });
  
  const creator = creatorData?.creator ?? null;

  const { data: itemsData } = useQuery<{ items: ContentItem[] }>({
    queryKey: ['/api/marketplace/me/items'],
    enabled: !!creator,
  });
  
  const items = itemsData?.items ?? [];

  const { data: analyticsData } = useQuery<{ analytics: Analytics }>({
    queryKey: ['/api/marketplace/me/analytics'],
    enabled: !!creator,
  });
  
  const analytics = analyticsData?.analytics;

  const createCreatorMutation = useMutation({
    mutationFn: async (data: { displayName: string; bio?: string }) => {
      return await apiRequest('POST', '/api/marketplace/me/creator', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/me/creator'] });
      toast({ title: 'Creator profile created!', description: 'You can now start creating content.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const createItemMutation = useMutation({
    mutationFn: async (data: Partial<ContentItem>) => {
      return await apiRequest('POST', '/api/marketplace/me/items', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/me/items'] });
      setCreateDialogOpen(false);
      toast({ title: 'Item created!', description: 'Your item has been saved as a draft.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const submitForReviewMutation = useMutation({
    mutationFn: async (itemId: number) => {
      return await apiRequest('POST', `/api/marketplace/me/items/${itemId}/submit`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/me/items'] });
      toast({ title: 'Submitted for review', description: 'Your item will be reviewed by our team.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  if (creatorLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]" data-testid="creator-dashboard-loading">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!creator) {
    return <CreateCreatorProfile onSubmit={(data) => createCreatorMutation.mutate(data)} isLoading={createCreatorMutation.isPending} />;
  }

  return (
    <div className="container mx-auto py-8 px-4" data-testid="creator-dashboard">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Creator Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Welcome back, {creator.displayName}
            {creator.isVerified && (
              <Badge variant="secondary" className="ml-2">Verified</Badge>
            )}
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-item">
              <Plus className="w-4 h-4 mr-2" />
              Create New Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <CreateItemForm
              onSubmit={(data) => createItemMutation.mutate(data)}
              isLoading={createItemMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Earnings"
          value={`$${parseFloat(analytics?.totalRevenue || '0').toFixed(2)}`}
          icon={DollarSign}
          testId="stat-earnings"
        />
        <StatCard
          title="Total Sales"
          value={analytics?.totalSales?.toString() || '0'}
          icon={Package}
          testId="stat-sales"
        />
        <StatCard
          title="Total Views"
          value={analytics?.totalViews?.toString() || '0'}
          icon={Eye}
          testId="stat-views"
        />
        <StatCard
          title="Followers"
          value={creator.followerCount.toString()}
          icon={Users}
          testId="stat-followers"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="items" data-testid="tab-items">My Items ({items.length})</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          <TabsTrigger value="earnings" data-testid="tab-earnings">Earnings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Top Performing Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analytics?.topItems && analytics.topItems.length > 0 ? (
                  <div className="space-y-4">
                    {analytics.topItems.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{item.title}</p>
                          <p className="text-sm text-gray-500">{item.purchaseCount} sales</p>
                        </div>
                        <Badge variant="outline">${parseFloat(item.basePrice).toFixed(2)}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No sales yet. Create your first item to get started!</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" onClick={() => setCreateDialogOpen(true)} data-testid="button-quick-create">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New AI Content
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab('items')} data-testid="button-quick-items">
                  <Edit2 className="w-4 h-4 mr-2" />
                  Manage Existing Items
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab('analytics')} data-testid="button-quick-analytics">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="items">
          <ItemsList
            items={items}
            onSubmitForReview={(id) => submitForReviewMutation.mutate(id)}
            onEdit={(item) => setEditingItem(item)}
          />
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Performance Analytics</CardTitle>
              <CardDescription>Track your content performance over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                    {analytics?.averageRating || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Average Rating</p>
                </div>
                <div className="text-center p-6 rounded-lg bg-green-50 dark:bg-green-900/20">
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {items.filter(i => i.status === 'published').length}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Published Items</p>
                </div>
                <div className="text-center p-6 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                  <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                    {items.filter(i => i.status === 'pending_review').length}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Pending Review</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="earnings">
          <Card>
            <CardHeader>
              <CardTitle>Earnings Summary</CardTitle>
              <CardDescription>Your revenue and payout information</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-lg border">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Lifetime Earnings</p>
                  <p className="text-4xl font-bold text-green-600 dark:text-green-400">
                    ${parseFloat(creator.totalEarnings).toFixed(2)}
                  </p>
                </div>
                <div className="p-6 rounded-lg border">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Revenue Share</p>
                  <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">70%</p>
                  <p className="text-sm text-gray-500 mt-2">You keep 70% of all sales</p>
                </div>
              </div>
              <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  <strong>Note:</strong> Payouts are processed monthly. Minimum payout threshold is $10.00.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CreateCreatorProfile({ onSubmit, isLoading }: { onSubmit: (data: { displayName: string; bio?: string }) => void; isLoading: boolean }) {
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  return (
    <div className="container mx-auto py-12 px-4 max-w-lg" data-testid="create-creator-profile">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Become a Creator</CardTitle>
          <CardDescription>
            Start selling your AI prompts, templates, and workflows to the BookBridge community
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name *</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your creator name"
              data-testid="input-display-name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about your expertise..."
              rows={4}
              data-testid="input-bio"
            />
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Creator Benefits</h4>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>• Earn 70% of every sale</li>
              <li>• Reach thousands of writers</li>
              <li>• Build your brand in the literary community</li>
              <li>• Get verified creator status</li>
            </ul>
          </div>
          <Button
            className="w-full"
            onClick={() => onSubmit({ displayName, bio: bio || undefined })}
            disabled={!displayName || isLoading}
            data-testid="button-create-profile"
          >
            {isLoading ? 'Creating...' : 'Create Creator Profile'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function CreateItemForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void; isLoading: boolean }) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [contentType, setContentType] = useState<ContentType>('prompt');
  const [accessModel, setAccessModel] = useState<AccessModel>('one_time');
  const [basePrice, setBasePrice] = useState('');
  const [creditCost, setCreditCost] = useState('0');

  const handleSubmit = () => {
    onSubmit({
      title,
      summary,
      description: description || undefined,
      contentType,
      accessModel,
      basePrice: basePrice || undefined,
      creditCost: accessModel === 'credit' ? parseInt(creditCost) : undefined,
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Create New AI Content</DialogTitle>
        <DialogDescription>
          Create a new item to sell on the AI Content Marketplace
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Ultimate Character Development Prompt"
            data-testid="input-item-title"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="contentType">Content Type *</Label>
          <Select value={contentType} onValueChange={(v) => setContentType(v as ContentType)}>
            <SelectTrigger data-testid="select-content-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONTENT_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  <div className="flex items-center gap-2">
                    <type.icon className="w-4 h-4" />
                    {type.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="summary">Summary *</Label>
          <Textarea
            id="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="A brief description of what this item does..."
            rows={2}
            data-testid="input-item-summary"
          />
          <p className="text-xs text-gray-500">{summary.length}/500 characters</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Full Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed description, usage instructions, examples..."
            rows={4}
            data-testid="input-item-description"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="accessModel">Pricing Model</Label>
            <Select value={accessModel} onValueChange={(v) => setAccessModel(v as AccessModel)}>
              <SelectTrigger data-testid="select-access-model">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ACCESS_MODELS.map((model) => (
                  <SelectItem key={model.value} value={model.value}>
                    {model.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {accessModel === 'credit' ? (
            <div className="space-y-2">
              <Label htmlFor="creditCost">Credit Cost</Label>
              <Input
                id="creditCost"
                type="number"
                min="0"
                value={creditCost}
                onChange={(e) => setCreditCost(e.target.value)}
                placeholder="0"
                data-testid="input-credit-cost"
              />
            </div>
          ) : accessModel !== 'free_preview' ? (
            <div className="space-y-2">
              <Label htmlFor="basePrice">Price ($)</Label>
              <Input
                id="basePrice"
                type="number"
                min="0"
                step="0.01"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="9.99"
                data-testid="input-base-price"
              />
            </div>
          ) : null}
        </div>
      </div>
      <DialogFooter>
        <Button
          onClick={handleSubmit}
          disabled={!title || !summary || isLoading}
          data-testid="button-submit-item"
        >
          {isLoading ? 'Creating...' : 'Create Item'}
        </Button>
      </DialogFooter>
    </>
  );
}

function ItemsList({ items, onSubmitForReview, onEdit }: { items: ContentItem[]; onSubmitForReview: (id: number) => void; onEdit: (item: ContentItem) => void }) {
  const getContentTypeIcon = (type: ContentType) => {
    const typeConfig = CONTENT_TYPES.find(t => t.value === type);
    return typeConfig?.icon || Sparkles;
  };

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No items yet</h3>
          <p className="text-gray-500 mb-4">Create your first AI content to start selling on the marketplace.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item) => {
        const Icon = getContentTypeIcon(item.contentType);
        return (
          <Card key={item.id} data-testid={`item-card-${item.id}`}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-5 h-5 text-primary" />
                  <Badge className={STATUS_COLORS[item.status]}>{item.status.replace('_', ' ')}</Badge>
                </div>
                <Badge variant="outline">${parseFloat(item.basePrice).toFixed(2)}</Badge>
              </div>
              <CardTitle className="text-lg mt-2">{item.title}</CardTitle>
              <CardDescription className="line-clamp-2">{item.summary}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>{item.viewCount} views</span>
                <span>{item.purchaseCount} sales</span>
                {item.averageRating && <span>★ {parseFloat(item.averageRating).toFixed(1)}</span>}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => onEdit(item)} data-testid={`button-edit-${item.id}`}>
                  <Edit2 className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                {item.status === 'draft' && (
                  <Button size="sm" onClick={() => onSubmitForReview(item.id)} data-testid={`button-submit-${item.id}`}>
                    <Send className="w-4 h-4 mr-1" />
                    Submit
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, testId }: { title: string; value: string; icon: any; testId: string }) {
  return (
    <Card data-testid={testId}>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          </div>
          <div className="p-3 rounded-full bg-primary/10">
            <Icon className="w-6 h-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
