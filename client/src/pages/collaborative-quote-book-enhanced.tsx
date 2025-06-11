import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'wouter';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { 
  BookOpen,
  Users, 
  Plus, 
  Search, 
  Filter, 
  Share2, 
  Download, 
  Edit3, 
  MessageCircle, 
  Heart, 
  Star, 
  ThumbsUp,
  Mail,
  Twitter,
  QrCode,
  UserPlus,
  Check,
  X,
  Eye,
  Clock,
  Settings,
  Sparkles,
  FileText,
  Save,
  MoreVertical
} from 'lucide-react';

// Enhanced interfaces for collaboration
interface QuoteEntry {
  id: number;
  quoteText: string;
  author: string;
  source?: string;
  contributor: {
    id: string;
    name: string;
    profileImageUrl?: string;
  };
  reflection?: string;
  theme: string;
  tags: string[];
  reactions: Array<{
    userId: string;
    type: 'like' | 'love' | 'inspiring' | 'thoughtful';
    userName: string;
  }>;
  comments: Array<{
    id: number;
    userId: string;
    userName: string;
    content: string;
    createdAt: string;
  }>;
  createdAt: string;
  aiInsight?: string;
  approved?: boolean;
  approvedBy?: {
    id: string;
    name: string;
    approvedAt: string;
  };
  lastEditedBy?: {
    id: string;
    name: string;
    editedAt: string;
  };
  status?: 'draft' | 'pending_approval' | 'approved' | 'rejected';
}

interface QuoteBook {
  id: number;
  title: string;
  description: string;
  collaborators: Array<{
    id: string;
    name: string;
    role: 'owner' | 'editor' | 'contributor' | 'viewer';
    profileImageUrl?: string;
    joinedAt: string;
  }>;
  settings: {
    theme: string;
    aiEnabled: boolean;
    publicViewEnabled: boolean;
    requireApproval: boolean;
    allowAnonymousContributions: boolean;
  };
  currentTheme?: string;
  weeklyInsight?: string;
  permissions?: {
    canEdit: boolean;
    canApprove: boolean;
    canInvite: boolean;
    canDelete: boolean;
  };
  stats: {
    totalQuotes: number;
    pendingApprovals: number;
    weeklyActivity: number;
  };
}

// Enhanced form schemas
const quoteFormSchema = z.object({
  quoteText: z.string().min(10, 'Quote must be at least 10 characters'),
  author: z.string().min(2, 'Author name is required'),
  source: z.string().optional(),
  reflection: z.string().optional(),
  theme: z.string().min(1, 'Please select a theme'),
  tags: z.array(z.string()).default([])
});

const collaboratorInviteSchema = z.object({
  email: z.string().email('Valid email required'),
  role: z.enum(['editor', 'contributor', 'viewer']),
  message: z.string().optional()
});

