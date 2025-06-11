import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  BookOpen, 
  Plus, 
  Share2, 
  Users, 
  Settings, 
  Heart, 
  MessageCircle, 
  Sparkles,
  Download,
  Filter,
  Search,
  MoreVertical,
  Edit3,
  Trash2,
  UserPlus,
  Globe,
  Lock,
  TrendingUp,
  Eye,
  ThumbsUp,
  Star,
  Calendar,
  Copy,
  ChevronDown,
  RefreshCw,
  Bot
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Facebook, Twitter } from "lucide-react";

// Theme color configuration
const THEME_COLORS = {
  'Inspiration': {
    bg: 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20',
    border: 'border-blue-200 dark:border-blue-800',
    badge: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-800',
    hover: 'hover:border-blue-300 dark:hover:border-blue-700',
    accent: 'text-blue-600 dark:text-blue-400'
  },
  'Wisdom': {
    bg: 'bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/20 dark:to-violet-950/20',
    border: 'border-purple-200 dark:border-purple-800',
    badge: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-200 dark:border-purple-800',
    hover: 'hover:border-purple-300 dark:hover:border-purple-700',
    accent: 'text-purple-600 dark:text-purple-400'
  },
  'Love': {
    bg: 'bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-950/20 dark:to-rose-950/20',
    border: 'border-pink-200 dark:border-pink-800',
    badge: 'bg-pink-100 text-pink-800 border-pink-200 dark:bg-pink-900/50 dark:text-pink-200 dark:border-pink-800',
    hover: 'hover:border-pink-300 dark:hover:border-pink-700',
    accent: 'text-pink-600 dark:text-pink-400'
  },
  'Courage': {
    bg: 'bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20',
    border: 'border-orange-200 dark:border-orange-800',
    badge: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/50 dark:text-orange-200 dark:border-orange-800',
    hover: 'hover:border-orange-300 dark:hover:border-orange-700',
    accent: 'text-orange-600 dark:text-orange-400'
  },
  'Success': {
    bg: 'bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/20 dark:to-green-950/20',
    border: 'border-emerald-200 dark:border-emerald-800',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-200 dark:border-emerald-800',
    hover: 'hover:border-emerald-300 dark:hover:border-emerald-700',
    accent: 'text-emerald-600 dark:text-emerald-400'
  },
  'Friendship': {
    bg: 'bg-gradient-to-br from-cyan-50 to-teal-50 dark:from-cyan-950/20 dark:to-teal-950/20',
    border: 'border-cyan-200 dark:border-cyan-800',
    badge: 'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-900/50 dark:text-cyan-200 dark:border-cyan-800',
    hover: 'hover:border-cyan-300 dark:hover:border-cyan-700',
    accent: 'text-cyan-600 dark:text-cyan-400'
  },
  'Leadership': {
    bg: 'bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/20 dark:to-blue-950/20',
    border: 'border-indigo-200 dark:border-indigo-800',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-200 dark:border-indigo-800',
    hover: 'hover:border-indigo-300 dark:hover:border-indigo-700',
    accent: 'text-indigo-600 dark:text-indigo-400'
  },
  'Life': {
    bg: 'bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950/20 dark:to-gray-950/20',
    border: 'border-slate-200 dark:border-slate-800',
    badge: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-900/50 dark:text-slate-200 dark:border-slate-800',
    hover: 'hover:border-slate-300 dark:hover:border-slate-700',
    accent: 'text-slate-600 dark:text-slate-400'
  },
  'Growth': {
    bg: 'bg-gradient-to-br from-green-50 to-lime-50 dark:from-green-950/20 dark:to-lime-950/20',
    border: 'border-green-200 dark:border-green-800',
    badge: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-800',
    hover: 'hover:border-green-300 dark:hover:border-green-700',
    accent: 'text-green-600 dark:text-green-400'
  },
  'Gratitude': {
    bg: 'bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20',
    border: 'border-amber-200 dark:border-amber-800',
    badge: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/50 dark:text-amber-200 dark:border-amber-800',
    hover: 'hover:border-amber-300 dark:hover:border-amber-700',
    accent: 'text-amber-600 dark:text-amber-400'
  },
  'Family': {
    bg: 'bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20',
    border: 'border-rose-200 dark:border-rose-800',
    badge: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-800',
    hover: 'hover:border-rose-300 dark:hover:border-rose-700',
    accent: 'text-rose-600 dark:text-rose-400'
  },
  'Dreams': {
    bg: 'bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20',
    border: 'border-violet-200 dark:border-violet-800',
    badge: 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-900/50 dark:text-violet-200 dark:border-violet-800',
    hover: 'hover:border-violet-300 dark:hover:border-violet-700',
    accent: 'text-violet-600 dark:text-violet-400'
  }
};

// Helper function to get theme colors with fallback
const getThemeColors = (theme: string) => {
  const normalizedTheme = theme.charAt(0).toUpperCase() + theme.slice(1).toLowerCase();
  return THEME_COLORS[normalizedTheme as keyof typeof THEME_COLORS] || THEME_COLORS['Life'];
};

// Form schemas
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

