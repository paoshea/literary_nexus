import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


import { FeaturedTemplateBadge } from "@/components/FeaturedTemplateBadge";
import { StreakCelebration } from "@/components/streak-celebration";
import WorkingAITags from "@/components/working-ai-tags";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Users, 
  MessageCircle, 
  Search, 
  Calendar, 
  TrendingUp, 
  Bot, 
  Store,
  Camera,
  Quote,
  ArrowRight,
  Plus,
  Sparkles,
  Bell,
  User,
  Menu,
  PenTool,
  Heart,
  Star,
  Zap
} from "lucide-react";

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

  // Fetch all accessible photo stories (including Family Book for founding members)
  const { data: allStories, isLoading: storiesLoading, error: storiesError } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: Boolean(user),
    staleTime: 30000, // 30 second cache for external browsers
    retry: (failureCount, error) => {
      // Don't retry on 401 errors, but retry on network errors
      return failureCount < 3 && error.message !== 'Unauthorized';
    }
  });

  // Extract quote books from all stories - ensure safe access with better error handling
  const quoteBooks = React.useMemo(() => {
    if (!allStories || !Array.isArray(allStories)) {
      console.log('⚠️ No stories data available or invalid format');
      return [];
    }
    
    const books = allStories.filter((story: any) => {
      return story && 
             typeof story === 'object' && 
             story.template === 'quote_book' &&
             story.id &&
             story.title;
    });
    
    console.log('📚 Available quote books:', books.length, books.map(b => ({ id: b.id, title: b.title })));
    return books;
  }, [allStories]);

  // Quick quote submission mutation using unified system
  const quickQuoteMutation = useMutation({
    mutationFn: async (quoteData: typeof quickQuote) => {
      console.log('🚀 Starting quick quote submission for founding member:', quoteData);
      let targetBookId = null;
      
      // For founding members, always target the collaborative Family Book of Favorite Quotes
      if (isFoundingMember) {
        // Find Family Book by title first, then fallback to ID 12
        const familyBook = quoteBooks?.find((book: any) => 
          book.title === "Family Book of Favorite Quotes" ||
          book.storyData?.settings?.isCollaborative === true ||
          book.id === 12
        );
        
        if (familyBook) {
          targetBookId = familyBook.id;
          console.log('✅ Family Book found with ID:', targetBookId, 'and', familyBook.storyData?.quotes?.length || 0, 'existing quotes');
        } else {
          // If Family Book doesn't exist, create it
          console.log('📝 Family Book not found, creating collaborative Family Book...');
          try {
            const response = await fetch('/api/photo-stories', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              credentials: 'include',
              body: JSON.stringify({
                title: "Family Book of Favorite Quotes",
                description: "A collaborative collection of favorite quotes from founding members",
                template: "quote_book",
                storyData: {
                  quotes: [],
                  settings: {
                    isCollaborative: true,
                    theme: 'inspiration',
                    aiEnabled: true,
                    publicViewEnabled: true
                  }
                }
              })
            });
            
            if (!response.ok) {
              throw new Error(`Failed to create Family Book: ${response.status}`);
            }
            
            const newBookData = await response.json();
            targetBookId = newBookData.id;
            console.log('✅ Created new Family Book with ID:', targetBookId);
          } catch (error) {
            console.error('❌ Failed to create Family Book:', error);
            throw new Error('Unable to access or create Family Book. Please try again.');
          }
        }
      } else {
        // For non-founding members, use their own quote books
        if (quoteBooks && quoteBooks.length > 0) {
          targetBookId = quoteBooks[0].id;
          console.log('📚 Using existing quote book:', targetBookId);
        } else {
          console.log('📝 Creating new quote book...');
          // Create a default quote book if none exists
          const response = await fetch('/api/photo-stories', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
              title: "My Quote Collection",
              description: "A collection of meaningful quotes",
              template: 'quote_book',
              storyData: { 
                quotes: [],
                settings: {
                  theme: 'inspiration',
                  aiEnabled: true,
                  publicViewEnabled: false
                }
              }
            })
          });
          
          if (!response.ok) {
            throw new Error(`Failed to create quote book: ${response.status}`);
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
      
      const result = await submitQuote(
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
      
      if (!result.success) {
        console.error('❌ Quick Quote submission failed:', result.error);
        console.error('❌ Detailed error info:', {
          error: result.error,
          targetBookId: targetBookId,
          user: user,
          enableAIReflection: true,
          quoteData: {
            quoteText: quoteData.quoteText,
            author: finalAuthor,
            source: quoteData.source,
            reflection: quoteData.reflection,
            theme: quoteData.theme || 'inspiration'
          }
        });
        throw new Error(result.error || 'Failed to submit quick quote');
      }
      
      return result.quote;
    },
    onMutate: async (quoteData) => {
      const startTime = performance.now();
      console.log(`⏱️ Quick Quote: Starting optimistic update at ${startTime}ms`);
      
      // Use unified optimistic quote creation
      const { createOptimisticQuote } = await import('@/lib/quote-submission');
      
      // Cancel outgoing refetches to avoid overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: ['/api/photo-stories'] });
      
      // Snapshot previous value for rollback
      const previousData = queryClient.getQueryData(['/api/photo-stories']);
      
      // Create optimistic quote entry using unified system
      const optimisticQuote = createOptimisticQuote({
        quoteText: quoteData.quoteText,
        author: quoteData.author,
        source: quoteData.source,
        reflection: quoteData.reflection,
        theme: quoteData.theme || 'inspiration',
        tags: []
      }, user);
      
      // Optimistically update cache for immediate display
      queryClient.setQueryData(['/api/photo-stories'], (old: any) => {
        if (!old || !Array.isArray(old)) return old;
        
        return old.map((book: any) => {
          if (book.template === 'quote_book') {
            const existingQuotes = book.storyData?.quotes || [];
            return {
              ...book,
              storyData: {
                ...book.storyData,
                quotes: [...existingQuotes, optimisticQuote]
              }
            };
          }
          return book;
        });
      });
      
      const endTime = performance.now();
      console.log(`✅ Quick Quote: Optimistic update completed in ${(endTime - startTime).toFixed(2)}ms`);
      
      return { previousData, startTime };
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
    onError: (error, newQuote, context) => {
      // Rollback optimistic update on error
      if (context?.previousData) {
        queryClient.setQueryData(['/api/photo-stories'], context.previousData);
      }
      
      console.error('Quick quote error:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
        toString: error.toString()
      });
      toast({
        title: "Failed to add quote",
        description: error.message || "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const themes = ['inspiration', 'wisdom', 'love', 'courage', 'growth', 'gratitude', 'success', 'friendship', 'family', 'dreams'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Safari deployment verification marker */}
      <div style={{ display: 'none' }} data-component="authenticated-home-2025-06-17" data-user-role={user?.platformRole}>
        Safari Home Component Loaded Successfully
      </div>
      
      {/* Main content - optimized spacing for mobile header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 pt-20 lg:pt-16">
        <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Quick Quote for Founding Members - Glassmorphic Design */}
        {user && isFoundingMember && !storiesLoading && (
          <div className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg relative overflow-hidden mb-8">
            {/* Elegant gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-amber-100/30 via-orange-50/20 to-yellow-100/30 dark:from-amber-900/15 dark:via-orange-900/10 dark:to-yellow-900/15 pointer-events-none"></div>
            <div className="relative z-10 p-6">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="w-12 h-12 glass-card bg-amber-100/80 dark:bg-amber-900/80 rounded-xl backdrop-blur-sm shadow-lg flex items-center justify-center">
                <Quote className="w-6 h-6 text-amber-700 dark:text-amber-300" />
              </div>
              <div className="text-center">
                <h3 className="font-semibold text-amber-900 dark:text-amber-100">Quick Quote</h3>
                <p className="text-xs text-amber-700 dark:text-amber-300">Founding Member Feature</p>
              </div>
            </div>
            
            <Dialog open={quickQuoteDialog} onOpenChange={setQuickQuoteDialog}>
              <DialogTrigger asChild>
                <Button 
                  size="lg" 
                  className="w-full glass-button bg-gradient-to-r from-amber-500/90 to-orange-500/90 hover:from-amber-600/95 hover:to-orange-600/95 text-white shadow-xl border border-white/30 backdrop-blur-sm font-semibold text-lg py-6 rounded-xl transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Plus className="w-5 h-5 mr-3" />
                  Add Quick Quote
                  <Sparkles className="w-5 h-5 ml-3" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto mx-4">
                <DialogHeader>
                  <DialogTitle>Add Quick Quote</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pb-4">
                  <div>
                    <label className="text-sm font-medium">Quote Text *</label>
                    <Textarea
                      placeholder="Enter the quote..."
                      value={quickQuote.quoteText}
                      onChange={(e) => setQuickQuote(prev => ({ ...prev, quoteText: e.target.value }))}
                      className="min-h-20"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Author *</label>
                    <Select
                      value={quickQuote.author}
                      onValueChange={(value) => setQuickQuote(prev => ({ ...prev, author: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select or type author name" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Anonymous">Anonymous</SelectItem>
                        <SelectItem value="Unknown">Unknown</SelectItem>
                        <SelectItem value="Ancient Proverb">Ancient Proverb</SelectItem>
                        <SelectItem value="Traditional Saying">Traditional Saying</SelectItem>
                        <SelectItem value="Folk Wisdom">Folk Wisdom</SelectItem>
                        <SelectItem value="Chinese Proverb">Chinese Proverb</SelectItem>
                        <SelectItem value="African Proverb">African Proverb</SelectItem>
                        <SelectItem value="Latin Saying">Latin Saying</SelectItem>
                        <SelectItem value="Custom">Custom (type below)</SelectItem>
                      </SelectContent>
                    </Select>
                    {quickQuote.author === "Custom" && (
                      <Input
                        placeholder="Enter custom author name"
                        value={quickQuote.customAuthor || ""}
                        onChange={(e) => setQuickQuote(prev => ({ ...prev, customAuthor: e.target.value }))}
                        className="mt-2"
                      />
                    )}
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Source</label>
                    <Input
                      placeholder="Book, speech, interview, etc. (optional)"
                      value={quickQuote.source || ''}
                      onChange={(e) => setQuickQuote(prev => ({ ...prev, source: e.target.value }))}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Where is this quote from?
                    </p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">Theme</label>
                    <Select value={quickQuote.theme} onValueChange={(value) => setQuickQuote(prev => ({ ...prev, theme: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a theme" />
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

                  {/* AI Tag Suggestions - Only trigger on quote text input */}
                  {quickQuote.quoteText?.length > 5 && (
                    <div className="mt-2">
                      <WorkingAITags
                        contentType="quote"
                        contentId={0}
                        text={quickQuote.quoteText || ''}
                        currentTags={[]}
                        onTagsAccepted={(tags: string[]) => {
                          console.log('AI tags accepted from dialog:', tags);
                        }}
                        autoSaveMode={false}
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <label className="text-sm font-medium">Personal Reflection (Optional)</label>
                      <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                        <Bot className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                        <span className="text-xs text-blue-600 dark:text-blue-400">Nexus One assisted if left blank</span>
                      </div>
                    </div>
                    <Textarea
                      placeholder="What does this quote mean to you? (optional)"
                      value={quickQuote.reflection}
                      onChange={(e) => setQuickQuote(prev => ({ ...prev, reflection: e.target.value }))}
                      className="min-h-16 text-sm"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Share your thoughts about why this quote resonates with you. As a founding member, Nexus One will craft a thoughtful reflection if you leave this blank.
                    </p>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button 
                      onClick={() => quickQuoteMutation.mutate(quickQuote)}
                      disabled={!quickQuote.quoteText || !quickQuote.author || (quickQuote.author === "Custom" && !quickQuote.customAuthor) || quickQuoteMutation.isPending}
                      className="flex-1"
                    >
                      {quickQuoteMutation.isPending ? "Adding..." : "Add Quote"}
                    </Button>
                    <Button variant="outline" onClick={() => setQuickQuoteDialog(false)}>
                      Cancel
                    </Button>
                  </div>
                  
                  <p className="text-xs text-muted-foreground text-center">
                    {isFoundingMember 
                      ? "Will be added to the Family Book of Favorite Quotes"
                      : quoteBooks && quoteBooks.length > 0 
                        ? `Will be added to "${quoteBooks[0].title}"`
                        : "Will create a new quote collection for you"
                    }
                  </p>
                </div>
              </DialogContent>
            </Dialog>
            </div>
          </div>
        )}

        {/* Transform Your Reading Experience - Glassmorphic Hero */}
        <div className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg p-6 md:p-8 text-center mb-8 md:mb-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-100/30 via-indigo-50/20 to-purple-100/30 dark:from-blue-900/15 dark:via-indigo-900/10 dark:to-purple-900/15 pointer-events-none"></div>
          <div className="relative z-10">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 md:mb-6">
            Transform How Your Work is Shared, Understood, and Impactful
          </h2>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 mb-6 md:mb-8 max-w-3xl mx-auto px-2">
            BookBridge empowers authors and publishers to go beyond static pages by turning books into interactive, evolving experiences. Build lasting connections with your readers through real-time engagement, reader reflections, and collaborative annotations. Whether you're self-publishing or managing a catalog, BookBridge helps you create vibrant knowledge communities around your work — where ideas grow, evolve, and inspire action.
          </p>
          
          {user ? (
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center">
              <Link href="/books">
                <Button size="lg" className="w-full sm:w-auto">
                  My Books
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center">
              <Button size="lg" onClick={() => window.location.href = "/auth/login"} className="w-full sm:w-auto">
                Join BookBridge Today
              </Button>
              <Link href="/search">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Explore Without Account
                </Button>
              </Link>
            </div>
          )}
          </div>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-8 md:mb-12">
          
          {user ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto">
                    Go to My Dashboard
                  </Button>
                </Link>
                <Link href="/search">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Explore Books
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/login">
                <Button size="lg" className="w-full sm:w-auto">
                  Login to Get Started
                </Button>
              </Link>
              <Link href="/search">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Browse as Guest
                </Button>
              </Link>
            </div>
          )}
        </div>





        {/* Feature Cards - Glassmorphic Design */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-100/20 via-indigo-50/15 to-purple-100/20 dark:from-blue-900/10 dark:via-indigo-900/8 dark:to-purple-900/10 pointer-events-none"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-card bg-blue-100/80 dark:bg-blue-900/80 rounded-xl backdrop-blur-sm shadow-lg flex items-center justify-center mb-3">
                <Bot className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Create</CardTitle>
              <CardDescription className="text-gray-700 dark:text-gray-300">
                Write and manage your books with AI assistance
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/create-book">
                <Button variant="ghost" className="w-full glass-button bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 font-medium">Start Creating</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-100/20 via-green-50/15 to-teal-100/20 dark:from-emerald-900/10 dark:via-green-900/8 dark:to-teal-900/10 pointer-events-none"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-card bg-emerald-100/80 dark:bg-emerald-900/80 rounded-xl backdrop-blur-sm shadow-lg flex items-center justify-center mb-3">
                <BookOpen className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Library</CardTitle>
              <CardDescription className="text-gray-700 dark:text-gray-300">
                Enhanced reading experience with progress tracking
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/books">
                <Button variant="ghost" className="w-full glass-button bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 font-medium">Start Reading</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-100/20 via-violet-50/15 to-indigo-100/20 dark:from-purple-900/10 dark:via-violet-900/8 dark:to-indigo-900/10 pointer-events-none"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-card bg-purple-100/80 dark:bg-purple-900/80 rounded-xl backdrop-blur-sm shadow-lg flex items-center justify-center mb-3">
                <Store className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Marketplace</CardTitle>
              <CardDescription className="text-gray-700 dark:text-gray-300">
                Publish and monetize your books
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/self-publishing-marketplace">
                <Button variant="ghost" className="w-full glass-button bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 font-medium">Browse Marketplace</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-100/20 via-pink-50/15 to-red-100/20 dark:from-rose-900/10 dark:via-pink-900/8 dark:to-red-900/10 pointer-events-none"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-card bg-rose-100/80 dark:bg-rose-900/80 rounded-xl backdrop-blur-sm shadow-lg flex items-center justify-center mb-3">
                <Camera className="h-6 w-6 text-rose-600 dark:text-rose-400" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Photo Story Book</CardTitle>
              <CardDescription className="text-gray-700 dark:text-gray-300">
                Create multimedia story experiences
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/photo-story-creation">
                <Button variant="ghost" className="w-full glass-button bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 font-medium">Create Photo Story</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-100/20 via-yellow-50/15 to-orange-100/20 dark:from-amber-900/10 dark:via-yellow-900/8 dark:to-orange-900/10 pointer-events-none"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-card bg-amber-100/80 dark:bg-amber-900/80 rounded-xl backdrop-blur-sm shadow-lg flex items-center justify-center mb-3">
                <Quote className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Quote Collection</CardTitle>
              <CardDescription className="text-gray-700 dark:text-gray-300">
                Capture and organize inspiring quotes
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/quote-books">
                <Button variant="ghost" className="w-full glass-button bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 font-medium">View Collections</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-100/20 via-sky-50/15 to-blue-100/20 dark:from-cyan-900/10 dark:via-sky-900/8 dark:to-blue-900/10 pointer-events-none"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-card bg-cyan-100/80 dark:bg-cyan-900/80 rounded-xl backdrop-blur-sm shadow-lg flex items-center justify-center mb-3">
                <Users className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
              </div>
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Community</CardTitle>
              <CardDescription className="text-gray-700 dark:text-gray-300">
                Connect with other writers and readers
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/community">
                <Button variant="ghost" className="w-full glass-button bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 font-medium">Join Community</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center mb-2">
                <Users className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <CardTitle>Community</CardTitle>
              <CardDescription>
                Connect and collaborate with other writers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/community-forum">
                <Button variant="ghost" className="w-full">Join Community</Button>
              </Link>
            </CardContent>
          </Card>



          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center mb-2">
                <Search className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <CardTitle>Dashboard & Settings</CardTitle>
              <CardDescription>
                Manage notifications, search, and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/notifications">
                <Button variant="ghost" className="w-full">Manage Settings</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action - Join the Collaboration with Enhanced Accessibility */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white mt-12 glass-card relative overflow-hidden">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
          <CardContent className="p-8 text-center relative z-10">
            <h3 className="text-2xl font-bold mb-4 text-white drop-shadow-lg">Join the Collaboration</h3>
            <p className="text-white/95 mb-6 max-w-2xl mx-auto drop-shadow-md font-medium">
              Be part of our growing community by contributing to collaborative collections. 
              Share your favorite quotes, and soon your best jokes too!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="secondary" asChild className="bg-white/90 text-gray-900 hover:bg-white font-semibold shadow-lg">
                <Link href="/community">
                  <Quote className="w-4 h-4 mr-2" />
                  Contribute to Family Book
                </Link>
              </Button>
              <Link href="/community">
                <Button variant="outline" className="border-white/80 text-white hover:bg-white/10 hover:text-white bg-white/5 backdrop-blur-sm font-semibold shadow-lg">
                  <Star className="w-4 h-4 mr-2" />
                  Explore Collections
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        </div>
      </div>

      {/* Gamified Streak Celebration Popup */}
      {streakCelebration.data && (
        <StreakCelebration 
          isOpen={streakCelebration.isOpen}
          onClose={() => {
            setStreakCelebration({ isOpen: false, data: null });
            // Redirect to collaborative collections after celebration
            setTimeout(() => {
              navigate('/community');
            }, 500);
          }}
          streakData={streakCelebration.data}
        />
      )}
    </div>
  );
}