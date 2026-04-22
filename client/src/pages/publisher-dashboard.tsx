import React, { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { ExternalListingsPanel, type DistributionSubmission } from '@/components/external-listings-panel';
import { BookListingBadges } from '@/components/book-listing-badges';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  DollarSign, 
  Eye, 
  Star, 
  Calendar, 
  Filter,
  Download,
  Mail,
  Settings,
  BarChart3,
  PieChart,
  Activity,
  Clock,
  Award,
  Target,
  AlertTriangle,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface Author {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  joinedAt: string;
  status: 'active' | 'inactive' | 'pending';
  booksPublished: number;
  totalRevenue: number;
  monthlyRevenue: number;
  readerCount: number;
  averageRating: number;
  lastActiveAt: string;
  subscriptionTier: 'basic' | 'professional' | 'enterprise';
  lifetimeMember: boolean;
}

interface OrganizationStats {
  totalAuthors: number;
  activeAuthors: number;
  totalBooks: number;
  totalReaders: number;
  monthlyRevenue: number;
  yearlyRevenue: number;
  averageRating: number;
  totalDownloads: number;
  revenueGrowth: number;
  authorGrowth: number;
}

interface BookMetrics {
  id: number;
  title: string;
  author: string;
  publishedAt: string;
  status: 'published' | 'draft' | 'under_review';
  readers: number;
  revenue: number;
  rating: number;
  downloads: number;
  lastActivity: string;
}

interface RevenueData {
  month: string;
  revenue: number;
  authors: number;
  books: number;
}

// Chart color palette
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

// Default chart data (used as fallback when no API data available)
const defaultBookPerformanceData = [
  { name: 'Fiction', value: 0, color: COLORS[0] },
  { name: 'Non-fiction', value: 0, color: COLORS[1] },
  { name: 'Biography', value: 0, color: COLORS[2] },
  { name: 'Poetry', value: 0, color: COLORS[3] }
];

const defaultAuthorActivityData = [
  { day: 'Mon', posts: 0, engagement: 0 },
  { day: 'Tue', posts: 0, engagement: 0 },
  { day: 'Wed', posts: 0, engagement: 0 },
  { day: 'Thu', posts: 0, engagement: 0 },
  { day: 'Fri', posts: 0, engagement: 0 },
  { day: 'Sat', posts: 0, engagement: 0 },
  { day: 'Sun', posts: 0, engagement: 0 }
];

export default function PublisherDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('revenue');
  type RetailerFilter = 'all' | 'amazon_kdp' | 'draft2digital';
  type ListingStatusFilter = 'all' | 'submitted' | 'failed' | 'pending' | 'not_listed';
  const booksFilterStorageKey = user?.id
    ? `publisher-dashboard:books-filter:${user.id}`
    : null;
  const readPersistedBooksFilter = (): { retailer: RetailerFilter; status: ListingStatusFilter } | null => {
    if (typeof window === 'undefined' || !booksFilterStorageKey) return null;
    try {
      const raw = window.localStorage.getItem(booksFilterStorageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { retailer?: string; status?: string };
      const retailerOptions: RetailerFilter[] = ['all', 'amazon_kdp', 'draft2digital'];
      const statusOptions: ListingStatusFilter[] = ['all', 'submitted', 'failed', 'pending', 'not_listed'];
      const retailer = retailerOptions.includes(parsed.retailer as RetailerFilter)
        ? (parsed.retailer as RetailerFilter)
        : 'all';
      const status = statusOptions.includes(parsed.status as ListingStatusFilter)
        ? (parsed.status as ListingStatusFilter)
        : 'all';
      return { retailer, status };
    } catch {
      return null;
    }
  };
  const [retailerFilter, setRetailerFilter] = useState<RetailerFilter>(
    () => readPersistedBooksFilter()?.retailer ?? 'all'
  );
  const [listingStatusFilter, setListingStatusFilter] = useState<ListingStatusFilter>(
    () => readPersistedBooksFilter()?.status ?? 'all'
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !booksFilterStorageKey) return;
    const persisted = readPersistedBooksFilter();
    setRetailerFilter(persisted?.retailer ?? 'all');
    setListingStatusFilter(persisted?.status ?? 'all');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booksFilterStorageKey]);

  useEffect(() => {
    if (typeof window === 'undefined' || !booksFilterStorageKey) return;
    if (retailerFilter === 'all' && listingStatusFilter === 'all') {
      window.localStorage.removeItem(booksFilterStorageKey);
      return;
    }
    window.localStorage.setItem(
      booksFilterStorageKey,
      JSON.stringify({ retailer: retailerFilter, status: listingStatusFilter })
    );
  }, [booksFilterStorageKey, retailerFilter, listingStatusFilter]);
  
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'author' as 'author' | 'editor',
    message: ''
  });

  // Test functionality state
  const [autoTestEnabled, setAutoTestEnabled] = useState(false);
  const [testResults, setTestResults] = useState<Array<{
    endpoint: string;
    name: string;
    status: number;
    data: any;
    timestamp: string;
    success: boolean;
  }>>([]);

  // Fetch organization stats
  const { data: orgStats, isLoading: statsLoading } = useQuery<OrganizationStats>({
    queryKey: ['/api/organization/stats'],
  });

  // Fetch organization authors
  const { data: authors, isLoading: authorsLoading } = useQuery<Author[]>({
    queryKey: ['/api/organization/authors'],
  });

  // Fetch book metrics
  const { data: bookMetrics } = useQuery<BookMetrics[]>({
    queryKey: ['/api/organization/book-metrics'],
  });

  // Fetch revenue data
  const { data: revenueData } = useQuery<RevenueData[]>({
    queryKey: ['/api/organization/revenue-data'],
  });

  // Fetch distribution submissions to power retailer status filters
  const { data: submissionsData } = useQuery<{ submissions: DistributionSubmission[] }>({
    queryKey: ['/api/self-publishing/distribution-channels/submissions'],
  });

  const latestSubmissionsByBook = useMemo(() => {
    const all = submissionsData?.submissions ?? [];
    const latestByKey = new Map<string, DistributionSubmission>();
    for (const s of all) {
      const key = `${s.bookId}-${s.partner}`;
      const prev = latestByKey.get(key);
      const tNew = new Date(s.updatedAt ?? s.createdAt ?? 0).getTime();
      const tPrev = prev ? new Date(prev.updatedAt ?? prev.createdAt ?? 0).getTime() : -Infinity;
      if (!prev || tNew >= tPrev) latestByKey.set(key, s);
    }
    const result = new Map<number, Map<string, DistributionSubmission>>();
    for (const s of latestByKey.values()) {
      const inner = result.get(s.bookId) ?? new Map<string, DistributionSubmission>();
      inner.set(s.partner, s);
      result.set(s.bookId, inner);
    }
    return result;
  }, [submissionsData]);

  const normalizedListingStatus = (status: string): 'submitted' | 'failed' | 'pending' => {
    if (status === 'submitted') return 'submitted';
    if (status === 'failed') return 'failed';
    return 'pending';
  };

  const filteredBookMetrics = useMemo(() => {
    if (!bookMetrics) return bookMetrics;
    if (retailerFilter === 'all' && listingStatusFilter === 'all') return bookMetrics;
    return bookMetrics.filter((book) => {
      const partners = latestSubmissionsByBook.get(book.id);
      if (retailerFilter === 'all') {
        if (listingStatusFilter === 'all') return true;
        if (listingStatusFilter === 'not_listed') return !partners || partners.size === 0;
        if (!partners) return false;
        for (const sub of partners.values()) {
          if (normalizedListingStatus(sub.status) === listingStatusFilter) return true;
        }
        return false;
      }
      const sub = partners?.get(retailerFilter);
      if (listingStatusFilter === 'not_listed') return !sub;
      if (!sub) return false;
      if (listingStatusFilter === 'all') return true;
      return normalizedListingStatus(sub.status) === listingStatusFilter;
    });
  }, [bookMetrics, latestSubmissionsByBook, retailerFilter, listingStatusFilter]);

  const [republishingKey, setRepublishingKey] = useState<string | null>(null);
  const republishMutation = useMutation({
    mutationFn: async ({ partner, bookId }: { partner: string; bookId: number }) =>
      apiRequest('POST', `/api/self-publishing/distribution-channels/${partner}/publish`, { bookId }),
    onMutate: ({ partner, bookId }) => setRepublishingKey(`${partner}-${bookId}`),
    onSuccess: () => {
      toast({ title: 'Publish attempted', description: 'Submission updated — see latest status below.' });
      queryClient.invalidateQueries({ queryKey: ['/api/self-publishing/distribution-channels/submissions'] });
    },
    onError: (err: any) => {
      toast({
        title: 'Publish failed',
        description: err?.message ?? 'Partner rejected the submission.',
        variant: 'destructive',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/self-publishing/distribution-channels/submissions'] });
    },
    onSettled: () => setRepublishingKey(null),
  });

  const resolveRowAction = (bookId: number): { partner: string; label: string; title: string } | null => {
    const partners = latestSubmissionsByBook.get(bookId);
    if (retailerFilter !== 'all') {
      const sub = partners?.get(retailerFilter);
      const label = !sub
        ? `Publish to ${retailerFilter === 'amazon_kdp' ? 'Amazon KDP' : 'Draft2Digital'}`
        : sub.status === 'failed' ? 'Retry' : 'Re-publish';
      const title = !sub
        ? 'Start a new submission for this retailer'
        : sub.status === 'failed' ? 'Retry this failed submission' : 'Re-publish to refresh the listing';
      return { partner: retailerFilter, label, title };
    }
    if (!partners || partners.size === 0) return null;
    // Prefer a failed submission to retry; otherwise fall back to the most recent one.
    let target: DistributionSubmission | undefined;
    for (const sub of partners.values()) {
      if (normalizedListingStatus(sub.status) === 'failed') {
        if (!target || new Date(sub.updatedAt ?? sub.createdAt ?? 0) > new Date(target.updatedAt ?? target.createdAt ?? 0)) {
          target = sub;
        }
      }
    }
    if (!target) return null;
    return { partner: target.partner, label: 'Retry', title: 'Retry this failed submission' };
  };

  // NEW: Fetch dual-path publishing ecosystem data
  const { data: publishingAnalytics, isLoading: publishingLoading } = useQuery({
    queryKey: ['/api/publishing/analytics', user?.id],
    enabled: !!user,
  });

  // NEW: Fetch market intelligence for strategic insights
  const { data: marketIntelligence, isLoading: marketLoading } = useQuery({
    queryKey: ['/api/publishing/market-intelligence', 'all'],
    enabled: !!user,
  });

  // NEW: Fetch publisher organizations data
  const { data: publisherOrganizations, isLoading: orgsLoading } = useQuery({
    queryKey: ['/api/publishing/publisher/organizations'],
    enabled: !!user,
  });

  // Chart data - derived from API data with fallbacks
  const revenueChartData = useMemo(() => {
    const data = revenueData as RevenueData[] | undefined;
    if (data && data.length > 0) {
      return data.map((d: RevenueData) => ({
        month: d.month,
        revenue: d.revenue || 0,
        books: d.books || 0,
        authors: d.authors || 0
      }));
    }
    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(month => ({
      month, revenue: 0, books: 0, authors: 0
    }));
  }, [revenueData]);

  const bookPerformanceData = useMemo(() => {
    const metrics = bookMetrics as BookMetrics[] | undefined;
    if (metrics && metrics.length > 0) {
      const statusCounts = metrics.reduce((acc: Record<string, number>, book: BookMetrics) => {
        const status = book.status || 'draft';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      return Object.entries(statusCounts).map(([name, value], i) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1).replace('_', ' '),
        value,
        color: COLORS[i % COLORS.length]
      }));
    }
    return defaultBookPerformanceData;
  }, [bookMetrics]);

  const authorActivityData = useMemo(() => {
    const authorsList = authors as Author[] | undefined;
    if (authorsList && authorsList.length > 0) {
      return defaultAuthorActivityData.map((d, i) => ({
        ...d,
        posts: authorsList.filter((a: Author) => a.booksPublished > i).length,
        engagement: Math.round(authorsList.reduce((sum: number, a: Author) => sum + (a.readerCount || 0), 0) / (authorsList.length || 1))
      }));
    }
    return defaultAuthorActivityData;
  }, [authors]);

  // Invite author mutation
  const inviteAuthorMutation = useMutation({
    mutationFn: async (inviteData: typeof inviteForm) => {
      return apiRequest('POST', '/api/organization/invite-author', inviteData);
    },
    onSuccess: () => {
      toast({
        title: "Invitation Sent",
        description: "Author invitation has been sent successfully",
      });
      setIsInviteDialogOpen(false);
      setInviteForm({ email: '', role: 'author', message: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/organization/authors'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Invitation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleInviteAuthor = () => {
    if (!inviteForm.email) {
      toast({
        title: "Validation Error",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }
    inviteAuthorMutation.mutate(inviteForm);
  };

  const filteredAuthors = authors?.filter(author => {
    if (filterStatus === 'all') return true;
    return author.status === filterStatus;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'revenue':
        return b.totalRevenue - a.totalRevenue;
      case 'books':
        return b.booksPublished - a.booksPublished;
      case 'readers':
        return (b.readerCount || 0) - (a.readerCount || 0);
      case 'rating':
        return b.averageRating - a.averageRating;
      default:
        return 0;
    }
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Test functions
  const testAPI = async (endpoint: string, name: string) => {
    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      const result = {
        endpoint,
        name,
        status: response.status,
        data,
        timestamp: new Date().toLocaleTimeString(),
        success: response.ok
      };
      
      setTestResults(prev => [result, ...prev.slice(0, 19)]); // Keep last 20 results
      
      if (!response.ok) {
        toast({
          title: `Test Failed: ${name}`,
          description: `${endpoint} returned ${response.status}`,
          variant: "destructive"
        });
      } else {
        toast({
          title: `Test Passed: ${name}`,
          description: `${endpoint} returned valid data`,
        });
      }
    } catch (error) {
      const result = {
        endpoint,
        name,
        status: 0,
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
        timestamp: new Date().toLocaleTimeString(),
        success: false
      };
      
      setTestResults(prev => [result, ...prev.slice(0, 19)]);
      
      toast({
        title: `Test Error: ${name}`,
        description: `Failed to call ${endpoint}`,
        variant: "destructive"
      });
    }
  };

  const runAllTests = async () => {
    const endpoints = [
      { endpoint: '/api/organization/stats', name: 'Organization Stats' },
      { endpoint: '/api/organization/authors', name: 'Authors List' },
      { endpoint: '/api/organization/book-metrics', name: 'Book Metrics' },
      { endpoint: '/api/organization/revenue-data', name: 'Revenue Data' }
    ];

    toast({
      title: "Running All Tests",
      description: "Testing all Publisher API endpoints...",
    });

    for (const test of endpoints) {
      await testAPI(test.endpoint, test.name);
      await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
    }
  };

  const toggleAutoTest = () => {
    setAutoTestEnabled(!autoTestEnabled);
    if (!autoTestEnabled) {
      toast({
        title: "Auto-test Started",
        description: "Running tests every 30 seconds",
      });
    } else {
      toast({
        title: "Auto-test Stopped",
        description: "Manual testing only",
      });
    }
  };

  // Auto-test effect
  React.useEffect(() => {
    if (!autoTestEnabled) return;
    
    const interval = setInterval(runAllTests, 30000);
    return () => clearInterval(interval);
  }, [autoTestEnabled]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'published':
        return <Badge className="bg-blue-100 text-blue-800">Published</Badge>;
      case 'draft':
        return <Badge className="bg-orange-100 text-orange-800">Draft</Badge>;
      case 'under_review':
        return <Badge className="bg-purple-100 text-purple-800">Under Review</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTierBadge = (tier: string, isLifetime: boolean) => {
    if (isLifetime) {
      return <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white"><Award className="h-3 w-3 mr-1" />Lifetime</Badge>;
    }
    
    switch (tier) {
      case 'enterprise':
        return <Badge className="bg-purple-100 text-purple-800">Enterprise</Badge>;
      case 'professional':
        return <Badge className="bg-blue-100 text-blue-800">Professional</Badge>;
      case 'basic':
        return <Badge className="bg-green-100 text-green-800">Basic</Badge>;
      default:
        return <Badge variant="outline">{tier}</Badge>;
    }
  };

  if (statsLoading || authorsLoading) {
    return (
      <div className="container mx-auto py-8 max-w-7xl">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Publisher Analytics</h1>
          <p className="text-muted-foreground">
            Advanced analytics and data visualization for publisher performance tracking
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Mail className="h-4 w-4 mr-2" />
                Invite Author
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Invite Author to Organization</DialogTitle>
                <DialogDescription>
                  Send an invitation to join your publishing organization
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="author@example.com"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Select value={inviteForm.role} onValueChange={(value: 'author' | 'editor') => setInviteForm({ ...inviteForm, role: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="author">Author</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="message">Welcome Message (Optional)</Label>
                  <Input
                    id="message"
                    placeholder="Welcome to our publishing team!"
                    value={inviteForm.message}
                    onChange={(e) => setInviteForm({ ...inviteForm, message: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleInviteAuthor} disabled={inviteAuthorMutation.isPending}>
                  {inviteAuthorMutation.isPending ? 'Sending...' : 'Send Invitation'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className={`grid w-full ${user?.isPlatformAdmin ? 'grid-cols-5' : 'grid-cols-4'}`}>
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="authors" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Authors
          </TabsTrigger>
          <TabsTrigger value="books" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Books
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <PieChart className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          {user?.isPlatformAdmin && (
            <TabsTrigger value="test" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Test
            </TabsTrigger>
          )}
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Authors</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{orgStats?.totalAuthors || 0}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">+{orgStats?.authorGrowth || 0}%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(orgStats?.monthlyRevenue || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  <span className="text-green-600">+{orgStats?.revenueGrowth || 0}%</span> from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Books</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{orgStats?.totalBooks || 0}</div>
                <p className="text-xs text-muted-foreground">
                  Active publications
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{orgStats?.averageRating?.toFixed(1) || '0.0'}</div>
                <p className="text-xs text-muted-foreground">
                  Across all books
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Authors</CardTitle>
                <CardDescription>Based on monthly revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredAuthors?.slice(0, 5).map((author) => (
                    <div key={author.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium">
                            {author.name ? author.name.split(' ').map(n => n[0]).join('') : author.email?.[0] || '?'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{author.name || author.email}</p>
                          <p className="text-sm text-muted-foreground">{author.booksPublished || 0} books</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(author.monthlyRevenue)}</p>
                        <p className="text-sm text-muted-foreground">{author.readerCount || 0} readers</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest organization updates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="text-sm">New author joined: Sarah Mitchell</p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm">Book published: "Digital Transformation"</p>
                      <p className="text-xs text-muted-foreground">5 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="text-sm">Revenue milestone: $10,000 reached</p>
                      <p className="text-xs text-muted-foreground">1 day ago</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <div>
                      <p className="text-sm">5-star review received</p>
                      <p className="text-xs text-muted-foreground">2 days ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Authors Tab */}
        <TabsContent value="authors" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-2">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Revenue</SelectItem>
                  <SelectItem value="books">Books</SelectItem>
                  <SelectItem value="readers">Readers</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Subscription</TableHead>
                  <TableHead>Books</TableHead>
                  <TableHead>Readers</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Last Active</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAuthors?.map((author) => (
                  <TableRow key={author.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-xs font-medium">
                            {author.name ? author.name.split(' ').map(n => n[0]).join('') : author.email?.[0] || '?'}
                          </span>
                        </div>
                        <div>
                          <div className="font-medium">{author.name || author.email}</div>
                          <div className="text-sm text-muted-foreground">{author.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(author.status)}</TableCell>
                    <TableCell>{getTierBadge(author.subscriptionTier, author.lifetimeMember)}</TableCell>
                    <TableCell>{author.booksPublished}</TableCell>
                    <TableCell>{(author.readerCount || 0).toLocaleString()}</TableCell>
                    <TableCell>{formatCurrency(author.totalRevenue)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm">{(author.averageRating || 0).toFixed(1)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(author.lastActiveAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Settings className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Books Tab */}
        <TabsContent value="books" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Book Performance</CardTitle>
              <CardDescription>Track all published books across your organization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-2 mb-4 items-start sm:items-center">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Filter by listing</span>
                </div>
                <Select
                  value={retailerFilter}
                  onValueChange={(v) => setRetailerFilter(v as typeof retailerFilter)}
                >
                  <SelectTrigger className="w-44" data-testid="select-retailer-filter">
                    <SelectValue placeholder="Retailer" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All retailers</SelectItem>
                    <SelectItem value="amazon_kdp">Amazon KDP</SelectItem>
                    <SelectItem value="draft2digital">Draft2Digital</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={listingStatusFilter}
                  onValueChange={(v) => setListingStatusFilter(v as typeof listingStatusFilter)}
                >
                  <SelectTrigger className="w-44" data-testid="select-listing-status-filter">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="submitted">Live</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="not_listed">
                      {retailerFilter === 'all' ? 'No submissions yet' : 'Not yet submitted'}
                    </SelectItem>
                  </SelectContent>
                </Select>
                {(retailerFilter !== 'all' || listingStatusFilter !== 'all') && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setRetailerFilter('all');
                      setListingStatusFilter('all');
                    }}
                    data-testid="button-clear-listing-filters"
                  >
                    Clear
                  </Button>
                )}
                <div
                  className="ml-auto text-sm text-muted-foreground"
                  data-testid="text-filtered-book-count"
                >
                  Showing {filteredBookMetrics?.length ?? 0} of {bookMetrics?.length ?? 0} books
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Readers</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Downloads</TableHead>
                    <TableHead>Published</TableHead>
                    <TableHead>Listings</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookMetrics?.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={10}
                        className="text-center text-sm text-muted-foreground py-8"
                        data-testid="text-no-books-match-filter"
                      >
                        No books match the selected retailer/status filter.
                      </TableCell>
                    </TableRow>
                  )}
                  {filteredBookMetrics?.map((book) => (
                    <TableRow key={book.id}>
                      <TableCell className="font-medium">{book.title}</TableCell>
                      <TableCell>{book.author}</TableCell>
                      <TableCell>{getStatusBadge(book.status)}</TableCell>
                      <TableCell>{(book.readers || 0).toLocaleString()}</TableCell>
                      <TableCell>{formatCurrency(book.revenue)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm">{(book.rating || 0).toFixed(1)}</span>
                        </div>
                      </TableCell>
                      <TableCell>{(book.downloads || 0).toLocaleString()}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(book.publishedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <BookListingBadges bookId={book.id} emptyText="—" />
                      </TableCell>
                      <TableCell className="text-right">
                        {(() => {
                          const action = resolveRowAction(book.id);
                          if (!action) {
                            return (
                              <span
                                className="text-xs text-muted-foreground"
                                data-testid={`text-no-action-${book.id}`}
                              >
                                —
                              </span>
                            );
                          }
                          const isPending =
                            republishMutation.isPending &&
                            republishingKey === `${action.partner}-${book.id}`;
                          return (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isPending}
                              title={action.title}
                              onClick={() =>
                                republishMutation.mutate({ partner: action.partner, bookId: book.id })
                              }
                              data-testid={`button-row-republish-${book.id}`}
                            >
                              <RefreshCw
                                className={`h-3 w-3 mr-1 ${isPending ? 'animate-spin' : ''}`}
                              />
                              {action.label}
                            </Button>
                          );
                        })()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <ExternalListingsPanel
            title="External listings"
            description="Track every push to Amazon KDP and Draft2Digital. Open a listing to view it on the partner site, or re-publish to retry a failed attempt."
            bookTitleById={new Map((bookMetrics || []).map((b) => [b.id, b.title]))}
          />
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
                <CardDescription>Monthly revenue and book sales performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value, name) => [
                        name === 'revenue' ? `$${value}` : value,
                        name === 'revenue' ? 'Revenue' : name === 'books' ? 'Books Published' : 'Active Authors'
                      ]} />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="revenue" 
                        stackId="1"
                        stroke="#8884d8" 
                        fill="#8884d8" 
                        name="Revenue"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Book Performance by Genre</CardTitle>
                <CardDescription>Distribution of published books across genres</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie
                        data={bookPerformanceData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {bookPerformanceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Author Activity</CardTitle>
                <CardDescription>Weekly publishing activity and engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={authorActivityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="posts" fill="#8884d8" name="Posts" />
                      <Bar dataKey="engagement" fill="#82ca9d" name="Engagement" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Growth</CardTitle>
                <CardDescription>Books and authors added each month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenueChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="books" 
                        stroke="#8884d8" 
                        strokeWidth={2}
                        name="Books Published"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="authors" 
                        stroke="#82ca9d" 
                        strokeWidth={2}
                        name="New Authors"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>Detailed organization analytics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <Label>Total Downloads</Label>
                  <div className="text-2xl font-bold">{orgStats?.totalDownloads?.toLocaleString() || '0'}</div>
                  <Progress value={75} className="mt-2" />
                </div>
                <div>
                  <Label>Active Readers</Label>
                  <div className="text-2xl font-bold">{orgStats?.totalReaders?.toLocaleString() || '0'}</div>
                  <Progress value={60} className="mt-2" />
                </div>
                <div>
                  <Label>Yearly Revenue</Label>
                  <div className="text-2xl font-bold">{formatCurrency(orgStats?.yearlyRevenue || 0)}</div>
                  <Progress value={90} className="mt-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Test Tab - Mobile-friendly API testing (Platform Admin Only) */}
        {user?.isPlatformAdmin && (
          <TabsContent value="test" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Publisher API Testing
              </CardTitle>
              <CardDescription>
                Test all Publisher API endpoints with live data from Test Publishing House
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* API Test Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button
                  onClick={() => testAPI('/api/organization/stats', 'Organization Stats')}
                  className="flex items-center justify-between h-auto p-4"
                  variant="outline"
                >
                  <div className="text-left">
                    <div className="font-medium">Organization Stats</div>
                    <div className="text-sm text-muted-foreground">Test basic org metrics</div>
                  </div>
                  <BarChart3 className="h-4 w-4" />
                </Button>

                <Button
                  onClick={() => testAPI('/api/organization/authors', 'Authors List')}
                  className="flex items-center justify-between h-auto p-4"
                  variant="outline"
                >
                  <div className="text-left">
                    <div className="font-medium">Authors List</div>
                    <div className="text-sm text-muted-foreground">Test author management</div>
                  </div>
                  <Users className="h-4 w-4" />
                </Button>

                <Button
                  onClick={() => testAPI('/api/organization/book-metrics', 'Book Metrics')}
                  className="flex items-center justify-between h-auto p-4"
                  variant="outline"
                >
                  <div className="text-left">
                    <div className="font-medium">Book Metrics</div>
                    <div className="text-sm text-muted-foreground">Test book analytics</div>
                  </div>
                  <BookOpen className="h-4 w-4" />
                </Button>

                <Button
                  onClick={() => testAPI('/api/organization/revenue-data', 'Revenue Data')}
                  className="flex items-center justify-between h-auto p-4"
                  variant="outline"
                >
                  <div className="text-left">
                    <div className="font-medium">Revenue Data</div>
                    <div className="text-sm text-muted-foreground">Test financial tracking</div>
                  </div>
                  <DollarSign className="h-4 w-4" />
                </Button>
              </div>

              {/* Auto-test toggle */}
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <div className="font-medium">Auto-test Mode</div>
                  <div className="text-sm text-muted-foreground">Run all tests every 30 seconds</div>
                </div>
                <Button
                  onClick={() => toggleAutoTest()}
                  variant={autoTestEnabled ? "default" : "outline"}
                  size="sm"
                >
                  {autoTestEnabled ? "Stop" : "Start"}
                </Button>
              </div>

              {/* Test Results */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Test Results</h4>
                  <Button
                    onClick={() => runAllTests()}
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Activity className="h-3 w-3" />
                    Run All Tests
                  </Button>
                </div>
                
                <div id="test-results" className="space-y-2 max-h-96 overflow-y-auto">
                  <div className="text-sm text-muted-foreground p-3 border rounded-lg">
                    Click any test button above to see API responses here...
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        )}
      </Tabs>
    </div>
  );
}