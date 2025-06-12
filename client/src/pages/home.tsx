import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { FeaturedTemplateBadge } from "@/components/FeaturedTemplateBadge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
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
  X,
  PenTool,
  ChevronDown,
  ChevronRight,
  Edit3,
  Library,
  BarChart3,
  Trophy,
  Heart,
  Star,
  MessageSquare,
  Zap
} from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  // Navigation sections configuration
  const navigationSections = [
    {
      id: 'writing',
      title: 'Writing',
      icon: Edit3,
      description: 'Create and manage your stories',
      subItems: [
        { 
          href: '/writing', 
          label: 'My Stories', 
          icon: Library, 
          description: 'View all your stories'
        },
        { 
          href: '/writing/new-story', 
          label: 'New Story', 
          icon: PenTool, 
          description: 'Start writing a new story'
        },
        { 
          href: '/collaborative-quote-book-working', 
          label: 'Quote Books', 
          icon: BookOpen, 
          description: 'Collaborative quote collections'
        },
        { 
          href: '/writing/ai-assistant', 
          label: 'AI Assistant', 
          icon: Zap, 
          description: 'Get writing help from AI'
        }
      ]
    },
    {
      id: 'reading',
      title: 'Reading',
      icon: BookOpen,
      description: 'Discover and engage with content',
      subItems: [
        { 
          href: '/reading', 
          label: 'Library', 
          icon: Library, 
          description: 'Browse available books'
        },
        { 
          href: '/reading/recommendations', 
          label: 'Recommendations', 
          icon: Star, 
          description: 'Personalized suggestions'
        },
        { 
          href: '/reading/bookmarks', 
          label: 'Bookmarks', 
          icon: Heart, 
          description: 'Your saved content'
        }
      ]
    },
    {
      id: 'community',
      title: 'Community',
      icon: Users,
      description: 'Connect with other writers and readers',
      subItems: [
        { 
          href: '/community', 
          label: 'Discussions', 
          icon: MessageSquare, 
          description: 'Join conversations'
        },
        { 
          href: '/community/challenges', 
          label: 'Challenges', 
          icon: Trophy, 
          description: 'Writing challenges'
        },
        { 
          href: '/community/events', 
          label: 'Events', 
          icon: Calendar, 
          description: 'Upcoming events'
        }
      ]
    },
    {
      id: 'analytics',
      title: 'Analytics',
      icon: BarChart3,
      description: 'Track your progress and engagement',
      subItems: [
        { 
          href: '/analytics', 
          label: 'Overview', 
          icon: TrendingUp, 
          description: 'Performance dashboard'
        },
        { 
          href: '/analytics/writing', 
          label: 'Writing Stats', 
          icon: Edit3, 
          description: 'Writing analytics'
        },
        { 
          href: '/analytics/reading', 
          label: 'Reading Stats', 
          icon: BookOpen, 
          description: 'Reading progress'
        }
      ]
    },
    {
      id: 'marketplace',
      title: 'Marketplace',
      icon: Store,
      description: 'Publish and discover content',
      subItems: [
        { 
          href: '/marketplace', 
          label: 'Browse', 
          icon: Search, 
          description: 'Discover content'
        },
        { 
          href: '/marketplace/publish', 
          label: 'Publish', 
          icon: Plus, 
          description: 'Share your work'
        },
        { 
          href: '/marketplace/earnings', 
          label: 'Earnings', 
          icon: TrendingUp, 
          description: 'Track revenue'
        }
      ]
    }
  ];
  
  // Quick Quote state
  const [quickQuoteDialog, setQuickQuoteDialog] = useState(false);
  const [quickQuote, setQuickQuote] = useState({
    quoteText: "",
    author: "",
    customAuthor: "",
    source: "",
    theme: "",
    reflection: ""
  });

  // Check if user is founding member
  const isFoundingMember = user?.isFoundingAuthor || user?.isFoundingReader || user?.lifetimeMembership;

  // Fetch user's quote books
  const { data: quoteBooks } = useQuery({
    queryKey: ['/api/photo-stories', 'quote_book'],
    enabled: Boolean(isFoundingMember && user),
    select: (data: any[]) => data.filter(story => story.template === 'quote_book')
  });

  const [, navigate] = useLocation();

  // Quick quote submission mutation using unified system
  const quickQuoteMutation = useMutation({
    mutationFn: async (quoteData: typeof quickQuote) => {
      console.log('🚀 Starting quick quote submission:', quoteData);
      let targetBookId = null;
      
      // Find first available quote book or create one
      if (quoteBooks && quoteBooks.length > 0) {
        targetBookId = quoteBooks[0].id;
        console.log('📚 Using existing quote book:', targetBookId);
      } else {
        console.log('📝 Creating new quote book...');
        // Create a default quote book if none exists
        const newBook = await apiRequest('POST', '/api/photo-stories', {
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
        });
        targetBookId = (newBook as any).id;
        console.log('✅ New quote book created:', targetBookId);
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
          enableAIReflection: true
        }
      );
      
      if (!result.success) {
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      setQuickQuoteDialog(false);
      setQuickQuote({ quoteText: "", author: "", customAuthor: "", source: "", theme: "", reflection: "" });
      toast({
        title: "Quote added successfully",
        description: "Your quote has been added to your collection."
      });
      
      // Redirect to collaborative quote book to view the new quote
      setTimeout(() => {
        navigate('/collaborative-quote-book');
      }, 1000);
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
        response: error.response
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
    <>
      {/* Direct navigation header */}
      <nav className="fixed top-0 left-0 right-0 h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 z-50">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white text-lg" />
            </div>
            <span className="text-xl font-serif font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
          </div>
          <div className="flex items-center space-x-1">
            <Button variant="ghost" size="sm" className="p-1">
              <Search className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="p-1">
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="p-1">
              <User className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="p-1"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu Overlay - Slide from left */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[9999] lg:hidden">
            <div 
              className="fixed inset-0 bg-black bg-opacity-50"
              onClick={() => setIsMobileMenuOpen(false)} 
            />
            <div className="fixed top-0 left-0 h-full w-80 bg-white dark:bg-gray-900 shadow-xl transform transition-transform duration-300 ease-in-out translate-x-0">
              <div className="flex flex-col h-full">
                {/* Mobile Menu Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                  <div className="flex items-center">
                    <BookOpen className="w-6 h-6 text-blue-600 mr-2" />
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">BookBridge</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                
                {/* Mobile Menu Content - Original Navigation Structure */}
                <div className="flex-1 overflow-y-auto p-4">
                  {/* Dashboard Quick Access */}
                  <div className="mb-6">
                    <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full justify-start mb-2">
                        <User className="w-4 h-4 mr-2" />
                        Dashboard
                      </Button>
                    </Link>
                  </div>

                  {/* Navigation Sections */}
                  {navigationSections.map((section) => (
                    <Collapsible
                      key={section.id}
                      open={expandedSections.has(section.id)}
                      onOpenChange={() => toggleSection(section.id)}
                    >
                      <CollapsibleTrigger asChild>
                        <Button
                          variant="ghost"
                          className="w-full justify-between p-3 h-auto hover:bg-gray-50 mb-2"
                        >
                          <div className="flex items-center">
                            <section.icon className="w-5 h-5 mr-3 text-gray-500" />
                            <div className="text-left">
                              <div className="font-medium text-gray-900 dark:text-gray-100">{section.title}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">{section.description}</div>
                            </div>
                          </div>
                          {expandedSections.has(section.id) ? (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                          )}
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="space-y-1 ml-8 mb-4">
                        {section.subItems.map((item) => (
                          <Link 
                            key={item.href} 
                            href={item.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              className="w-full justify-start h-auto p-3"
                            >
                              <item.icon className="w-4 h-4 mr-2 flex-shrink-0" />
                              <div className="text-left">
                                <div className="text-sm font-medium">{item.label}</div>
                                <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
                              </div>
                            </Button>
                          </Link>
                        ))}
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Main content */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 pt-14">
        <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Hero Section */}
        <div className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4 md:mb-6">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white text-xl md:text-2xl" />
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 dark:text-gray-100">
              BookBridge
            </h1>
          </div>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-6 md:mb-8 max-w-2xl mx-auto px-4">
            Transform static books into interactive, dynamic experiences
          </p>
          
          {user ? (
            <div className="space-y-4">
              {/* Quick Quote for Founding Members */}
              {isFoundingMember && (
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                      <Quote className="w-4 h-4 text-white" />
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
                        className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Quick Quote
                        <Sparkles className="w-4 h-4 ml-2" />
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

                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <label className="text-sm font-medium">Personal Reflection (Optional)</label>
                            <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                              <Bot className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                              <span className="text-xs text-blue-600 dark:text-blue-400">AI-generated if left blank</span>
                            </div>
                          </div>
                          <Textarea
                            placeholder="What does this quote mean to you? (optional)"
                            value={quickQuote.reflection}
                            onChange={(e) => setQuickQuote(prev => ({ ...prev, reflection: e.target.value }))}
                            className="min-h-16 text-sm"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Share your thoughts about why this quote resonates with you. As a founding member, we'll generate a thoughtful reflection if you leave this blank.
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
                          {quoteBooks && quoteBooks.length > 0 
                            ? `Will be added to "${quoteBooks[0].title}"`
                            : "Will create a new quote collection for you"
                          }
                        </p>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
              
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
              <Button size="lg" className="w-full sm:w-auto" onClick={() => window.location.href = "/auth/login"}>
                Login to Get Started
              </Button>
              <Link href="/search">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Browse as Guest
                </Button>
              </Link>
            </div>
          )}
        </div>



        {/* Collaborative Quote Book - Comprehensive Feature Section */}
        <div className="mb-8 md:mb-12 bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 dark:from-amber-900/30 dark:via-yellow-900/20 dark:to-orange-900/30 rounded-2xl p-6 md:p-8 border border-amber-200 dark:border-amber-800 relative overflow-hidden">
          <div className="absolute top-3 md:top-4 right-3 md:right-4">
            <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white text-xs font-bold px-2 md:px-3 py-1 rounded-full shadow-lg animate-pulse">
              ✨ Featuring Now
            </div>
          </div>
          
          <div className="text-center">
            <div className="inline-flex items-center gap-1 md:gap-2 bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-semibold mb-3 md:mb-4">
              <Quote className="w-3 h-3 md:w-4 md:h-4" />
              New Feature Launch
            </div>
            
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3 md:mb-4">
              Collaborative Quote Book
            </h2>
            
            <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400 mb-4 md:mb-6 max-w-2xl mx-auto px-2">
              Group your favorite quotes into our interactive book. Perfect for families, teams, or classrooms to collect and reflect on meaningful quotes together.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center items-center mb-4 md:mb-6">
              <Link href="/collaborative-quote-book">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold px-6 md:px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={() => {
                    if (typeof window !== 'undefined' && (window as any).gtag) {
                      (window as any).gtag('event', 'quote_book_cta_click', {
                        source: 'homepage_promotion_section',
                        user_type: user ? 'authenticated' : 'guest'
                      });
                    }
                  }}
                >
                  Try It Now
                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5 ml-2" />
                </Button>
              </Link>
              
              {!user && (
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
                  No signup required to try it out
                </p>
              )}
            </div>
            
            <div className="grid grid-cols-2 md:flex md:flex-wrap justify-center gap-3 md:gap-6 text-xs md:text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1 md:gap-2">
                <Users className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Multi-user</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <Bot className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>AI-powered</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <MessageCircle className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Comment & discuss</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <Search className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Smart filtering</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8 md:mb-12">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-2">
                <Bot className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle>Create</CardTitle>
              <CardDescription>
                Write and manage your books with AI assistance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/book-generation">
                <Button variant="ghost" className="w-full">Start Creating</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-2">
                <BookOpen className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              </div>
              <CardTitle>Library</CardTitle>
              <CardDescription>
                Enhanced reading experience with progress tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/books">
                <Button variant="ghost" className="w-full">Start Reading</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-2">
                <Store className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>Marketplace</CardTitle>
              <CardDescription>
                Publish and monetize your books
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/marketplace">
                <Button variant="ghost" className="w-full">Browse Marketplace</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-2">
                <Camera className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle>Photo Story Book</CardTitle>
              <CardDescription>
                Create multimedia story experiences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/photo-story-creation">
                <Button variant="ghost" className="w-full">Create Photo Story</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900 rounded-lg flex items-center justify-center mb-2">
                <Quote className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <CardTitle>Quote Books</CardTitle>
              <CardDescription>
                Collaborative quote collections with AI insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/quote-book">
                <Button variant="ghost" className="w-full">Manage Quote Books</Button>
              </Link>
            </CardContent>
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

        {/* Platform Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 md:p-8 text-center">
          <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 md:mb-6">
            Transform Your Reading Experience
          </h2>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-300 mb-6 md:mb-8 max-w-3xl mx-auto px-2">
            BookBridge creates direct connections between authors and readers, enabling real-time learning, 
            application of concepts, and building communities around literary works. Experience books as 
            living, breathing knowledge ecosystems.
          </p>
          
          {user ? (
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center">
              <Link href="/dashboard">
                <Button size="lg" className="w-full sm:w-auto">
                  Continue to Dashboard
                </Button>
              </Link>
              <Link href="/search">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Browse Books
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
      </div>
    </>
  );
}