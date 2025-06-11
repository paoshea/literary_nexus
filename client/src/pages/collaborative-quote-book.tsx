import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  MessageSquare, 
  Plus, 
  Heart, 
  Share2, 
  Edit3, 
  Users, 
  Bot, 
  Search,
  Filter,
  Calendar,
  Tag,
  Quote,
  Star,
  ThumbsUp,
  MessageCircle,
  RefreshCw,
  Sparkles,
  BookOpen,
  Eye,
  Settings,
  Trash2,
  Download,
  QrCode,
  Link,
  Mail,
  Facebook,
  Twitter,
  Copy,
  FileText,
  Globe
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";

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
    role: 'owner' | 'editor' | 'contributor';
    profileImageUrl?: string;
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
}

export default function CollaborativeQuoteBook() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Debug auth state with detailed logging
  console.log('🔐 Auth State Details:', { 
    isAuthenticated, 
    hasUser: !!user, 
    authLoading, 
    userObject: user,
    timestamp: new Date().toISOString()
  });
  
  const [selectedBook, setSelectedBook] = useState<QuoteBook | null>(null);
  const [newQuoteDialog, setNewQuoteDialog] = useState(false);
  const [newBookDialog, setNewBookDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTheme, setFilterTheme] = useState("all");
  const [viewMode, setViewMode] = useState<"cards" | "list">("cards");
  const [cleanupLoading, setCleanupLoading] = useState(false);
  
  // Sharing state
  const [shareDialog, setShareDialog] = useState(false);
  const [exportDialog, setExportDialog] = useState(false);
  const [exportFormat, setExportFormat] = useState("pdf");
  const [shareUrl, setShareUrl] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [isGeneratingShare, setIsGeneratingShare] = useState(false);
  
  // New book form state
  const [newBookForm, setNewBookForm] = useState({
    title: "",
    description: ""
  });

  // Enhanced collaboration state
  const [editingQuote, setEditingQuote] = useState<number | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState<number[]>([]);
  const [collaboratorDialog, setCollaboratorDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<'editor' | 'contributor'>('contributor');
  const [realTimeChanges, setRealTimeChanges] = useState<{[key: number]: any}>({});
  const [editingForm, setEditingForm] = useState({
    quoteText: "",
    author: "",
    source: "",
    reflection: "",
    theme: ""
  });
  
  // New quote form state
  const [newQuote, setNewQuote] = useState({
    quoteText: "",
    author: "",
    source: "",
    reflection: "",
    theme: "",
    customTheme: "",
    tags: [] as string[]
  });

  // Fetch user's quote books
  const { data: quoteBooks = [], isLoading: loadingBooks, refetch: refetchBooks } = useQuery({
    queryKey: ['/api/photo-stories', 'quote_book'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/photo-stories');
      // Parse JSON response
      const stories = await response.json();
      console.log('🔍 All stories:', stories.length, stories.map((s: any) => ({ id: s.id, title: s.title, template: s.template })));
      
      // Debug: check all available templates
      const templates = [...new Set(stories.map((s: any) => s.template))];
      console.log('📋 Available templates:', templates);
      
      const quoteBooks = stories.filter((story: any) => {
        console.log(`Story ${story.id} "${story.title}" has template "${story.template}" (type: ${typeof story.template})`);
        const isQuoteBook = story.template === 'quote_book';
        const quotesCount = story.storyData?.quotes?.length || 0;
        console.log(`Quote book "${story.title}" has ${quotesCount} quotes`);
        console.log(`Comparison result: "${story.template}" === "quote_book" = ${isQuoteBook}`);
        return isQuoteBook; // Show all quote books, even empty ones
      });
      console.log('📚 Quote books found:', quoteBooks.length, quoteBooks);
      return quoteBooks;
    },
    enabled: isAuthenticated && !authLoading,
    staleTime: 0, // Always fresh
    refetchOnMount: true
  });

  // Fetch quotes for selected book
  const { data: quotes = [], isLoading: loadingQuotes } = useQuery({
    queryKey: ['/api/quote-entries', selectedBook?.id],
    queryFn: async () => {
      if (!selectedBook?.id) return [];
      console.log('Fetching quotes for book ID:', selectedBook.id);
      const response = await apiRequest('GET', `/api/photo-stories/${selectedBook.id}`);
      const bookData = await response.json();
      console.log('Book data received:', bookData);
      console.log('Story data:', bookData?.storyData);
      console.log('Quotes in story data:', bookData?.storyData?.quotes);
      return bookData?.storyData?.quotes || [];
    },
    enabled: !!selectedBook?.id
  });

  // AI suggestion mutation
  const aiSuggestionMutation = useMutation({
    mutationFn: async (theme: string) => {
      return await apiRequest('POST', '/api/ai/quote-suggestions', { theme });
    },
    onSuccess: (data: any) => {
      if (data?.suggestions?.length > 0) {
        setNewQuote(prev => ({
          ...prev,
          quoteText: data.suggestions[0].text,
          author: data.suggestions[0].author
        }));
      }
    }
  });

  // Create quote mutation
  const createQuoteMutation = useMutation({
    mutationFn: async (quoteData: any) => {
      if (!selectedBook) throw new Error('No book selected');
      
      const existingData = quotes;
      const newQuoteEntry = {
        id: Date.now(),
        quoteText: quoteData.quoteText,
        author: quoteData.author,
        source: quoteData.source,
        contributor: {
          id: user?.id,
          name: user?.firstName + ' ' + user?.lastName,
          profileImageUrl: user?.profileImageUrl
        },
        reflection: quoteData.reflection,
        theme: quoteData.theme || quoteData.customTheme,
        tags: quoteData.tags,
        reactions: [],
        comments: [],
        createdAt: new Date().toISOString()
      };

      const updatedQuotes = [...existingData, newQuoteEntry];
      
      return await apiRequest('PUT', `/api/photo-stories/${selectedBook.id}`, {
        storyData: { quotes: updatedQuotes }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-entries', selectedBook?.id] });
      setNewQuoteDialog(false);
      setNewQuote({
        quoteText: "",
        author: "",
        source: "",
        reflection: "",
        theme: "",
        customTheme: "",
        tags: []
      });
      toast({
        title: "Quote added successfully",
        description: "Your quote has been added to the collection."
      });
    }
  });

  // Create new quote book mutation
  const createBookMutation = useMutation({
    mutationFn: async (bookData: { title: string; description: string }) => {
      return await apiRequest('POST', '/api/photo-stories', {
        title: bookData.title,
        description: bookData.description,
        template: 'quote_book',
        storyData: { 
          quotes: [],
          settings: {
            theme: 'inspiration',
            aiEnabled: true,
            publicViewEnabled: false
          }
        }
      });
    },
    onSuccess: (newBook: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories', 'quote_book'] });
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      setSelectedBook(newBook);
      setNewBookForm({ title: "", description: "" }); // Reset form
      setNewBookDialog(false); // Close dialog
      toast({
        title: "Quote book created",
        description: "Your collaborative quote book is ready!"
      });
    }
  });

  // Cleanup empty quote books mutation
  const cleanupMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', '/api/quote-books/cleanup-empty');
    },
    onSuccess: (result: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories', 'quote_book'] });
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      toast({
        title: "Cleanup completed",
        description: `Removed ${result.deletedCount} empty quote books.`
      });
    }
  });

  // Enhanced collaboration mutations
  const editQuoteMutation = useMutation({
    mutationFn: async ({ quoteId, updatedData }: { quoteId: number; updatedData: any }) => {
      if (!selectedBook) throw new Error('No book selected');
      
      const existingQuotes = quotes;
      const updatedQuotes = existingQuotes.map((quote: QuoteEntry) => 
        quote.id === quoteId 
          ? { 
              ...quote, 
              ...updatedData,
              lastEditedBy: {
                id: user?.id || '',
                name: `${user?.firstName} ${user?.lastName}`,
                editedAt: new Date().toISOString()
              },
              status: selectedBook.settings?.requireApproval ? 'pending_approval' : 'approved'
            }
          : quote
      );
      
      return await apiRequest('PUT', `/api/photo-stories/${selectedBook.id}`, {
        storyData: { quotes: updatedQuotes }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-entries', selectedBook?.id] });
      setEditingQuote(null);
      setEditingForm({ quoteText: "", author: "", source: "", reflection: "", theme: "" });
      toast({
        title: "Quote updated",
        description: selectedBook?.settings?.requireApproval ? "Quote saved and sent for approval" : "Quote updated successfully"
      });
    }
  });



  const approveQuoteMutation = useMutation({
    mutationFn: async (quoteId: number) => {
      if (!selectedBook) throw new Error('No book selected');
      
      const existingQuotes = quotes;
      const updatedQuotes = existingQuotes.map((quote: QuoteEntry) => 
        quote.id === quoteId 
          ? { 
              ...quote, 
              approved: true,
              approvedBy: {
                id: user?.id,
                name: `${user?.firstName} ${user?.lastName}`,
                approvedAt: new Date().toISOString()
              }
            }
          : quote
      );
      
      return await apiRequest('PUT', `/api/photo-stories/${selectedBook.id}`, {
        storyData: { quotes: updatedQuotes }
      });
    },
    onSuccess: (_, quoteId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-entries', selectedBook?.id] });
      setPendingApprovals(prev => prev.filter(id => id !== quoteId));
      toast({
        title: "Quote approved",
        description: "The quote has been approved and published."
      });
    }
  });

  const inviteCollaboratorMutation = useMutation({
    mutationFn: async ({ email, role }: { email: string; role: 'editor' | 'contributor' }) => {
      if (!selectedBook) throw new Error('No book selected');
      
      return await apiRequest('POST', `/api/photo-stories/${selectedBook.id}/collaborators`, {
        email,
        role
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/quote-entries', selectedBook?.id] });
      setCollaboratorDialog(false);
      setInviteEmail("");
      setInviteRole('contributor');
      toast({
        title: "Invitation sent",
        description: "The collaborator has been invited to join this quote book."
      });
    }
  });

  // Helper functions for collaboration
  const getUserRole = (collaborators: any[], userId: string) => {
    const collaborator = collaborators?.find(c => c.id === userId);
    return collaborator?.role || 'viewer';
  };

  const canEditQuote = (quote: QuoteEntry, userRole: string) => {
    return userRole === 'owner' || userRole === 'editor' || quote.contributor.id === user?.id;
  };

  const canApproveQuote = (userRole: string) => {
    return userRole === 'owner' || userRole === 'editor';
  };

  const startEditingQuote = (quote: QuoteEntry) => {
    setEditingQuote(quote.id);
    setEditingForm({
      quoteText: quote.quoteText,
      author: quote.author,
      source: quote.source || "",
      reflection: quote.reflection || "",
      theme: quote.theme
    });
  };

  const saveQuoteEdit = () => {
    if (editingQuote) {
      editQuoteMutation.mutate({
        quoteId: editingQuote,
        updatedData: editingForm
      });
    }
  };

  const cancelEdit = () => {
    setEditingQuote(null);
    setEditingForm({ quoteText: "", author: "", source: "", reflection: "", theme: "" });
  };

  // Share functions
  const generateShareUrl = async () => {
    setIsGeneratingShare(true);
    try {
      const response = await apiRequest('POST', `/api/photo-stories/${selectedBook?.id}/share`);
      const shareData = await response.json();
      setShareUrl(shareData.shareUrl);
      setQrCodeUrl(shareData.qrCodeUrl);
      setShareDialog(true);
      toast({
        title: "Share link generated",
        description: "Your quote book is ready to share!"
      });
    } catch (error) {
      console.error('Share generation error:', error);
      toast({
        title: "Share generation failed",
        description: "Unable to generate share link.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingShare(false);
    }
  };

  // Share quote book mutation
  const shareBookMutation = useMutation({
    mutationFn: async (bookId: number) => {
      return await apiRequest('POST', `/api/quote-books/${bookId}/share`);
    },
    onSuccess: (result: any) => {
      setShareUrl(result.shareUrl);
      setQrCodeUrl(result.qrCodeUrl);
      setShareDialog(true);
      toast({
        title: "Share link created",
        description: "Your quote book is ready to share!"
      });
    }
  });

  // Export quote book mutation
  const exportBookMutation = useMutation({
    mutationFn: async ({ bookId, format }: { bookId: number; format: string }) => {
      return await apiRequest('POST', `/api/quote-books/${bookId}/export`, { format });
    },
    onSuccess: (result: any) => {
      if (result.downloadUrl) {
        window.open(result.downloadUrl, '_blank');
      }
      toast({
        title: "Export ready",
        description: `Your quote book has been exported as ${exportFormat.toUpperCase()}.`
      });
    }
  });

  // Filtered quotes
  const filteredQuotes = useMemo(() => {
    console.log('Filtering quotes - Input:', quotes.length, 'quotes');
    console.log('Search query:', searchQuery, 'Filter theme:', filterTheme);
    
    let filtered = quotes;
    
    if (searchQuery) {
      filtered = filtered.filter((quote: QuoteEntry) =>
        quote.quoteText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quote.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
        quote.reflection?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      console.log('After search filter:', filtered.length);
    }
    
    if (filterTheme !== "all") {
      filtered = filtered.filter((quote: QuoteEntry) => quote.theme === filterTheme);
      console.log('After theme filter:', filtered.length);
    }
    
    const sorted = filtered.sort((a: QuoteEntry, b: QuoteEntry) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    console.log('Final filtered quotes:', sorted.length, sorted);
    return sorted;
  }, [quotes, searchQuery, filterTheme]);

  // Get unique themes
  const availableThemes = useMemo(() => {
    const themes = quotes.map((quote: QuoteEntry) => quote.theme);
    return Array.from(new Set(themes)).filter(Boolean);
  }, [quotes]);

  const commonThemes = [
    "Inspiration", "Wisdom", "Love", "Courage", "Growth", 
    "Gratitude", "Success", "Friendship", "Family", "Dreams"
  ];

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show auth required only if definitely not authenticated and not loading
  if (!isAuthenticated && !authLoading) {
    console.log('🚫 Authentication failed - showing login screen');
    console.log('🚫 Auth state breakdown:', { 
      isAuthenticated, 
      authLoading, 
      hasUser: !!user,
      userObject: user 
    });
    
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-8">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
            <p className="text-muted-foreground mb-4">
              Please sign in to access collaborative quote books.
            </p>
            <div className="text-xs text-gray-500 mb-4 p-2 bg-gray-100 rounded">
              Debug: Loading={authLoading.toString()}, Auth={isAuthenticated.toString()}, User={(!!user).toString()}
              <br />User Data: {JSON.stringify(user, null, 2)}
            </div>
            <Button onClick={() => window.location.href = '/api/auth'}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Collaborative Quote Books</h1>
          <p className="text-muted-foreground mt-2">
            Create shared collections of meaningful quotes with AI-powered insights
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Debug: Found {quoteBooks.length} quote books | Auth: {isAuthenticated ? 'Yes' : 'No'} | Loading: {loadingBooks ? 'Yes' : 'No'}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetchBooks()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button 
            variant="outline" 
            onClick={() => cleanupMutation.mutate()}
            disabled={cleanupMutation.isPending}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {cleanupMutation.isPending ? "Cleaning..." : "Remove Empty"}
          </Button>
          <Dialog open={newBookDialog} onOpenChange={setNewBookDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                New Quote Book
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Quote Book</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Book Title</label>
                  <Input 
                    placeholder="e.g., Family Wisdom Collection"
                    value={newBookForm.title}
                    onChange={(e) => {
                      setNewBookForm(prev => ({ ...prev, title: e.target.value }));
                    }}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Description</label>
                  <Textarea 
                    placeholder="Describe what this quote collection is about..."
                    value={newBookForm.description}
                    onChange={(e) => {
                      setNewBookForm(prev => ({ ...prev, description: e.target.value }));
                    }}
                  />
                </div>
                <Button 
                  onClick={() => {
                    if (!newBookForm.title.trim()) {
                      toast({
                        title: "Title required",
                        description: "Please enter a title for your quote book",
                        variant: "destructive"
                      });
                      return;
                    }
                    createBookMutation.mutate({
                      title: newBookForm.title,
                      description: newBookForm.description
                    });
                  }}
                  disabled={createBookMutation.isPending}
                >
                  {createBookMutation.isPending ? (
                    <>
                      <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Quote Book
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loadingBooks ? (
        <div className="text-center py-8">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading your quote books...</p>
        </div>
      ) : quoteBooks.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No Quote Books Yet</h3>
            <p className="text-muted-foreground mb-6">
              Create your first collaborative quote book to start collecting meaningful quotes with others.
            </p>
            <Dialog open={newBookDialog} onOpenChange={setNewBookDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Quote Book
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Quote Book</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Book Title</label>
                    <Input 
                      placeholder="e.g., Family Wisdom Collection"
                      value={newBookForm.title}
                      onChange={(e) => {
                        setNewBookForm(prev => ({ ...prev, title: e.target.value }));
                      }}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea 
                      placeholder="Describe what this quote collection is about..."
                      value={newBookForm.description}
                      onChange={(e) => {
                        setNewBookForm(prev => ({ ...prev, description: e.target.value }));
                      }}
                    />
                  </div>
                  <Button 
                    onClick={() => {
                      if (!newBookForm.title.trim()) {
                        toast({
                          title: "Title required",
                          description: "Please enter a title for your quote book",
                          variant: "destructive"
                        });
                        return;
                      }
                      createBookMutation.mutate({
                        title: newBookForm.title,
                        description: newBookForm.description
                      });
                    }}
                    disabled={createBookMutation.isPending}
                  >
                    {createBookMutation.isPending ? (
                      <>
                        <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                        Creating...
                      </>
                    ) : (
                      "Create Quote Book"
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Quote Books Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quoteBooks.map((book: any) => (
              <Card 
                key={book.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedBook?.id === book.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => {
                  console.log('Card clicked for book:', book.id, book.title);
                  setSelectedBook(book);
                  console.log('Selected book set to:', book);
                }}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{book.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">{book.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      <span className="text-sm">{book.storyData?.quotes?.length || 0} quotes</span>
                    </div>
                    <Badge variant="secondary">
                      {book.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Selected Book Content */}
          {(() => {
            if (selectedBook) {
              console.log('Rendering selected book interface for:', selectedBook.title, selectedBook.id);
            }
            return selectedBook;
          })() && (
            <div className="space-y-6">
              {/* Header with search and filters */}
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col gap-4">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold">{selectedBook.title}</h2>
                      <p className="text-sm sm:text-base text-muted-foreground">{selectedBook.description}</p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Search quotes..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 w-full"
                        />
                      </div>
                      
                      <Select value={filterTheme} onValueChange={setFilterTheme}>
                        <SelectTrigger className="w-full sm:w-40">
                          <SelectValue placeholder="Filter by theme" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Themes</SelectItem>
                          {availableThemes.map((theme) => (
                            <SelectItem key={String(theme)} value={String(theme)}>{String(theme)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {/* Share Button */}
                      <Button 
                        variant="outline" 
                        onClick={() => shareBookMutation.mutate(selectedBook.id)}
                        disabled={shareBookMutation.isPending}
                      >
                        <Share2 className="w-4 h-4 mr-2" />
                        Share
                      </Button>

                      {/* Export Button */}
                      <Dialog open={exportDialog} onOpenChange={setExportDialog}>
                        <DialogTrigger asChild>
                          <Button variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Export
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Export Quote Book</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className="text-sm font-medium">Export Format</label>
                              <Select value={exportFormat} onValueChange={setExportFormat}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose format" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pdf">PDF Document</SelectItem>
                                  <SelectItem value="epub">EPUB eBook</SelectItem>
                                  <SelectItem value="html">HTML Web Page</SelectItem>
                                  <SelectItem value="json">JSON Data</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                onClick={() => {
                                  exportBookMutation.mutate({ 
                                    bookId: selectedBook.id, 
                                    format: exportFormat 
                                  });
                                  setExportDialog(false);
                                }}
                                disabled={exportBookMutation.isPending}
                                className="flex-1"
                              >
                                {exportBookMutation.isPending ? "Exporting..." : "Export"}
                              </Button>
                              <Button variant="outline" onClick={() => setExportDialog(false)}>
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog open={newQuoteDialog} onOpenChange={setNewQuoteDialog}>
                        <DialogTrigger asChild>
                          <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Quote
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Add New Quote</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <label className="text-sm font-medium">Quote Text</label>
                              <Textarea
                                placeholder="Enter the quote..."
                                value={newQuote.quoteText}
                                onChange={(e) => setNewQuote(prev => ({ ...prev, quoteText: e.target.value }))}
                                className="min-h-24"
                              />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="text-sm font-medium">Author</label>
                                <Input
                                  placeholder="Quote author"
                                  value={newQuote.author}
                                  onChange={(e) => setNewQuote(prev => ({ ...prev, author: e.target.value }))}
                                />
                              </div>
                              <div>
                                <label className="text-sm font-medium">Source (Optional)</label>
                                <Input
                                  placeholder="Book, speech, etc."
                                  value={newQuote.source}
                                  onChange={(e) => setNewQuote(prev => ({ ...prev, source: e.target.value }))}
                                />
                              </div>
                            </div>

                            <div>
                              <label className="text-sm font-medium">Your Reflection</label>
                              <Textarea
                                placeholder="What does this quote mean to you?"
                                value={newQuote.reflection}
                                onChange={(e) => setNewQuote(prev => ({ ...prev, reflection: e.target.value }))}
                              />
                            </div>

                            <div>
                              <label className="text-sm font-medium">Theme</label>
                              <Select value={newQuote.theme} onValueChange={(value) => setNewQuote(prev => ({ ...prev, theme: value }))}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Choose a theme" />
                                </SelectTrigger>
                                <SelectContent>
                                  {commonThemes.map((theme) => (
                                    <SelectItem key={theme} value={theme.toLowerCase()}>{theme}</SelectItem>
                                  ))}
                                  <SelectItem value="custom">Custom Theme</SelectItem>
                                </SelectContent>
                              </Select>
                              
                              {newQuote.theme === "custom" && (
                                <Input
                                  placeholder="Enter custom theme"
                                  value={newQuote.customTheme}
                                  onChange={(e) => setNewQuote(prev => ({ ...prev, customTheme: e.target.value }))}
                                  className="mt-2"
                                />
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                onClick={() => aiSuggestionMutation.mutate(newQuote.theme || 'inspiration')}
                                disabled={aiSuggestionMutation.isPending}
                              >
                                <Sparkles className="w-4 h-4 mr-2" />
                                AI Suggest Quote
                              </Button>
                              
                              <Button
                                onClick={() => createQuoteMutation.mutate(newQuote)}
                                disabled={createQuoteMutation.isPending || !newQuote.quoteText || !newQuote.author}
                              >
                                Add Quote
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quotes Display */}
              {loadingQuotes ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
                  <p className="mt-2 text-muted-foreground">Loading quotes...</p>
                </div>
              ) : filteredQuotes.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-semibold mb-2">No Quotes Yet</h3>
                    <p className="text-muted-foreground mb-6">
                      Start building your collection by adding your first meaningful quote.
                    </p>
                    <Button onClick={() => setNewQuoteDialog(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add First Quote
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  {filteredQuotes.map((quote: QuoteEntry) => (
                    <Card key={quote.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                            <Avatar className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0">
                              <AvatarImage src={quote.contributor.profileImageUrl} />
                              <AvatarFallback>{quote.contributor.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">{quote.contributor.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(quote.createdAt), 'MMM dd, yyyy')}
                              </p>
                            </div>
                          </div>
                          <Badge variant="secondary" className="flex-shrink-0 text-xs">{quote.theme}</Badge>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        <blockquote className="text-lg italic border-l-4 border-primary pl-4">
                          "{quote.quoteText}"
                        </blockquote>
                        
                        <div className="text-right">
                          <p className="font-medium">— {quote.author}</p>
                          {quote.source && (
                            <p className="text-sm text-muted-foreground">{quote.source}</p>
                          )}
                        </div>
                        
                        {quote.reflection && (
                          <div className="bg-muted/50 p-3 rounded-lg">
                            <p className="text-sm">{quote.reflection}</p>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm">
                              <Heart className="w-4 h-4 mr-1" />
                              {quote.reactions.length}
                            </Button>
                            <Button variant="ghost" size="sm">
                              <MessageCircle className="w-4 h-4 mr-1" />
                              {quote.comments.length}
                            </Button>
                          </div>
                          
                          <Button variant="ghost" size="sm">
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Share Dialog */}
      <Dialog open={shareDialog} onOpenChange={setShareDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Share Quote Book</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {shareUrl && (
              <>
                <div>
                  <label className="text-sm font-medium">Share Link</label>
                  <div className="flex gap-2 mt-1">
                    <Input value={shareUrl} readOnly />
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        navigator.clipboard.writeText(shareUrl);
                        toast({ title: "Link copied to clipboard" });
                      }}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {qrCodeUrl && (
                  <div className="text-center">
                    <label className="text-sm font-medium">QR Code</label>
                    <div className="mt-2">
                      <img src={qrCodeUrl} alt="QR Code" className="mx-auto w-32 h-32" />
                    </div>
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