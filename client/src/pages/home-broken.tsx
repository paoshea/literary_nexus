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
  Zap,
  Play
} from "lucide-react";
import { UltraDeploymentSafeHeader } from "@/components/ultra-deployment-safe-header";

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
    <div className="min-h-screen glass-bg">
      {/* Safari deployment verification marker */}
      <div style={{ display: 'none' }} data-component="authenticated-home-2025-06-17" data-user-role={user?.platformRole}>
        Safari Home Component Loaded Successfully
      </div>
      
      {/* Main content */}
      <div>
        <div className="max-w-7xl mx-auto px-4 py-4">

            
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
                          <label className="text-sm font-medium">Custom Author *</label>
                          <Input
                            placeholder="Enter author name..."
                            value={quickQuote.customAuthor}
                            onChange={(e) => setQuickQuote(prev => ({ ...prev, customAuthor: e.target.value }))}
                          />
                        </div>
                      )}
                      
                      <div>
                        <label className="text-sm font-medium">Source</label>
                        <Input
                          placeholder="Book, speech, etc. (optional)"
                          value={quickQuote.source}
                          onChange={(e) => setQuickQuote(prev => ({ ...prev, source: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Theme</label>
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
                        <label className="text-sm font-medium">Your Reflection</label>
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
                        className="w-full"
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
              </div>
            </div>
          </section>
        )}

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

          <Card className="glass-card group hover:glass-hover-effect content-reveal swipeable">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <CardHeader className="relative z-10">
              <div className="w-12 h-12 glass-widget bg-gradient-to-br from-cyan-100/80 to-cyan-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4 group-hover:shadow-xl transition-all duration-300">
                <Users className="h-6 w-6 text-cyan-600" />
              </div>
              <CardTitle className="font-display text-xl text-primary-amber mb-2">Community</CardTitle>
              <CardDescription className="font-body text-text-secondary">
                Connect with other writers and readers
              </CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <Link href="/community">
                <Button className="w-full glass-button touch-target font-body font-semibold">Join Community</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Call to Action with Literary Glassmorphic Design */}
        <Card className="glass-card bg-gradient-to-br from-primary-amber/20 to-amber-500/30 mt-12 relative overflow-hidden group">
          <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-amber-100/10 via-transparent to-amber-200/5"></div>
          <CardContent className="p-8 sm:p-12 text-center relative z-10">
            <h3 className="font-display text-3xl sm:text-4xl font-bold mb-6 text-primary-amber drop-shadow-lg">
              Join the Literary Community
            </h3>
            <p className="font-body text-text-primary/90 mb-8 max-w-2xl mx-auto text-lg leading-relaxed">
              Be part of our growing community by contributing to collaborative collections. 
              Share your favorite quotes, and soon your best jokes too!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild className="glass-button touch-target font-body font-semibold shadow-xl">
                <Link href="/community">
                  <Quote className="w-4 h-4 mr-2" />
                  Contribute to Family Book
                </Link>
              </Button>
              <Link href="/community">
                <Button variant="outline" className="glass-button border-primary-amber/50 text-primary-amber hover:bg-primary-amber/10 touch-target font-body font-semibold shadow-lg">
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