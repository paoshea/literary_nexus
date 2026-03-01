import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";
import { 
  BookOpen, 
  Search, 
  Play, 
  Bot, 
  Store, 
  Camera, 
  Quote, 
  Users, 
  BarChart3, 
  Plus, 
  Sparkles,
  Target,
  PenTool,
  MessageCircle,
  Zap,
  Flame,
  BookMarked,
  ChevronRight,
  AlertTriangle
} from "lucide-react";
import { DynamicStreakCelebration } from "@/components/dynamic-streak-celebration";
import { BookClubsStats } from "@/components/book-clubs-stats";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const navigate = (path: string) => setLocation(path);
  
  // Safari-specific deployment verification
  useEffect(() => {
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if (isSafari) {
      console.log('Safari Home component loaded - deployment verification complete');
      // Clear any Safari-specific cache flags
      const url = new URL(window.location.href);
      if (url.searchParams.has('_safari_fix')) {
        url.searchParams.delete('_safari_fix');
        window.history.replaceState({}, '', url.toString());
      }
    }
  }, []);
  
  // Quick Quote state
  const [quickQuoteDialog, setQuickQuoteDialog] = useState(false);
  const [streakCelebration, setStreakCelebration] = useState({ isOpen: false, data: null });
  const [quickQuote, setQuickQuote] = useState({
    quoteText: "",
    author: "",
    customAuthor: "",
    source: "",
    theme: "",
    reflection: ""
  });

  // Check if user is founding member with null safety
  const isFoundingMember = Boolean(user?.isFoundingAuthor || user?.isFoundingReader || user?.lifetimeMembership || user?.foundingMemberNumber);

  // Fetch reading progress for "Continue Reading" section
  const { data: readingProgressData = [] } = useQuery<any[]>({
    queryKey: ['/api/my-reading-progress'],
    enabled: !!user
  });

  // Fetch streak data for streak alert
  const { data: streakData } = useQuery<any>({
    queryKey: ['/api/gamification/streak'],
    enabled: !!user
  });

  // E036: Fetch "What to Read Next" recommendations
  const { data: recommendationsData } = useQuery<any>({
    queryKey: ['/api/recommendations/what-to-read-next'],
    enabled: !!user
  });

  // E035: Community Reading Challenges
  const { data: communityChallenges = [] } = useQuery<any[]>({
    queryKey: ['/api/community-challenges'],
    enabled: true
  });

  // Fetch photo stories for quote books
  const { data: stories, isLoading: storiesLoading } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: !!user
  });

  const quoteBooks = Array.isArray(stories) ? stories.filter((story: any) => story.template === 'quote_book') : [];
  
  // Authors list
  const authors = [
    'Maya Angelou', 'Albert Einstein', 'Steve Jobs', 'Oprah Winfrey', 'Nelson Mandela',
    'Marie Curie', 'Martin Luther King Jr.', 'Gandhi', 'Winston Churchill', 'Theodore Roosevelt',
    'Ralph Waldo Emerson', 'Mark Twain', 'Oscar Wilde', 'Friedrich Nietzsche', 'Aristotle'
  ];

  const handleQuickQuoteSubmit = () => {
    if (!quickQuote.quoteText || !quickQuote.author || (quickQuote.author === "Custom" && !quickQuote.customAuthor)) {
      toast({
        title: "Missing required fields",
        description: "Please fill in quote text and author.",
        variant: "destructive"
      });
      return;
    }
    quickQuoteMutation.mutate(quickQuote);
  };

  const quickQuoteMutation = useMutation({
    mutationFn: async (quoteData: typeof quickQuote) => {
      console.log('🎯 Quick Quote: Starting submission process');
      
      let targetBookId;
      
      if (isFoundingMember) {
        // For founding members, use the shared Family Book (ID 12)
        // First check in local stories, then fall back to the known Family Book ID
        const familyBook = Array.isArray(stories) ? stories.find((story: any) => 
          story.template === 'quote_book' && 
          story.title?.toLowerCase().includes('family')
        ) : null;
        
        if (familyBook) {
          targetBookId = familyBook.id;
          console.log('📚 Using Family Book from stories:', targetBookId);
        } else {
          // Use the known Family Book ID (12) directly for founding members
          targetBookId = 12;
          console.log('📚 Using shared Family Book ID:', targetBookId);
        }
      } else {
        // Regular users: use existing quote book or create new one
        if (quoteBooks && quoteBooks.length > 0) {
          targetBookId = quoteBooks[0].id;
          console.log('📖 Using existing quote book:', targetBookId);
        } else {
          console.log('🆕 Creating new quote book for user');
          const response = await fetch('/api/photo-stories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: 'My Quote Collection',
              template: 'quote_book',
              storyData: { quotes: [] }
            })
          });
          
          if (!response.ok) {
            throw new Error('Failed to create quote book');
          }
          
          const newBook = await response.json();
          targetBookId = newBook.id;
          console.log('✅ New quote book created:', targetBookId);
        }
      }
      
      // Use unified quote submission system
      const { submitQuote } = await import('@/lib/quote-submission');
      
      // Handle custom author selection
      const finalAuthor = quoteData.author === "Custom" ? quoteData.customAuthor : quoteData.author;
      
      return await submitQuote(
        {
          quoteText: quoteData.quoteText,
          author: finalAuthor,
          source: quoteData.source,
          reflection: quoteData.reflection,
          theme: quoteData.theme || 'inspiration',
          tags: []
        },
        {
          bookId: targetBookId,
          user,
          enableAIReflection: !quoteData.reflection || quoteData.reflection.trim() === ''
        }
      );
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      setQuickQuoteDialog(false);
      setQuickQuote({ quoteText: "", author: "", customAuthor: "", source: "", theme: "", reflection: "" });
      
      // Show gamified celebration popup if streak data is available
      if (data.streak) {
        setStreakCelebration({ isOpen: true, data: data.streak });
      } else {
        toast({
          title: "Quote added successfully",
          description: "Your quote has been added to the Family Book of Favorite Quotes."
        });
        
        // Redirect to collaborative collections to view the new quote in Family Book
        setTimeout(() => {
          navigate('/community');
        }, 1000);
      }
    },
    onError: (error) => {
      console.error('Quick quote error:', error);
      
      // Handle authentication errors specially
      if (error.message === 'AUTHENTICATION_REQUIRED') {
        toast({
          title: "Authentication Required",
          description: "Your session has expired. Please log in again to add quotes.",
          variant: "destructive"
        });
        
        // Redirect to login after a short delay
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
        return;
      }
      
      toast({
        title: "Failed to add quote",
        description: error.message || "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const themes = ['inspiration', 'wisdom', 'love', 'courage', 'growth', 'gratitude', 'success', 'friendship', 'family', 'dreams'];

  return (
    <div className="min-h-screen glass-bg">
      {/* Safari deployment verification marker */}
      <div style={{ display: 'none' }} data-component="authenticated-home-2025-06-17" data-user-role={user?.platformRole}>
        Safari Home Component Loaded Successfully
      </div>
      
      {/* Main content */}
      <div>
        <div className="max-w-7xl mx-auto px-4 py-4">

        {/* Quick Quote for Founding Members - Enhanced with Welcome Back Styling */}
        {user && isFoundingMember && !storiesLoading && (
          <section className="py-8 px-4 relative overflow-hidden mb-8">
            <div className="absolute inset-0 glass-bg opacity-60"></div>
            <div className="max-w-4xl mx-auto relative z-10 text-center">
              <div className="space-y-6">
                <div className="space-y-3">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-gray-900 dark:text-gray-100 leading-tight">
                    <span className="bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">Quick Quote</span>
                  </h1>
                  <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto">
                    Founding Member Feature - Add inspiring quotes to your collaborative collection
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Dialog open={quickQuoteDialog} onOpenChange={setQuickQuoteDialog}>
                    <DialogTrigger asChild>
                      <Button 
                        size="lg" 
                        className="glass-button text-lg px-8 py-4 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white border-0 shadow-lg font-semibold drop-shadow-sm"
                      >
                        <Plus className="mr-2 w-5 h-5" />
                        Add Quick Quote
                        <Sparkles className="ml-2 w-5 h-5" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto mx-4 bg-white/10 dark:bg-gray-900/10 backdrop-blur-md border border-white/20 dark:border-gray-700/30">
                    <DialogHeader>
                      <DialogTitle>Add Quick Quote</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pb-4">
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Quote Text *</label>
                        <Textarea
                          placeholder="Enter the quote..."
                          value={quickQuote.quoteText}
                          onChange={(e) => setQuickQuote(prev => ({ ...prev, quoteText: e.target.value }))}
                          className="min-h-20"
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Author *</label>
                        <Select
                          value={quickQuote.author}
                          onValueChange={(value) => setQuickQuote(prev => ({ ...prev, author: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select or type author name" />
                          </SelectTrigger>
                          <SelectContent>
                            {authors.map((author) => (
                              <SelectItem key={author} value={author}>
                                {author}
                              </SelectItem>
                            ))}
                            <SelectItem value="Custom">Custom Author</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {quickQuote.author === "Custom" && (
                        <div>
                          <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Custom Author *</label>
                          <Input
                            placeholder="Enter author name..."
                            value={quickQuote.customAuthor}
                            onChange={(e) => setQuickQuote(prev => ({ ...prev, customAuthor: e.target.value }))}
                          />
                        </div>
                      )}
                      
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Source</label>
                        <Input
                          placeholder="Book, speech, etc. (optional)"
                          value={quickQuote.source}
                          onChange={(e) => setQuickQuote(prev => ({ ...prev, source: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Theme</label>
                        <Select
                          value={quickQuote.theme}
                          onValueChange={(value) => setQuickQuote(prev => ({ ...prev, theme: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a theme (optional)" />
                          </SelectTrigger>
                          <SelectContent>
                            {themes.map((theme) => (
                              <SelectItem key={theme} value={theme}>
                                {theme.charAt(0).toUpperCase() + theme.slice(1)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Your Reflection</label>
                        <Textarea
                          placeholder="Why does this quote inspire you? (Leave blank for Nexus One AI reflection)"
                          value={quickQuote.reflection}
                          onChange={(e) => setQuickQuote(prev => ({ ...prev, reflection: e.target.value }))}
                          className="min-h-20"
                        />
                      </div>
                      
                      <Button 
                        onClick={handleQuickQuoteSubmit} 
                        disabled={!quickQuote.quoteText || !quickQuote.author || (quickQuote.author === "Custom" && !quickQuote.customAuthor) || quickQuoteMutation.isPending}
                        className="w-full glass-button bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg font-semibold backdrop-blur-sm"
                      >
                        {quickQuoteMutation.isPending ? "Adding..." : "Add Quote"}
                      </Button>
                      
                      <div className="text-xs text-gray-500">
                        <p>
                          {isFoundingMember 
                            ? "Will be added to the Family Book of Favorite Quotes"
                            : quoteBooks && quoteBooks.length > 0 
                              ? `Will be added to "${quoteBooks[0].title}"`
                              : "Will create a new quote collection for you"
                          }
                        </p>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
                
                {/* Connect Quick Access */}
                <Link href="/connect">
                  <Button 
                    size="lg" 
                    className="glass-button text-lg px-8 py-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white border-0 shadow-lg font-semibold drop-shadow-sm"
                  >
                    <MessageCircle className="mr-2 w-5 h-5" />
                    Quick Connect
                    <Zap className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </div>
            </div>
          </section>
        )}
        </div>

        {/* Welcome Hero Section - Matching Landing Page Style */}
        <section className="py-12 px-4 relative overflow-hidden mb-8">
          <div className="absolute inset-0 glass-bg opacity-60"></div>
          <div className="max-w-4xl mx-auto relative z-10 text-center">
            {user ? (
              <div className="space-y-6">
                <div className="space-y-3">
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-900 dark:text-gray-100 leading-tight">
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Welcome back!</span>
                  </h1>
                  <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto">
                    Continue your literary journey with AI-powered tools, collaborative features, and personalized insights.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" className="glass-button text-lg px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg font-semibold drop-shadow-sm" asChild>
                    <Link href="/dashboard" className="text-white font-semibold drop-shadow-sm">
                      <BookOpen className="mr-2 w-5 h-5" />
                      Go to Dashboard
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="glass-button text-lg px-8 py-4 border-gray-300/50 hover:border-blue-600 hover:text-blue-600 backdrop-blur-md shadow-lg font-semibold bg-white/20" asChild>
                    <Link href="/books" className="font-semibold">
                      <Search className="mr-2 w-5 h-5" />
                      Explore Library
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-gray-900 dark:text-gray-100 leading-tight">
                  Welcome to <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">BookBridge</span>
                </h1>
                <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl mx-auto">
                  Sign in to access your personalized writing and reading experience with AI assistance.
                </p>
                <Button size="lg" className="glass-button text-lg px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg font-semibold drop-shadow-sm" asChild>
                  <Link href="/onboarding-showcase" className="text-white font-semibold drop-shadow-sm">
                    <Play className="mr-2 w-5 h-5" />
                    Explore Demo
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Personalized section: streak alert + continue reading */}
        {user && (streakData || readingProgressData.length > 0) && (
          <section className="mb-8 space-y-4">
            {/* Streak Alert */}
            {streakData && (streakData.currentStreak > 0 || streakData.readingStreak > 0) && (
              <div className="flex items-center gap-3 rounded-xl border border-orange-200 dark:border-orange-800 bg-orange-50/80 dark:bg-orange-900/20 px-4 py-3">
                <Flame className="w-5 h-5 text-orange-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-orange-800 dark:text-orange-200">
                    {streakData.currentStreak > 0 && `${streakData.currentStreak}-day writing streak`}
                    {streakData.currentStreak > 0 && streakData.readingStreak > 0 && ' · '}
                    {streakData.readingStreak > 0 && `${streakData.readingStreak}-day reading streak`}
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-300">{streakData.celebrationMessage}</p>
                </div>
                <Link href="/author-gamification">
                  <Button size="sm" variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-100 shrink-0">
                    View <ChevronRight className="w-3 h-3 ml-1" />
                  </Button>
                </Link>
              </div>
            )}

            {/* Continue Reading */}
            {readingProgressData.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-blue-600" />
                  Continue Reading
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {readingProgressData.slice(0, 3).map((item: any) => (
                    <Card key={item.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 min-w-0 pr-2">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                              {item.book?.title || 'Untitled Book'}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Chapter {item.currentChapter || 1} of {item.totalChapters || '?'}
                            </p>
                          </div>
                          <BookOpen className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        </div>
                        <Progress value={item.progressPercentage || 0} className="h-1.5 mb-3" />
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">{Math.round(item.progressPercentage || 0)}% complete</span>
                          <Link href={`/books/${item.bookId}/read`}>
                            <Button size="sm" className="h-7 text-xs px-3">Continue</Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* What to Read Next — E036 */}
        {user && recommendationsData?.recommendations?.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              What to Read Next
              {recommendationsData.basedOn?.length > 0 && (
                <span className="text-xs font-normal text-gray-500 ml-1">based on your reading history</span>
              )}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendationsData.recommendations.slice(0, 3).map((book: any) => (
                <Card key={book.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-10 h-14 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/40 dark:to-pink-900/40 rounded flex items-center justify-center shrink-0">
                        {book.coverImageUrl ? (
                          <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover rounded" />
                        ) : (
                          <BookOpen className="w-5 h-5 text-purple-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 line-clamp-2">{book.title}</h3>
                        <p className="text-xs text-gray-500">{book.authorName}</p>
                        <p className="text-xs text-purple-600 dark:text-purple-400 mt-0.5">{book.reason}</p>
                      </div>
                    </div>
                    <Link href={`/books/${book.id}`}>
                      <Button size="sm" variant="outline" className="w-full h-7 text-xs">Read Now</Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-3 text-right">
              <Link href="/discover">
                <Button variant="link" size="sm" className="text-xs text-gray-500 hover:text-purple-600">
                  See more recommendations <ChevronRight className="w-3 h-3 ml-0.5" />
                </Button>
              </Link>
            </div>
          </section>
        )}

        {/* Community Reading Challenges — E035 */}
        {communityChallenges.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-500" />
              Community Reading Challenges
              <span className="text-xs font-normal text-gray-500 ml-1">{communityChallenges.length} active this month</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {communityChallenges.slice(0, 4).map((challenge: any) => {
                const endDate = new Date(challenge.end_date);
                const daysLeft = Math.max(0, Math.ceil((endDate.getTime() - Date.now()) / 86400000));
                return (
                  <Card key={challenge.id} className="hover:shadow-md transition-shadow border-l-4 border-l-orange-400">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between mb-1.5">
                        <span className="text-xl">{challenge.badge_icon || "📚"}</span>
                        <span className="text-xs text-gray-400">{daysLeft}d left</span>
                      </div>
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 line-clamp-1">{challenge.title}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-2">{challenge.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">{challenge.participant_count || 0} readers</span>
                        <Link href="/writing-challenges">
                          <Button size="sm" variant="outline" className="h-6 text-xs px-2">Join</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Enhanced Feature Cards with Literary Glassmorphic Design */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-amber-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-widget bg-gradient-to-br from-amber-100/80 to-amber-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                <Bot className="h-6 w-6 text-amber-600" />
              </div>
              <CardTitle className="font-display text-xl text-primary-amber mb-2">Create</CardTitle>
              <CardDescription className="font-body text-text-secondary">
                Write and manage your books with AI assistance
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/create-book">
                <Button className="w-full glass-button touch-target font-body font-semibold">Start Creating</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-widget bg-gradient-to-br from-emerald-100/80 to-emerald-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                <BookOpen className="h-6 w-6 text-emerald-600" />
              </div>
              <CardTitle className="font-display text-xl text-primary-amber mb-2">Library</CardTitle>
              <CardDescription className="font-body text-text-secondary">
                Enhanced reading experience with progress tracking
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/books">
                <Button className="w-full glass-button touch-target font-body font-semibold">Start Reading</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-widget bg-gradient-to-br from-purple-100/80 to-purple-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                <Store className="h-6 w-6 text-purple-600" />
              </div>
              <CardTitle className="font-display text-xl text-primary-amber mb-2">Marketplace</CardTitle>
              <CardDescription className="font-body text-text-secondary">
                Publish and monetize your books
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/self-publishing-marketplace">
                <Button className="w-full glass-button touch-target font-body font-semibold">Browse Marketplace</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-rose-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-widget bg-gradient-to-br from-rose-100/80 to-rose-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                <Camera className="h-6 w-6 text-rose-600" />
              </div>
              <CardTitle className="font-display text-xl text-primary-amber mb-2">Photo Story Book</CardTitle>
              <CardDescription className="font-body text-text-secondary">
                Create multimedia story experiences
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/photo-story-creation">
                <Button className="w-full glass-button touch-target font-body font-semibold">Create Photo Story</Button>
              </Link>
            </CardContent>
          </Card>

          {/* Bullet Journal Quick Access Card */}
          {user && (
            <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
              <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <CardHeader className="relative z-10">
                <div className="w-12 h-12 glass-widget bg-gradient-to-br from-blue-100/80 to-blue-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle className="font-display text-xl text-primary-amber mb-2">Bullet Journal</CardTitle>
                <CardDescription className="font-body text-text-secondary">
                  Track goals, entries, and get AI-powered prompts
                </CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
                <Link href="/bullet-journal">
                  <Button className="w-full glass-button touch-target font-body font-semibold">Open Journal</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-amber-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-widget bg-gradient-to-br from-amber-200/80 to-amber-300/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                <Quote className="h-6 w-6 text-amber-700" />
              </div>
              <CardTitle className="font-display text-xl text-primary-amber mb-2">Quote Collection</CardTitle>
              <CardDescription className="font-body text-text-secondary">
                Capture and organize inspiring quotes
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/quote-books">
                <Button className="w-full glass-button touch-target font-body font-semibold">View Collections</Button>
              </Link>
            </CardContent>
          </Card>

          {/* Book Clubs Quick Access */}
          {user && (
            <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
              <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <CardHeader className="relative z-10">
                <div className="w-12 h-12 glass-widget bg-gradient-to-br from-indigo-100/80 to-indigo-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                  <Users className="h-6 w-6 text-indigo-600" />
                </div>
                <CardTitle className="font-display text-xl text-primary-amber mb-2">Book Clubs</CardTitle>
                <CardDescription className="font-body text-text-secondary">
                  Join reading communities and discuss books
                </CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
                <Link href="/book-clubs">
                  <Button className="w-full glass-button touch-target font-body font-semibold">Explore Clubs</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* AI Writing Assistant Quick Access */}
          {user && (
            <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
              <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-purple-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <CardHeader className="relative z-10">
                <div className="w-12 h-12 glass-widget bg-gradient-to-br from-purple-100/80 to-purple-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                  <PenTool className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle className="font-display text-xl text-primary-amber mb-2">AI Writing Assistant</CardTitle>
                <CardDescription className="font-body text-text-secondary">
                  Get AI-powered writing help and suggestions
                </CardDescription>
              </CardHeader>
              <CardContent className="relative z-10">
                <Link href="/ai-writing-assistant">
                  <Button className="w-full glass-button touch-target font-body font-semibold">Start Writing</Button>
                </Link>
              </CardContent>
            </Card>
          )}

          <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-widget bg-gradient-to-br from-cyan-100/80 to-cyan-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                <BarChart3 className="h-6 w-6 text-cyan-600" />
              </div>
              <CardTitle className="font-display text-xl text-primary-amber mb-2">Analytics</CardTitle>
              <CardDescription className="font-body text-text-secondary">
                Track your reading and writing progress
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/analytics-dashboard">
                <Button className="w-full glass-button touch-target font-body font-semibold">View Analytics</Button>
              </Link>
            </CardContent>
          </Card>

          {/* Book Clubs Dynamic Stats - Database-Driven */}
          <div className="lg:col-span-2 xl:col-span-1">
            <BookClubsStats />
          </div>
        </div>
        
        {/* Celebration Modal */}
        {streakCelebration.data && (
          <DynamicStreakCelebration 
            isOpen={streakCelebration.isOpen}
            onClose={() => setStreakCelebration({ isOpen: false, data: null })}
            streakData={streakCelebration.data}
          />
        )}
      </div>
    </div>
  );
}