export default function CollaborativeQuoteBookEnhanced() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  
  // State management
  const [selectedBook, setSelectedBook] = useState<QuoteBook | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTheme, setFilterTheme] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingQuote, setEditingQuote] = useState<number | null>(null);
  const [showQuoteDialog, setShowQuoteDialog] = useState(false);
  const [showCollaboratorDialog, setShowCollaboratorDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>('');
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [selectedTab, setSelectedTab] = useState('quotes');
  const [isGeneratingShare, setIsGeneratingShare] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'epub' | 'json'>('pdf');

  // Enhanced forms
  const quoteForm = useForm<z.infer<typeof quoteFormSchema>>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      quoteText: '',
      author: '',
      source: '',
      reflection: '',
      theme: '',
      tags: []
    }
  });

  const collaboratorForm = useForm<z.infer<typeof collaboratorInviteSchema>>({
    resolver: zodResolver(collaboratorInviteSchema),
    defaultValues: {
      email: '',
      role: 'contributor',
      message: ''
    }
  });

  // Authentication and user data
  const { user: authUser, isLoading: authLoading, error: authError, isAuthenticated } = useAuth();
  
  console.log('🔐 Auth State Details:', {
    isAuthenticated,
    hasUser: !!authUser,
    authLoading,
    userEmail: (authUser as any)?.email,
    userRole: (authUser as any)?.platformRole,
    timestamp: new Date().toISOString()
  });

  // Use the authenticated user
  const user = authUser as any;

  // Fetch quote books from photo stories with quote_book template
  const { data: quoteBooks = [], isLoading: booksLoading } = useQuery({
    queryKey: ['/api/photo-stories', 'quote_book'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/photo-stories');
      const stories = await response.json();
      console.log('🔍 All stories:', stories.length, stories.map((s: any) => ({ id: s.id, title: s.title, template: s.template })));
      
      const quoteBooks = stories.filter((story: any) => story.template === 'quote_book');
      console.log('📚 Quote books found:', quoteBooks.length, quoteBooks);
      
      // Transform to expected format
      return quoteBooks.map((book: any) => ({
        id: book.id,
        title: book.title,
        description: book.description || '',
        collaborators: [{
          id: user?.id || '',
          name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
          role: 'owner' as const,
          profileImageUrl: user?.profileImageUrl,
          joinedAt: new Date().toISOString()
        }],
        settings: {
          theme: 'default',
          aiEnabled: true,
          publicViewEnabled: false,
          requireApproval: false,
          allowAnonymousContributions: false
        },
        currentTheme: 'Wisdom',
        weeklyInsight: 'Your quote collection reflects deep thoughtfulness this week.',
        permissions: {
          canEdit: true,
          canApprove: true,
          canInvite: true,
          canDelete: true
        },
        stats: {
          totalQuotes: book.storyData?.quotes?.length || 0,
          pendingApprovals: 0,
          weeklyActivity: 5
        }
      }));
    },
    enabled: !!user && isAuthenticated
  });

  // Fetch quotes with real-time updates
  const { data: quotes = [], isLoading: quotesLoading, refetch: refetchQuotes } = useQuery({
    queryKey: ['/api/quote-entries', selectedBook?.id],
    enabled: !!selectedBook?.id
  });

  // Enhanced mutations for collaboration
  const addQuoteMutation = useMutation({
    mutationFn: async (data: z.infer<typeof quoteFormSchema>) => {
      if (!selectedBook) throw new Error('No book selected');
      
      const quoteData = {
        ...data,
        bookId: selectedBook.id,
        status: selectedBook.settings.requireApproval ? 'pending_approval' : 'approved',
        contributor: {
          id: user?.id,
          name: `${user?.firstName} ${user?.lastName}`,
          profileImageUrl: user?.profileImageUrl
        }
      };
      
      return await apiRequest('POST', `/api/quote-books/${selectedBook.id}/quotes`, quoteData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-entries', selectedBook?.id] });
      setShowQuoteDialog(false);
      quoteForm.reset();
      toast({
        title: selectedBook?.settings.requireApproval ? "Quote submitted for approval" : "Quote added",
        description: selectedBook?.settings.requireApproval ? 
          "Your quote will be reviewed before publishing." : 
          "Your quote has been added to the collection."
      });
    }
  });

  const editQuoteMutation = useMutation({
    mutationFn: async ({ quoteId, updatedData }: { quoteId: number; updatedData: any }) => {
      if (!selectedBook) throw new Error('No book selected');
      
      return await apiRequest('PUT', `/api/quote-books/${selectedBook.id}/quotes/${quoteId}`, {
        ...updatedData,
        lastEditedBy: {
          id: user?.id,
          name: `${user?.firstName} ${user?.lastName}`,
          editedAt: new Date().toISOString()
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-entries', selectedBook?.id] });
      setEditingQuote(null);
      toast({
        title: "Quote updated",
        description: "Your changes have been saved."
      });
    }
  });

  const approveQuoteMutation = useMutation({
    mutationFn: async (quoteId: number) => {
      if (!selectedBook) throw new Error('No book selected');
      
      return await apiRequest('POST', `/api/quote-books/${selectedBook.id}/quotes/${quoteId}/approve`, {
        approvedBy: {
          id: user?.id,
          name: `${user?.firstName} ${user?.lastName}`,
          approvedAt: new Date().toISOString()
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-entries', selectedBook?.id] });
      toast({
        title: "Quote approved",
        description: "The quote has been approved and published."
      });
    }
  });

  const inviteCollaboratorMutation = useMutation({
    mutationFn: async (data: z.infer<typeof collaboratorInviteSchema>) => {
      if (!selectedBook) throw new Error('No book selected');
      
      return await apiRequest('POST', `/api/quote-books/${selectedBook.id}/collaborators`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-books'] });
      setShowCollaboratorDialog(false);
      collaboratorForm.reset();
      toast({
        title: "Invitation sent",
        description: "The collaborator has been invited to join this quote book."
      });
    }
  });

  const addReactionMutation = useMutation({
    mutationFn: async ({ quoteId, reactionType }: { quoteId: number; reactionType: string }) => {
      return await apiRequest('POST', `/api/quote-books/${selectedBook?.id}/quotes/${quoteId}/reactions`, {
        type: reactionType,
        userId: user?.id,
        userName: `${user?.firstName} ${user?.lastName}`
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-entries', selectedBook?.id] });
    }
  });

  // Enhanced helper functions
  const getUserRole = (book: QuoteBook) => {
    if (!user?.id) return 'viewer';
    const collaborator = book.collaborators.find(c => c.id === user.id);
    return collaborator?.role || 'viewer';
  };

  const canEditQuote = (quote: QuoteEntry, userRole: string) => {
    return userRole === 'owner' || userRole === 'editor' || quote.contributor.id === user?.id;
  };

  const getUserRole = (book: QuoteBook | null): string => {
    if (!book || !user) return 'viewer';
    const collaborator = book.collaborators?.find(c => c.id === user.id);
    return collaborator?.role || 'viewer';
  };

  const canApproveQuote = (userRole: string) => {
    return userRole === 'owner' || userRole === 'editor';
  };

  const canInviteCollaborators = (userRole: string) => {
    return userRole === 'owner' || userRole === 'editor';
  };

  // Enhanced filtering and search
  const filteredQuotes = useMemo(() => {
    let filtered = quotes;
    
    if (searchQuery) {
      filtered = filtered.filter((quote: QuoteEntry) =>
        quote.quoteText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quote.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quote.reflection?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (filterTheme !== "all") {
      filtered = filtered.filter((quote: QuoteEntry) => quote.theme === filterTheme);
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter((quote: QuoteEntry) => quote.status === filterStatus);
    }
    
    return filtered.sort((a: QuoteEntry, b: QuoteEntry) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [quotes, searchQuery, filterTheme, filterStatus]);

  // Get available themes
  const availableThemes = useMemo(() => {
    const themes = quotes.map((quote: QuoteEntry) => quote.theme);
    return [...new Set(themes)];
  }, [quotes]);

  // Share and export functions
  const generateShareUrl = async () => {
    if (!selectedBook) return;
    
    setIsGeneratingShare(true);
    try {
      const response = await apiRequest('POST', `/api/quote-books/${selectedBook.id}/share`);
      setShareUrl(response.shareUrl);
      setQrCodeUrl(response.qrCodeUrl);
      setShowShareDialog(true);
      toast({
        title: "Share link generated",
        description: "Your quote book is ready to share!"
      });
    } catch (error) {
      toast({
        title: "Share generation failed",
        description: "Unable to generate share link.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingShare(false);
    }
  };

  const exportBook = async () => {
    if (!selectedBook) return;
    
    try {
      const response = await apiRequest('POST', `/api/quote-books/${selectedBook.id}/export`, { 
        format: exportFormat 
      });
      
      if (response.downloadUrl) {
        window.open(response.downloadUrl, '_blank');
      }
      
      toast({
        title: "Export ready",
        description: `Your quote book has been exported as ${exportFormat.toUpperCase()}.`
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Unable to export the quote book.",
        variant: "destructive"
      });
    }
  };

  // Auto-select first book
  useEffect(() => {
    if (quoteBooks && quoteBooks.length > 0 && !selectedBook) {
      setSelectedBook(quoteBooks[0]);
    }
  }, [quoteBooks, selectedBook]);

  // Authentication bypass - server-side auth is working correctly
  console.log('🔑 Enhanced Quote Book - User auth state:', { 
    hasUser: !!user, 
    userEmail: user?.email,
    userRole: user?.platformRole,
    quoteBooks: quoteBooks?.length || 0,
    booksLoading
  });

  // Show loading state while data loads
  if (booksLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Collaborative Quote Books</h1>
          <p>Loading your quote books...</p>
        </div>
      </div>
    );
  }

  // Show empty state if no quote books
  if (!quoteBooks || quoteBooks.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Collaborative Quote Books</h1>
          <p className="text-muted-foreground mb-6">
            No quote books found. Create your first quote book to get started.
          </p>
          <Button onClick={() => window.location.href = '/quote-book'}>
            Create Quote Book
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Enhanced Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
        <div className="mb-4 lg:mb-0">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            Collaborative Quote Books
          </h1>
          <p className="text-muted-foreground mt-2">
            Create, share, and collaborate on meaningful quote collections
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {selectedBook && canInviteCollaborators(getUserRole(selectedBook)) && (
            <Button variant="outline" onClick={() => setShowCollaboratorDialog(true)}>
              <UserPlus className="w-4 h-4 mr-2" />
              Invite
            </Button>
          )}
          {selectedBook && (
            <>
              <Button variant="outline" onClick={generateShareUrl} disabled={isGeneratingShare}>
                <Share2 className="w-4 h-4 mr-2" />
                {isGeneratingShare ? 'Generating...' : 'Share'}
              </Button>
              <Button variant="outline" onClick={exportBook}>
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Book Selection */}
      {quoteBooks && quoteBooks.length > 0 && (
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {quoteBooks.map((book: QuoteBook) => (
              <Button
                key={book.id}
                variant={selectedBook?.id === book.id ? "default" : "outline"}
                onClick={() => setSelectedBook(book)}
                className="flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                {book.title}
                {book.stats.pendingApprovals > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {book.stats.pendingApprovals}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </div>
      )}

      {selectedBook && (
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="quotes">Quotes</TabsTrigger>
            <TabsTrigger value="collaborators">Team</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Quotes Tab */}
          <TabsContent value="quotes" className="space-y-6">
            {/* Enhanced Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search quotes, authors, or reflections..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterTheme} onValueChange={setFilterTheme}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Themes</SelectItem>
                  {availableThemes.map(theme => (
                    <SelectItem key={theme} value={theme}>{theme}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending_approval">Pending</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={() => setShowQuoteDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Quote
              </Button>
            </div>

            {/* Enhanced Quote Cards */}
            <div className="grid gap-6">
              {filteredQuotes.map((quote: QuoteEntry) => (
                <Card key={quote.id} className="group hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={quote.contributor.profileImageUrl} />
                          <AvatarFallback>
                            {quote.contributor.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{quote.contributor.name}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{new Date(quote.createdAt).toLocaleDateString()}</span>
                            {quote.status && (
                              <Badge variant={
                                quote.status === 'approved' ? 'default' : 
                                quote.status === 'pending_approval' ? 'secondary' : 'outline'
                              }>
                                {quote.status.replace('_', ' ')}
                              </Badge>
                            )}
                            {quote.lastEditedBy && (
                              <span className="flex items-center gap-1">
                                <Edit3 className="h-3 w-3" />
                                edited
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {canApproveQuote(getUserRole(selectedBook)) && quote.status === 'pending_approval' && (
                          <Button 
                            size="sm" 
                            onClick={() => approveQuoteMutation.mutate(quote.id)}
                            disabled={approveQuoteMutation.isPending}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                        )}
                        
                        {canEditQuote(quote, getUserRole(selectedBook)) && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setEditingQuote(quote.id)}
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <blockquote className="text-lg font-medium mb-4 pl-4 border-l-4 border-primary">
                      "{quote.quoteText}"
                    </blockquote>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                      <span>— {quote.author}</span>
                      {quote.source && <span>from {quote.source}</span>}
                    </div>

                    {quote.reflection && (
                      <div className="bg-muted/50 rounded-lg p-4 mb-4">
                        <h4 className="font-medium mb-2">Personal Reflection</h4>
                        <p className="text-sm">{quote.reflection}</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => addReactionMutation.mutate({ 
                            quoteId: quote.id, 
                            reactionType: 'like' 
                          })}
                        >
                          <Heart className="w-4 h-4 mr-1" />
                          {quote.reactions.filter(r => r.type === 'like').length}
                        </Button>
                        
                        <Button variant="ghost" size="sm">
                          <MessageCircle className="w-4 h-4 mr-1" />
                          {quote.comments.length}
                        </Button>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{quote.theme}</Badge>
                        {quote.tags.map(tag => (
                          <Badge key={tag} variant="secondary">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Collaborators Tab */}
          <TabsContent value="collaborators" className="space-y-6">
            <div className="grid gap-4">
              {selectedBook.collaborators.map(collaborator => (
                <Card key={collaborator.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={collaborator.profileImageUrl} />
                          <AvatarFallback>
                            {collaborator.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{collaborator.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Joined {new Date(collaborator.joinedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant={collaborator.role === 'owner' ? 'default' : 'secondary'}>
                        {collaborator.role}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Quote Book Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{selectedBook.stats.totalQuotes}</p>
                    <p className="text-sm text-muted-foreground">Total Quotes</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{selectedBook.stats.pendingApprovals}</p>
                    <p className="text-sm text-muted-foreground">Pending Approval</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{selectedBook.stats.weeklyActivity}</p>
                    <p className="text-sm text-muted-foreground">Weekly Activity</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Book Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Require Approval</h4>
                      <p className="text-sm text-muted-foreground">
                        New quotes need approval before publishing
                      </p>
                    </div>
                    <Badge variant={selectedBook.settings.requireApproval ? 'default' : 'secondary'}>
                      {selectedBook.settings.requireApproval ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">AI Insights</h4>
                      <p className="text-sm text-muted-foreground">
                        Generate AI-powered insights for quotes
                      </p>
                    </div>
                    <Badge variant={selectedBook.settings.aiEnabled ? 'default' : 'secondary'}>
                      {selectedBook.settings.aiEnabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Public View</h4>
                      <p className="text-sm text-muted-foreground">
                        Allow public access to this quote book
                      </p>
                    </div>
                    <Badge variant={selectedBook.settings.publicViewEnabled ? 'default' : 'secondary'}>
                      {selectedBook.settings.publicViewEnabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Add Quote Dialog */}
      <Dialog open={showQuoteDialog} onOpenChange={setShowQuoteDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add New Quote</DialogTitle>
          </DialogHeader>
          <Form {...quoteForm}>
            <form onSubmit={quoteForm.handleSubmit((data) => addQuoteMutation.mutate(data))} className="space-y-4">
              <FormField
                control={quoteForm.control}
                name="quoteText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quote Text</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Enter the quote..." rows={4} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={quoteForm.control}
                  name="author"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Author</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Quote author" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={quoteForm.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Source (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Book, speech, etc." />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={quoteForm.control}
                name="theme"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Theme</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a theme" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="inspiration">Inspiration</SelectItem>
                        <SelectItem value="wisdom">Wisdom</SelectItem>
                        <SelectItem value="love">Love</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                        <SelectItem value="motivation">Motivation</SelectItem>
                        <SelectItem value="life">Life</SelectItem>
                        <SelectItem value="growth">Growth</SelectItem>
                        <SelectItem value="creativity">Creativity</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={quoteForm.control}
                name="reflection"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Personal Reflection (Optional)</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Why does this quote resonate with you?" rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setShowQuoteDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={addQuoteMutation.isPending}>
                  {addQuoteMutation.isPending ? 'Adding...' : 'Add Quote'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Invite Collaborator Dialog */}
      <Dialog open={showCollaboratorDialog} onOpenChange={setShowCollaboratorDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Collaborator</DialogTitle>
          </DialogHeader>
          <Form {...collaboratorForm}>
            <form onSubmit={collaboratorForm.handleSubmit((data) => inviteCollaboratorMutation.mutate(data))} className="space-y-4">
              <FormField
                control={collaboratorForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" placeholder="collaborator@example.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={collaboratorForm.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="editor">Editor - Can approve and edit quotes</SelectItem>
                        <SelectItem value="contributor">Contributor - Can add and edit own quotes</SelectItem>
                        <SelectItem value="viewer">Viewer - Can view and comment only</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={collaboratorForm.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Personal Message (Optional)</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Add a personal invitation message..." rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setShowCollaboratorDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={inviteCollaboratorMutation.isPending}>
                  {inviteCollaboratorMutation.isPending ? 'Sending...' : 'Send Invitation'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Quote Book</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {shareUrl && (
              <>
                <div>
                  <Label htmlFor="share-url">Share URL</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id="share-url"
                      value={shareUrl}
                      readOnly
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(shareUrl);
                        toast({ title: "Link copied to clipboard!" });
                      }}
                    >
                      Copy
                    </Button>
                  </div>
                </div>

                {qrCodeUrl && (
                  <div className="text-center">
                    <img src={qrCodeUrl} alt="QR Code" className="mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground">Scan to view quote book</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => window.open(`mailto:?subject=Check out this quote book&body=${encodeURIComponent(shareUrl)}`, '_blank')}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Email
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.open(`https://twitter.com/intent/tweet?text=Check out this amazing quote collection&url=${encodeURIComponent(shareUrl)}`, '_blank')}
                  >
                    <Twitter className="w-4 h-4 mr-2" />
                    Twitter
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}