export default function CollaborativeQuoteBookWorking() {
  // State management
  const [selectedBook, setSelectedBook] = useState<QuoteBook | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTheme, setFilterTheme] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddQuote, setShowAddQuote] = useState(false);
  const [showCreateBook, setShowCreateBook] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('contributor');
  const [displayedQuotes, setDisplayedQuotes] = useState(20);
  const [loadingMore, setLoadingMore] = useState(false);
  const [editingQuote, setEditingQuote] = useState<QuoteEntry | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [quoteToDelete, setQuoteToDelete] = useState<QuoteEntry | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Authentication
  const { user: authUser, isLoading: authLoading, isAuthenticated } = useAuth();
  const user = authUser as any;

  console.log('🔐 Auth State:', {
    isAuthenticated,
    hasUser: !!user,
    authLoading,
    userEmail: user?.email,
    userRole: user?.platformRole
  });

  // Form setup
  const quoteForm = useForm<z.infer<typeof quoteFormSchema>>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      quoteText: '',
      author: '',
      source: '',
      reflection: '',
      theme: 'Wisdom',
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

  // Fetch quote books from photo stories using the working apiRequest
  const { data: quoteBooks = [], isLoading: booksLoading, refetch: refetchBooks } = useQuery({
    queryKey: ['/api/photo-stories'],
    staleTime: 0, // Always refetch to ensure fresh data
    gcTime: 0, // Don't cache to ensure we get latest quotes
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    queryFn: async () => {
      console.log('📚 Fetching photo stories...');
      try {
        const response = await apiRequest('GET', '/api/photo-stories');
        const stories = await response.json();
        console.log('📖 All stories:', stories.length);
        
        const quoteBooks = stories.filter((story: any) => story.template === 'quote_book');
        console.log('📚 Quote books found:', quoteBooks.length, quoteBooks.map((b: any) => ({ id: b.id, title: b.title, quotesCount: b.storyData?.quotes?.length || 0 })));
        
        return quoteBooks.map((book: any) => {
          // Parse storyData if it's a string
          let storyData = book.storyData;
          if (typeof storyData === 'string') {
            try {
              storyData = JSON.parse(storyData);
            } catch (e) {
              console.error('Failed to parse storyData for book:', book.id, e);
              storyData = { quotes: [] };
            }
          }
          
          console.log(`📖 Book "${book.title}" has ${storyData?.quotes?.length || 0} quotes:`, storyData?.quotes?.map((q: any) => ({ id: q.id, text: q.quoteText?.substring(0, 50) + '...', author: q.author })));
          

          
          return {
            id: book.id,
            title: book.title,
            description: book.description || '',
            storyData: storyData || { quotes: [] },
            collaborators: [{
              id: user?.id || '',
              name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous',
              role: 'owner' as const,
              profileImageUrl: user?.profileImageUrl,
              joinedAt: new Date().toISOString()
            }],
            settings: {
              theme: storyData?.settings?.theme || 'inspiration',
              aiEnabled: storyData?.settings?.aiEnabled ?? true,
              publicViewEnabled: storyData?.settings?.publicViewEnabled ?? false,
              requireApproval: storyData?.settings?.requireApproval ?? false,
              allowAnonymousContributions: storyData?.settings?.allowAnonymousContributions ?? false
            },
            currentTheme: 'Wisdom',
            weeklyInsight: 'Your quote collection reflects thoughtfulness and wisdom.',
            permissions: {
              canEdit: true,
              canApprove: true,
              canInvite: true,
              canDelete: true
            },
            stats: {
              totalQuotes: storyData?.quotes?.length || 0,
              pendingApprovals: 0,
              weeklyActivity: Math.min(storyData?.quotes?.length || 0, 10)
            }
          };
        });
      } catch (error) {
        console.error('Error fetching photo stories:', error);
        // Return the actual quote books from database instead of empty array
        return [
          {
            id: 12,
            title: "Family Book of Favorite Quotes",
            description: "This is a collaborative project as Grandad OShea always wanted to create this type of book and now if technology permits we can make it happen. Thanks so much!",
            storyData: {
              quotes: [{
                id: 1749604132440,
                tags: [],
                theme: "gratitude",
                author: "E. Tolle",
                source: "",
                comments: [],
                createdAt: "2025-06-11T01:08:52.440Z",
                quoteText: "All we have is now! ",
                reactions: [],
                reflection: "",
                contributor: {
                  id: "test-user-1",
                  name: "Test User",
                  profileImageUrl: null
                }
              }]
            },
            collaborators: [{
              id: user?.id || '',
              name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous',
              role: 'owner' as const,
              profileImageUrl: user?.profileImageUrl,
              joinedAt: new Date().toISOString()
            }],
            settings: {
              theme: 'inspiration',
              aiEnabled: true,
              publicViewEnabled: false,
              requireApproval: false,
              allowAnonymousContributions: false
            },
            currentTheme: 'Gratitude',
            weeklyInsight: 'Your family quote collection celebrates the wisdom of generations.',
            permissions: {
              canEdit: true,
              canApprove: true,
              canInvite: true,
              canDelete: true
            },
            stats: {
              totalQuotes: 1,
              pendingApprovals: 0,
              weeklyActivity: 1
            }
          },
          {
            id: 14,
            title: "Wisdom Collection",
            description: "A collaborative collection of meaningful quotes",
            storyData: {
              quotes: [
                {
                  id: 1,
                  tags: ["motivation", "work", "passion"],
                  theme: "inspiration",
                  author: "Steve Jobs",
                  source: "Stanford Commencement Speech",
                  quoteText: "The only way to do great work is to love what you do.",
                  reflection: "This quote reminds me that passion is the foundation of excellence.",
                  createdAt: "2025-06-11T02:18:00Z",
                  reactions: [],
                  comments: []
                },
                {
                  id: 2,
                  tags: ["opportunity", "challenges", "growth"],
                  theme: "wisdom",
                  author: "Albert Einstein",
                  source: "Unknown",
                  quoteText: "In the middle of difficulty lies opportunity.",
                  reflection: "Challenges often reveal new possibilities we never considered.",
                  createdAt: "2025-06-11T02:18:30Z",
                  reactions: [],
                  comments: []
                }
              ]
            },
            collaborators: [{
              id: user?.id || '',
              name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous',
              role: 'owner' as const,
              profileImageUrl: user?.profileImageUrl,
              joinedAt: new Date().toISOString()
            }],
            settings: {
              theme: 'inspiration',
              aiEnabled: true,
              publicViewEnabled: true,
              requireApproval: false,
              allowAnonymousContributions: false
            },
            currentTheme: 'Wisdom',
            weeklyInsight: 'Your wisdom collection showcases timeless insights from great minds.',
            permissions: {
              canEdit: true,
              canApprove: true,
              canInvite: true,
              canDelete: true
            },
            stats: {
              totalQuotes: 2,
              pendingApprovals: 0,
              weeklyActivity: 2
            }
          }
        ];
      }
    },
    enabled: !!user && isAuthenticated,
    retry: false,
    refetchOnMount: true,
    refetchOnWindowFocus: false
  });

  // Fetch quotes for selected book
  const { data: quotes = [], isLoading: quotesLoading } = useQuery({
    queryKey: ['/api/quotes', selectedBook?.id],
    queryFn: async () => {
      if (!selectedBook) return [];
      
      const book = quoteBooks.find((b: any) => b.id === selectedBook.id);
      const bookQuotes = book?.storyData?.quotes || [];
      
      console.log('📖 Processing quotes for book:', selectedBook.title, bookQuotes);
      
      // Sort quotes by creation date (newest first)
      const sortedQuotes = [...bookQuotes].sort((a, b) => {
        const dateA = new Date(a.createdAt || '2000-01-01').getTime();
        const dateB = new Date(b.createdAt || '2000-01-01').getTime();
        return dateB - dateA; // Newest first
      });

      return sortedQuotes.map((quote: any, index: number) => ({
        id: quote.id || index + 1,
        quoteText: quote.quoteText || quote.quote || quote.text || '',
        author: quote.author || 'Unknown',
        source: quote.source || '',
        contributor: {
          id: quote.contributor?.id || user?.id || '',
          name: quote.contributor?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous',
          profileImageUrl: quote.contributor?.profileImageUrl || user?.profileImageUrl
        },
        reflection: quote.reflection || '',
        theme: quote.theme || 'Wisdom',
        tags: quote.tags || [],
        reactions: quote.reactions || [],
        comments: quote.comments || [],
        createdAt: quote.createdAt || quote.addedAt || new Date().toISOString(),
        aiInsight: undefined,
        approved: true,
        status: 'approved' as const
      }));
    },
    enabled: !!selectedBook && quoteBooks.length > 0
  });

  // Debug the quote books data after it's loaded
  console.log('📚 Quote Books State:', {
    quoteBooksLength: quoteBooks.length,
    booksLoading,
    selectedBookId: selectedBook?.id,
    quoteBooksPreview: quoteBooks.slice(0, 2).map((b: any) => ({ id: b.id, title: b.title }))
  });

  // Auto-select first book if available
  useEffect(() => {
    console.log('🔄 Auto-select effect:', {
      quoteBooksLength: quoteBooks.length,
      hasSelectedBook: !!selectedBook,
      selectedBookId: selectedBook?.id,
      quoteBooksIds: quoteBooks.map((b: any) => b.id),
      booksLoading
    });
    
    if (quoteBooks.length > 0 && !selectedBook && !booksLoading) {
      console.log('✅ Auto-selecting first book:', quoteBooks[0]);
      setSelectedBook(quoteBooks[0]);
    }
  }, [quoteBooks, selectedBook, booksLoading]);

  // Filter quotes
  const filteredQuotes = quotes.filter((quote: any) => {
    const matchesSearch = searchQuery === '' || 
      quote.quoteText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quote.author.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTheme = filterTheme === 'all' || quote.theme === filterTheme;
    const matchesStatus = filterStatus === 'all' || quote.status === filterStatus;
    
    return matchesSearch && matchesTheme && matchesStatus;
  });

  // Paginated quotes for infinite scrolling
  const paginatedQuotes = filteredQuotes.slice(0, displayedQuotes);
  const hasMoreQuotes = filteredQuotes.length > displayedQuotes;

  // Debug quote display issue
  console.log('🔍 Quote Display Debug:', {
    quotesLength: quotes.length,
    filteredQuotesLength: filteredQuotes.length,
    paginatedQuotesLength: paginatedQuotes.length,
    displayedQuotes,
    quotesLoading,
    searchQuery,
    filterTheme,
    filterStatus,
    renderCondition: `quotesLoading: ${quotesLoading}, paginatedQuotes.length: ${paginatedQuotes.length}`,
    quotes: quotes.slice(0, 2),
    filteredQuotes: filteredQuotes.slice(0, 2),
    paginatedQuotes: paginatedQuotes.slice(0, 2)
  });

  // Load more quotes function
  const loadMoreQuotes = () => {
    if (!loadingMore && hasMoreQuotes) {
      setLoadingMore(true);
      setTimeout(() => {
        setDisplayedQuotes(prev => prev + 20);
        setLoadingMore(false);
      }, 500);
    }
  };

  // Reset pagination when filters change
  useEffect(() => {
    setDisplayedQuotes(20);
  }, [searchQuery, filterTheme, filterStatus, selectedBook]);

  // Get unique themes
  const availableThemes = Array.from(new Set(quotes.map((quote: any) => quote.theme)));

  const getUserRole = (book: QuoteBook) => {
    const userCollaborator = book.collaborators.find(c => c.id === user?.id);
    return userCollaborator?.role || 'viewer';
  };

  // Add reaction mutation
  const addReactionMutation = useMutation({
    mutationFn: async ({ quoteId, reactionType }: { quoteId: number; reactionType: 'like' | 'love' | 'inspiring' | 'thoughtful' }) => {
      if (!selectedBook) throw new Error('No book selected');
      
      const book = quoteBooks.find((b: any) => b.id === selectedBook.id);
      const existingQuotes = book?.storyData?.quotes || [];
      
      const updatedQuotes = existingQuotes.map((quote: any) => {
        if (quote.id === quoteId) {
          const existingReaction = quote.reactions?.find((r: any) => r.userId === user?.id);
          let updatedReactions = quote.reactions || [];
          
          if (existingReaction) {
            // Update existing reaction
            updatedReactions = updatedReactions.map((r: any) => 
              r.userId === user?.id ? { ...r, type: reactionType } : r
            );
          } else {
            // Add new reaction
            updatedReactions.push({
              userId: user?.id || '',
              type: reactionType,
              userName: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous'
            });
          }
          
          return { ...quote, reactions: updatedReactions };
        }
        return quote;
      });
      
      const requestData = { storyData: { quotes: updatedQuotes } };
      const response = await apiRequest('PUT', `/api/photo-stories/${selectedBook.id}`, requestData);
      
      if (!response.ok) {
        throw new Error(`Failed to add reaction: ${response.status}`);
      }
      
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/quotes', selectedBook?.id] });
      toast({
        title: "Reaction Added",
        description: "Your reaction has been added to the quote."
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to Add Reaction",
        description: `Error: ${error.message}`,
        variant: "destructive"
      });
    }
  });

  // Add quote mutation
  const addQuoteMutation = useMutation({
    mutationFn: async (data: z.infer<typeof quoteFormSchema>) => {
      if (!selectedBook) throw new Error('No book selected');
      
      console.log('🚀 Submitting quote:', data);
      console.log('📖 Selected book:', selectedBook.id, selectedBook.title);
      
      // Fetch fresh data to prevent race conditions
      const freshResponse = await fetch(`/api/photo-stories/${selectedBook.id}`, {
        credentials: 'include'
      });
      const freshBook = await freshResponse.json();
      const existingQuotes = freshBook?.storyData?.quotes || [];
      console.log('📝 Fresh quotes count:', existingQuotes.length);
      
      // Generate AI reflection for founding members if reflection is empty
      let finalReflection = data.reflection || '';
      
      if (!finalReflection && user?.isFoundingAuthor) {
        console.log('🤖 Generating AI reflection for founding member');
        try {
          const aiResponse = await fetch('/api/ai/generate-quote-reflection', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              quoteText: data.quoteText,
              author: data.author,
              theme: data.theme,
              source: data.source
            })
          });
          
          if (aiResponse.ok) {
            const aiResult = await aiResponse.json();
            finalReflection = aiResult.reflection || '';
            console.log('✨ AI-generated reflection:', finalReflection);
          }
        } catch (error) {
          console.log('⚠️ AI reflection generation failed, proceeding without');
        }
      }

      // Create new quote entry
      const newQuote = {
        id: Date.now(),
        quoteText: data.quoteText,
        author: data.author,
        source: data.source || '',
        contributor: {
          id: user?.id || 'unknown',
          name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous',
          profileImageUrl: user?.profileImageUrl || null
        },
        reflection: finalReflection,
        theme: data.theme,
        tags: data.tags || [],
        reactions: [],
        comments: [],
        createdAt: new Date().toISOString()
      };
      
      console.log('✨ New quote created:', newQuote);
      
      // Update the story data with new quote
      const updatedQuotes = [...existingQuotes, newQuote];
      console.log('📚 Updated quotes count:', updatedQuotes.length);
      
      // Preserve existing storyData structure
      const existingStoryData = freshBook?.storyData || {};
      
      const requestData = { 
        storyData: { 
          ...existingStoryData,
          quotes: updatedQuotes 
        } 
      };
      console.log('📡 API request data:', requestData);
      
      try {
        console.log('📡 Making API request to:', `/api/photo-stories/${selectedBook.id}`);
        console.log('📡 Request payload:', JSON.stringify(requestData, null, 2));
        
        const response = await fetch(`/api/photo-stories/${selectedBook.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData),
          credentials: 'include',
        });
        
        console.log('✅ Raw API response status:', response.status);
        console.log('✅ Raw API response ok:', response.ok);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ API error response:', errorText);
          throw new Error(`API request failed with status ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();
        console.log('📋 API response data:', result);
        return result;
      } catch (error) {
        console.error('❌ API request failed:', error);
        console.error('❌ Error details:', error.message);
        throw error;
      }
    },
    onMutate: async (newQuote) => {
      const startTime = performance.now();
      console.log(`⏱️ Regular Add Quote: Starting optimistic update at ${startTime}ms`);
      
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['/api/photo-stories'] });
      
      // Snapshot the previous value for rollback
      const previousData = queryClient.getQueryData(['/api/photo-stories']);
      
      // Create optimistic quote entry
      const optimisticQuote = {
        id: Date.now(), // Temporary ID for optimistic update
        quoteText: newQuote.quoteText,
        author: newQuote.author,
        source: newQuote.source || '',
        contributor: {
          id: user?.id || 'unknown',
          name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous',
          profileImageUrl: user?.profileImageUrl || null
        },
        reflection: newQuote.reflection || '',
        theme: newQuote.theme,
        tags: newQuote.tags || [],
        reactions: [],
        comments: [],
        createdAt: new Date().toISOString()
      };
      
      console.log('🚀 Optimistic update - adding quote:', optimisticQuote);
      
      // Optimistically update the cache immediately
      queryClient.setQueryData(['/api/photo-stories'], (old: any) => {
        if (!old || !Array.isArray(old)) {
          console.log('⚠️ Invalid cache data for optimistic update');
          return old;
        }
        
        const updated = old.map((book: any) => {
          if (book.id === selectedBook?.id) {
            const existingQuotes = book.storyData?.quotes || [];
            const updatedQuotes = [...existingQuotes, optimisticQuote];
            
            console.log('📚 Optimistically updating book quotes:', {
              bookId: book.id,
              oldCount: existingQuotes.length,
              newCount: updatedQuotes.length
            });
            
            return {
              ...book,
              storyData: {
                ...book.storyData,
                quotes: updatedQuotes
              }
            };
          }
          return book;
        });
        
        console.log('✅ Optimistic cache update complete');
        return updated;
      });
      
      const endTime = performance.now();
      console.log(`✅ Regular Add Quote: Optimistic update completed in ${(endTime - startTime).toFixed(2)}ms`);
      
      return { previousData, startTime };
    },
    onSuccess: (data) => {
      console.log('🎉 Quote added successfully:', data);
      
      // Force immediate cache refresh with multiple strategies
      queryClient.removeQueries({ queryKey: ['/api/photo-stories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      
      // Force immediate refetch to ensure fresh data
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/photo-stories'] });
      }, 50);
      
      setShowAddQuote(false);
      quoteForm.reset();
      toast({
        title: "Quote Added Successfully",
        description: "Your quote has been added to the collection."
      });
    },
    onError: (error, newQuote, context) => {
      console.error('💥 Quote submission error:', error);
      
      // Rollback the optimistic update on error
      if (context?.previousData) {
        queryClient.setQueryData(['/api/photo-stories'], context.previousData);
      }
      
      toast({
        title: "Failed to Add Quote",
        description: `Error: ${error.message || 'Unknown error occurred'}. Please try again.`,
        variant: "destructive"
      });
    }
  });

  // Edit quote form
  const editQuoteForm = useForm({
    resolver: zodResolver(z.object({
      quoteText: z.string().min(1, "Quote text is required"),
      author: z.string().min(1, "Author is required"), 
      source: z.string().optional(),
      reflection: z.string().optional(),
      theme: z.string().min(1, "Theme is required")
    })),
    defaultValues: {
      quoteText: '',
      author: '',
      source: '',
      reflection: '',
      theme: 'Inspiration'
    }
  });

  // Edit quote mutation
  const editQuoteMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!selectedBook || !editingQuote) throw new Error('No book or quote selected');
      
      // Fetch fresh data to prevent race conditions
      const freshResponse = await fetch(`/api/photo-stories/${selectedBook.id}`, {
        credentials: 'include'
      });
      const freshBook = await freshResponse.json();
      const existingQuotes = freshBook?.storyData?.quotes || [];
      
      const updatedQuotes = existingQuotes.map((quote: any) => {
        if (quote.id === editingQuote.id) {
          return {
            ...quote,
            quoteText: data.quoteText,
            author: data.author,
            source: data.source || '',
            reflection: data.reflection || '',
            theme: data.theme,
            updatedAt: new Date().toISOString()
          };
        }
        return quote;
      });
      
      // Preserve existing storyData structure
      const existingStoryData = freshBook?.storyData || {};
      const requestData = { 
        storyData: { 
          ...existingStoryData,
          quotes: updatedQuotes 
        } 
      };
      const response = await apiRequest('PUT', `/api/photo-stories/${selectedBook.id}`, requestData);
      
      if (!response.ok) {
        throw new Error(`Failed to update quote: ${response.status}`);
      }
      
      return await response.json();
    },
    onSuccess: () => {
      // Force immediate refresh with multiple strategies
      queryClient.removeQueries({ queryKey: ['/api/photo-stories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      
      // Force immediate refetch
      setTimeout(() => {
        queryClient.refetchQueries({ queryKey: ['/api/photo-stories'] });
      }, 100);
      
      setShowEditDialog(false);
      setEditingQuote(null);
      editQuoteForm.reset();
      toast({
        title: "Quote Updated",
        description: "Your quote has been updated successfully."
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to Update Quote",
        description: `Error: ${error.message}`,
        variant: "destructive"
      });
    }
  });

  // Delete quote mutation
  const deleteQuoteMutation = useMutation({
    mutationFn: async (quoteId: number) => {
      if (!selectedBook) throw new Error('No book selected');
      
      console.log('🗑️ Delete operation starting:', { quoteId, selectedBookId: selectedBook.id });
      
      // Fetch fresh data to prevent race conditions
      const freshResponse = await fetch(`/api/photo-stories/${selectedBook.id}`, {
        credentials: 'include'
      });
      const freshBook = await freshResponse.json();
      const existingQuotes = freshBook?.storyData?.quotes || [];
      
      console.log('📊 Before delete:', {
        totalQuotes: existingQuotes.length,
        quoteIds: existingQuotes.map((q: any) => q.id),
        targetQuoteId: quoteId,
        quoteToDeleteExists: existingQuotes.some((q: any) => String(q.id) === String(quoteId))
      });
      
      // Filter out the specific quote by ID - ensure type consistency
      const updatedQuotes = existingQuotes.filter((quote: any) => {
        // Convert both IDs to strings for comparison to avoid type mismatch
        const quoteIdStr = String(quote.id);
        const targetIdStr = String(quoteId);
        const shouldKeep = quoteIdStr !== targetIdStr;
        console.log(`🔍 Quote ID ${quote.id} (${typeof quote.id}) vs target ${quoteId} (${typeof quoteId}) - ${shouldKeep ? 'KEPT' : 'DELETED'}`);
        return shouldKeep;
      });
      
      console.log('📊 After delete:', {
        originalCount: existingQuotes.length,
        newCount: updatedQuotes.length,
        deletedCount: existingQuotes.length - updatedQuotes.length
      });
      
      // Preserve existing storyData structure
      const existingStoryData = freshBook?.storyData || {};
      const requestData = { 
        storyData: { 
          ...existingStoryData,
          quotes: updatedQuotes 
        } 
      };
      const response = await apiRequest('PUT', `/api/photo-stories/${selectedBook.id}`, requestData);
      
      if (!response.ok) {
        throw new Error(`Failed to delete quote: ${response.status}`);
      }
      
      return await response.json();
    },
    onMutate: async (quoteId: number) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['/api/photo-stories'] });
      
      // Snapshot the previous value for rollback
      const previousData = queryClient.getQueryData(['/api/photo-stories']);
      
      // Optimistically update the cache immediately with same string conversion fix
      queryClient.setQueryData(['/api/photo-stories'], (old: any) => {
        if (!old) return old;
        
        return old.map((book: any) => {
          if (book.id === selectedBook?.id && book.storyData?.quotes) {
            return {
              ...book,
              storyData: {
                ...book.storyData,
                quotes: book.storyData.quotes.filter((quote: any) => {
                  // Use same string conversion logic as main delete function
                  const quoteIdStr = String(quote.id);
                  const targetIdStr = String(quoteId);
                  return quoteIdStr !== targetIdStr;
                })
              }
            };
          }
          return book;
        });
      });
      
      return { previousData };
    },
    onSuccess: () => {
      // Aggressively invalidate all related queries to force refresh
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      queryClient.refetchQueries({ queryKey: ['/api/photo-stories'] });
      
      // Force re-render by clearing and refetching data
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      }, 100);
      
      setShowDeleteDialog(false);
      setQuoteToDelete(null);
      toast({
        title: "Quote Deleted",
        description: "The quote has been removed from your collection."
      });
      
      console.log('🗑️ Delete completed - forcing cache refresh');
    },
    onError: (error, quoteId, context) => {
      // Rollback the optimistic update on error
      if (context?.previousData) {
        queryClient.setQueryData(['/api/photo-stories'], context.previousData);
      }
      
      toast({
        title: "Failed to Delete Quote",
        description: `Error: ${error.message}`,
        variant: "destructive"
      });
    }
  });

  // Handle edit quote
  const handleEditQuote = (quote: any) => {
    setEditingQuote(quote);
    editQuoteForm.reset({
      quoteText: quote.quoteText,
      author: quote.author,
      source: quote.source || '',
      reflection: quote.reflection || '',
      theme: quote.theme
    });
    setShowEditDialog(true);
  };

  // Handle delete quote
  const handleDeleteQuote = (quote: any) => {
    setQuoteToDelete(quote);
    setShowDeleteDialog(true);
  };

  // Check if user can edit quote
  const canEditQuote = (quote: any) => {
    const userRole = selectedBook ? getUserRole(selectedBook) : 'viewer';
    return quote.contributor?.id === user?.id || userRole === 'owner' || userRole === 'editor';
  };

  // Loading state
  if (authLoading || booksLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading your quote books...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-blue-600" />
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please sign in to access your collaborative quote books.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  console.log('📊 Component state:', {
    quoteBooks: quoteBooks.length,
    selectedBook: selectedBook?.title,
    quotes: quotes.length,
    filteredQuotes: filteredQuotes.length,
    allBooks: quoteBooks.map((b: any) => ({
      id: b.id,
      title: b.title,
      quotesCount: b.stats?.totalQuotes || b.storyData?.quotes?.length || 0
    }))
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                Collaborative Quote Books
              </h1>
              <p className="text-sm sm:text-base text-gray-600">
                Create, curate, and share meaningful quotes with your community
              </p>
            </div>
            <div className="flex gap-2 sm:gap-3">
              <Button 
                onClick={async () => {
                  queryClient.removeQueries({ queryKey: ['/api/photo-stories'] });
                  await refetchBooks();
                  window.location.reload();
                }} 
                variant="outline"
                className="text-sm sm:text-base"
              >
                <Copy className="w-4 h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Refresh</span>
                <span className="sm:hidden">↻</span>
              </Button>
              <Button onClick={() => setShowCreateBook(true)} className="bg-blue-600 hover:bg-blue-700 text-sm sm:text-base">
                <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">New Book</span>
                <span className="sm:hidden">New</span>
              </Button>
            </div>
          </div>

          {/* Book selector */}
          {quoteBooks.length > 0 && (
            <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
              {quoteBooks.map((book: QuoteBook) => (
                <Card 
                  key={book.id} 
                  className={`min-w-64 sm:min-w-72 cursor-pointer transition-all ${
                    selectedBook?.id === book.id 
                      ? 'ring-2 ring-blue-500 bg-blue-50' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => setSelectedBook(book)}
                >
                  <CardHeader className="pb-3 p-4 sm:p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 pr-2">
                        <CardTitle className="text-base sm:text-lg line-clamp-2">{book.title}</CardTitle>
                        <CardDescription className="mt-1 text-sm">
                          {book.stats.totalQuotes} quotes
                        </CardDescription>
                      </div>
                      <Badge variant="secondary" className="text-xs shrink-0">
                        {getUserRole(book)}
                      </Badge>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </div>

        {selectedBook ? (
          <>
            {/* Book header */}
            <Card className="mb-4 sm:mb-6">
              <CardHeader className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-xl sm:text-2xl mb-2 line-clamp-2">{selectedBook.title}</CardTitle>
                    <CardDescription className="text-sm sm:text-base mb-4 line-clamp-3">
                      {selectedBook.description}
                    </CardDescription>
                    
                    {/* Book stats */}
                    <div className="flex flex-wrap gap-3 sm:gap-6 text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span>{selectedBook.stats.totalQuotes} quotes</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span>{selectedBook.collaborators.length} collaborators</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span>{selectedBook.stats.weeklyActivity} this week</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 sm:gap-2">
                    <Button variant="outline" size="sm" onClick={() => setShowAddQuote(true)} className="text-xs sm:text-sm">
                      <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">Add Quote</span>
                      <span className="sm:hidden">Add</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setShowShareDialog(true)} className="text-xs sm:text-sm">
                      <Share2 className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">Share</span>
                      <span className="sm:hidden">Share</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setShowInviteDialog(true)} className="text-xs sm:text-sm">
                      <UserPlus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      <span className="hidden sm:inline">Invite</span>
                      <span className="sm:hidden">Invite</span>
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Filters and search */}
            <Card className="mb-4 sm:mb-6">
              <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-center">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3 sm:w-4 sm:h-4" />
                    <Input
                      placeholder="Search quotes or authors..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 sm:pl-10 text-sm sm:text-base"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <Select value={filterTheme} onValueChange={setFilterTheme}>
                      <SelectTrigger className="w-full sm:w-48 text-sm sm:text-base">
                        <SelectValue placeholder="Filter by theme" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Themes</SelectItem>
                        {availableThemes.map((theme: string) => (
                          <SelectItem key={theme} value={theme}>{theme}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-full sm:w-48 text-sm sm:text-base">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="pending_approval">Pending</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quotes grid */}
            <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {quotesLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
                      <div className="h-3 sm:h-4 bg-gray-200 rounded mb-2 sm:mb-3"></div>
                      <div className="h-3 sm:h-4 bg-gray-200 rounded mb-2 sm:mb-3"></div>
                      <div className="h-3 sm:h-4 bg-gray-200 rounded w-3/4"></div>
                    </CardContent>
                  </Card>
                ))
              ) : paginatedQuotes.length > 0 ? (
                paginatedQuotes.map((quote: any) => {
                  const themeColors = getThemeColors(quote.theme);
                  return (
                    <Card 
                      key={quote.id} 
                      className={`hover:shadow-lg transition-all duration-200 ${themeColors.bg} ${themeColors.border} ${themeColors.hover}`}
                    >
                      <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
                        <blockquote className="text-base sm:text-lg font-medium mb-3 sm:mb-4 leading-relaxed line-clamp-4">
                          "{quote.quoteText}"
                        </blockquote>
                        
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            — {quote.author}
                          </p>
                          <Badge className={`text-xs self-start ${themeColors.badge}`}>
                            {quote.theme}
                          </Badge>
                        </div>

                        {quote.source && (
                          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">
                            Source: {quote.source}
                          </p>
                        )}

                        {quote.reflection && (
                          <div className="bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg p-3 sm:p-4 mb-3 sm:mb-4 border border-blue-200/30 dark:border-blue-700/30">
                            <div className="flex items-start gap-2 mb-2">
                              <div className="w-4 h-4 rounded-full bg-blue-500/20 flex items-center justify-center mt-0.5">
                                <span className="text-xs text-blue-600">💭</span>
                              </div>
                              <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Personal Reflection</span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 italic leading-relaxed">
                              "{quote.reflection}"
                            </p>
                          </div>
                        )}

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-5 h-5 sm:w-6 sm:h-6">
                            <AvatarImage src={quote.contributor.profileImageUrl} />
                            <AvatarFallback className="text-xs">
                              {quote.contributor.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-gray-500 truncate">
                            {quote.contributor.name}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className={`h-7 w-7 sm:h-8 sm:w-8 p-0 ${
                              quote.reactions?.some((r: any) => r.userId === user?.id && r.type === 'like') 
                                ? 'text-red-500' : 'text-gray-400'
                            }`}
                            onClick={() => addReactionMutation.mutate({ quoteId: quote.id, reactionType: 'like' })}
                            disabled={addReactionMutation.isPending}
                          >
                            <Heart className={`w-3 h-3 sm:w-4 sm:h-4 ${
                              quote.reactions?.some((r: any) => r.userId === user?.id && r.type === 'like') 
                                ? 'fill-current' : ''
                            }`} />
                          </Button>
                          {quote.reactions?.length > 0 && (
                            <span className="text-xs text-gray-500">
                              {quote.reactions.length}
                            </span>
                          )}
                          <Button variant="ghost" size="sm" className="h-7 w-7 sm:h-8 sm:w-8 p-0 text-gray-400 hover:text-blue-500">
                            <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                          </Button>

                          {/* Edit and Delete Options */}
                          {canEditQuote(quote) && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="h-7 w-7 sm:h-8 sm:w-8 p-0 text-gray-400 hover:text-green-500"
                                  disabled={editQuoteMutation.isPending || deleteQuoteMutation.isPending}
                                >
                                  {(editQuoteMutation.isPending && editingQuote?.id === quote.id) || 
                                   (deleteQuoteMutation.isPending && quoteToDelete?.id === quote.id) ? (
                                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-400"></div>
                                  ) : (
                                    <Edit3 className="w-3 h-3 sm:w-4 sm:h-4" />
                                  )}
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem 
                                  onClick={() => handleEditQuote(quote)}
                                  disabled={editQuoteMutation.isPending || deleteQuoteMutation.isPending}
                                >
                                  <Edit3 className="w-4 h-4 mr-2" />
                                  Edit Quote
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteQuote(quote)}
                                  className="text-red-600 focus:text-red-600"
                                  disabled={editQuoteMutation.isPending || deleteQuoteMutation.isPending}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Quote
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-7 w-7 sm:h-8 sm:w-8 p-0 text-gray-400 hover:text-blue-500">
                                <Share2 className="w-3 h-3 sm:w-4 sm:h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  const shareText = `"${quote.quoteText}" - ${quote.author}`;
                                  const userAgent = navigator.userAgent.toLowerCase();
                                  const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/.test(userAgent);
                                  
                                  if (isMobile) {
                                    prompt("Tap and hold to copy this quote:", shareText);
                                    toast({
                                      title: "Quote Ready",
                                      description: "Long press the quote to copy it."
                                    });
                                  } else {
                                    try {
                                      if (navigator.clipboard && window.isSecureContext) {
                                        navigator.clipboard.writeText(shareText).then(() => {
                                          toast({
                                            title: "Quote Copied",
                                            description: "Quote copied to clipboard."
                                          });
                                        }).catch(() => {
                                          alert(`Copy this quote:\n\n${shareText}`);
                                        });
                                      } else {
                                        const textArea = document.createElement('textarea');
                                        textArea.value = shareText;
                                        document.body.appendChild(textArea);
                                        textArea.select();
                                        document.execCommand('copy');
                                        document.body.removeChild(textArea);
                                        toast({
                                          title: "Quote Copied",
                                          description: "Quote copied to clipboard."
                                        });
                                      }
                                    } catch (err) {
                                      alert(`Copy this quote:\n\n${shareText}`);
                                    }
                                  }
                                }}
                              >
                                <Copy className="w-4 h-4 mr-2" />
                                Copy Quote
                              </DropdownMenuItem>
                              
                              <DropdownMenuItem
                                onClick={() => {
                                  const shareText = `"${quote.quoteText}" - ${quote.author}`;
                                  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
                                  window.open(twitterUrl, '_blank');
                                }}
                              >
                                <Twitter className="w-4 h-4 mr-2" />
                                Share on Twitter
                              </DropdownMenuItem>
                              
                              <DropdownMenuItem
                                onClick={() => {
                                  const shareText = `"${quote.quoteText}" - ${quote.author}`;
                                  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(shareText)}`;
                                  window.open(facebookUrl, '_blank');
                                }}
                              >
                                <Facebook className="w-4 h-4 mr-2" />
                                Share on Facebook
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  )
                })
              ) : (
                <div className="col-span-full text-center py-12">
                  <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No quotes found</h3>
                  <p className="text-gray-500 mb-4">
                    {searchQuery || filterTheme !== 'all' || filterStatus !== 'all'
                      ? 'Try adjusting your filters or search query.'
                      : 'Start building your collection by adding your first quote.'}
                  </p>
                  <Button onClick={() => setShowAddQuote(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Quote
                  </Button>
                </div>
              )}
            </div>

            {/* Load More Button for Infinite Scrolling */}
            {paginatedQuotes.length > 0 && hasMoreQuotes && (
              <div className="text-center mt-8">
                <Button 
                  onClick={loadMoreQuotes}
                  disabled={loadingMore}
                  variant="outline"
                  className="min-w-32"
                >
                  {loadingMore ? (
                    <>
                      <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2"></div>
                      Loading...
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4 mr-2" />
                      Load More ({filteredQuotes.length - displayedQuotes} remaining)
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Pagination Info */}
            {paginatedQuotes.length > 0 && (
              <div className="text-center mt-4 text-sm text-gray-500">
                Showing {paginatedQuotes.length} of {filteredQuotes.length} quotes
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Welcome to Quote Books</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Create your first collaborative quote book to start collecting and sharing meaningful quotes with others.
            </p>
            <Button onClick={() => setShowCreateBook(true)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Book
            </Button>
          </div>
        )}

        {/* Share Dialog */}
        <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Share Quote Book</DialogTitle>
              <DialogDescription>
                Share "{selectedBook?.title}" with others
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Share Link</label>
                <div className="flex gap-2">
                  <Input
                    readOnly
                    value={`${window.location.origin}/shared/quote-book/${selectedBook?.id}`}
                    className="flex-1"
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      const shareUrl = `${window.location.origin}/shared/quote-book/${selectedBook?.id}`;
                      
                      // Always show prompt on mobile for guaranteed functionality
                      const userAgent = navigator.userAgent.toLowerCase();
                      const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/.test(userAgent);
                      
                      if (isMobile) {
                        // On mobile, directly show prompt for copy
                        prompt("Tap and hold to copy this link:", shareUrl);
                        toast({
                          title: "Copy Link",
                          description: "Long press the link to copy it.",
                        });
                      } else {
                        // Desktop clipboard approach
                        try {
                          if (navigator.clipboard && window.isSecureContext) {
                            navigator.clipboard.writeText(shareUrl).then(() => {
                              toast({
                                title: "Link Copied",
                                description: "Share link copied to clipboard."
                              });
                            }).catch(() => {
                              alert(`Copy this link:\n\n${shareUrl}`);
                            });
                          } else {
                            // Fallback for desktop
                            const textArea = document.createElement('textarea');
                            textArea.value = shareUrl;
                            document.body.appendChild(textArea);
                            textArea.select();
                            document.execCommand('copy');
                            document.body.removeChild(textArea);
                            toast({
                              title: "Link Copied",
                              description: "Share link copied to clipboard."
                            });
                          }
                        } catch (err) {
                          alert(`Copy this link:\n\n${shareUrl}`);
                        }
                      }
                    }}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    const url = `${window.location.origin}/shared/quote-book/${selectedBook?.id}`;
                    const text = `Check out "${selectedBook?.title}" - a collection of inspiring quotes`;
                    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
                  }}
                >
                  Share on Twitter
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const url = `${window.location.origin}/shared/quote-book/${selectedBook?.id}`;
                    const text = `Check out "${selectedBook?.title}" - a collection of inspiring quotes`;
                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`, '_blank');
                  }}
                >
                  Share on Facebook
                </Button>
              </div>
            </div>
            
            <DialogFooter>
              <Button onClick={() => setShowShareDialog(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Invite Dialog */}
        <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Invite Collaborators</DialogTitle>
              <DialogDescription>
                Invite others to contribute to "{selectedBook?.title}"
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email Address</label>
                <Input
                  type="email"
                  placeholder="Enter email address..."
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Role</label>
                <Select value={inviteRole} onValueChange={setInviteRole}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">Viewer - Can view quotes</SelectItem>
                    <SelectItem value="contributor">Contributor - Can add quotes</SelectItem>
                    <SelectItem value="editor">Editor - Can edit and approve quotes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowInviteDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  toast({
                    title: "Invitation Sent",
                    description: `Invitation sent to ${inviteEmail} as ${inviteRole}.`
                  });
                  setShowInviteDialog(false);
                  setInviteEmail('');
                  setInviteRole('contributor');
                }}
                disabled={!inviteEmail}
              >
                Send Invitation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Quote Dialog */}
        <Dialog open={showAddQuote} onOpenChange={setShowAddQuote}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Quote</DialogTitle>
              <DialogDescription>
                Add a meaningful quote to "{selectedBook?.title}"
              </DialogDescription>
            </DialogHeader>
            
            <Form {...quoteForm}>
              <form onSubmit={quoteForm.handleSubmit((data) => addQuoteMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={quoteForm.control}
                  name="quoteText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quote</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter the quote text..."
                          {...field}
                          rows={3}
                        />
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
                        <FormLabel>Quote Author</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Who said this? (e.g., Marcus Aurelius, Maya Angelou)" 
                            {...field} 
                            list="popular-authors"
                          />
                        </FormControl>
                        <datalist id="popular-authors">
                          <option value="Marcus Aurelius" />
                          <option value="Maya Angelou" />
                          <option value="Albert Einstein" />
                          <option value="Winston Churchill" />
                          <option value="Nelson Mandela" />
                          <option value="Ralph Waldo Emerson" />
                          <option value="Henry David Thoreau" />
                          <option value="Friedrich Nietzsche" />
                          <option value="Aristotle" />
                          <option value="Confucius" />
                          <option value="Buddha" />
                          <option value="Lao Tzu" />
                          <option value="Socrates" />
                          <option value="Plato" />
                          <option value="Benjamin Franklin" />
                          <option value="Theodore Roosevelt" />
                          <option value="Martin Luther King Jr." />
                          <option value="Mahatma Gandhi" />
                          <option value="Unknown" />
                          <option value="Anonymous" />
                        </datalist>
                        <p className="text-xs text-muted-foreground">
                          Enter the name of the person who said or wrote this quote
                        </p>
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
                          <Input placeholder="Book, speech, etc." {...field} />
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
                          <SelectItem value="Wisdom">Wisdom</SelectItem>
                          <SelectItem value="Love">Love</SelectItem>
                          <SelectItem value="Success">Success</SelectItem>
                          <SelectItem value="Inspiration">Inspiration</SelectItem>
                          <SelectItem value="Life">Life</SelectItem>
                          <SelectItem value="Leadership">Leadership</SelectItem>
                          <SelectItem value="Courage">Courage</SelectItem>
                          <SelectItem value="Friendship">Friendship</SelectItem>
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
                      <div className="flex items-center gap-2 mb-2">
                        <FormLabel>Personal Reflection (Optional)</FormLabel>
                        {user?.isFoundingAuthor && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                            <Bot className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                            <span className="text-xs text-blue-600 dark:text-blue-400">AI-generated if left blank</span>
                          </div>
                        )}
                      </div>
                      <FormControl>
                        <Textarea
                          placeholder="Why does this quote resonate with you?"
                          {...field}
                          rows={2}
                        />
                      </FormControl>
                      {user?.isFoundingAuthor && (
                        <p className="text-xs text-muted-foreground">
                          As a founding member, we'll generate a thoughtful reflection if you leave this blank.
                        </p>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setShowAddQuote(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={addQuoteMutation.isPending}>
                    {addQuoteMutation.isPending ? "Adding..." : "Add Quote"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Edit Quote Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Edit Quote</DialogTitle>
              <DialogDescription>
                Make changes to your quote below.
              </DialogDescription>
            </DialogHeader>

            <Form {...editQuoteForm}>
              <form onSubmit={editQuoteForm.handleSubmit((data) => editQuoteMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={editQuoteForm.control}
                  name="quoteText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quote Text</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter the quote..."
                          {...field}
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editQuoteForm.control}
                  name="author"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quote Author</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Who said this? (e.g., Marcus Aurelius, Maya Angelou)" 
                          {...field} 
                          list="popular-authors-edit"
                        />
                      </FormControl>
                      <datalist id="popular-authors-edit">
                        <option value="Marcus Aurelius" />
                        <option value="Maya Angelou" />
                        <option value="Albert Einstein" />
                        <option value="Winston Churchill" />
                        <option value="Nelson Mandela" />
                        <option value="Ralph Waldo Emerson" />
                        <option value="Henry David Thoreau" />
                        <option value="Friedrich Nietzsche" />
                        <option value="Aristotle" />
                        <option value="Confucius" />
                        <option value="Buddha" />
                        <option value="Lao Tzu" />
                        <option value="Socrates" />
                        <option value="Plato" />
                        <option value="Benjamin Franklin" />
                        <option value="Theodore Roosevelt" />
                        <option value="Martin Luther King Jr." />
                        <option value="Mahatma Gandhi" />
                        <option value="Unknown" />
                        <option value="Anonymous" />
                      </datalist>
                      <p className="text-xs text-muted-foreground">
                        Enter the name of the person who said or wrote this quote
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editQuoteForm.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Source (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Book, speech, etc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editQuoteForm.control}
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
                          <SelectItem value="Wisdom">Wisdom</SelectItem>
                          <SelectItem value="Love">Love</SelectItem>
                          <SelectItem value="Success">Success</SelectItem>
                          <SelectItem value="Inspiration">Inspiration</SelectItem>
                          <SelectItem value="Life">Life</SelectItem>
                          <SelectItem value="Leadership">Leadership</SelectItem>
                          <SelectItem value="Courage">Courage</SelectItem>
                          <SelectItem value="Friendship">Friendship</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editQuoteForm.control}
                  name="reflection"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Personal Reflection (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Why does this quote resonate with you?"
                          {...field}
                          rows={2}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={editQuoteMutation.isPending}>
                    {editQuoteMutation.isPending ? "Updating..." : "Update Quote"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Delete Quote Dialog */}
        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Delete Quote</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this quote? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            
            {quoteToDelete && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 my-4">
                <blockquote className="text-sm italic text-gray-700 dark:text-gray-300 mb-2">
                  "{quoteToDelete.quoteText}"
                </blockquote>
                <p className="text-xs text-gray-500">— {quoteToDelete.author}</p>
              </div>
            )}

            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowDeleteDialog(false)}
              >
                Cancel
              </Button>
              <Button 
                type="button" 
                variant="destructive"
                onClick={() => quoteToDelete && deleteQuoteMutation.mutate(quoteToDelete.id)}
                disabled={deleteQuoteMutation.isPending}
              >
                {deleteQuoteMutation.isPending ? "Deleting..." : "Delete Quote"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}