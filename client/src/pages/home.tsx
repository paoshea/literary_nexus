import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DeploymentResistantMobileNav } from "@/components/deployment-resistant-mobile-nav";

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

  // Fetch all accessible photo stories (including Family Book for founding members)
  const { data: allStories } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: Boolean(user),
  });

  // Extract quote books from all stories - ensure safe access
  const quoteBooks = (allStories && Array.isArray(allStories)) 
    ? allStories.filter((story: any) => story?.template === 'quote_book') 
    : [];

  // Quick quote submission mutation using unified system
  const quickQuoteMutation = useMutation({
    mutationFn: async (quoteData: typeof quickQuote) => {
      console.log('🚀 Starting quick quote submission for founding member:', quoteData);
      let targetBookId = null;
      
      // For founding members, always target the collaborative Family Book of Favorite Quotes
      if (isFoundingMember) {
        // Always use the Family Book ID directly for founding members
        targetBookId = 12;
        console.log('📚 Founding member detected - routing to Family Book of Favorite Quotes (ID: 12)');
        
        // Verify the Family Book exists in accessible stories
        const familyBook = quoteBooks?.find((book: any) => 
          book.title === "Family Book of Favorite Quotes" || 
          book.id === 12
        );
        
        if (familyBook) {
          console.log('✅ Family Book confirmed accessible with', familyBook.storyData?.quotes?.length || 0, 'existing quotes');
        } else {
          console.log('⚠️ Family Book not found in accessible stories, but proceeding with known ID');
        }
      } else {
        // For non-founding members, use their own quote books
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
        console.error('❌ Quick Quote submission failed:', result.error);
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
        description: "Your quote has been added to the Family Book of Favorite Quotes."
      });
      
      // Redirect to collaborative collections to view the new quote in Family Book
      setTimeout(() => {
        navigate('/community');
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
            <Button variant="ghost" size="sm" className="p-1" onClick={() => navigate('/search')}>
              <Search className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="p-1" onClick={() => navigate('/notifications')}>
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="p-1" onClick={() => navigate('/profile')}>
              <User className="h-4 w-4" />
            </Button>
            <DeploymentResistantMobileNav />
          </div>
        </div>


      </nav>

      {/* Main content */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 pt-14">
        <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Quick Quote for Founding Members */}
        {user && isFoundingMember && (
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-6">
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

        {/* Transform Your Reading Experience */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 md:p-8 text-center mb-8 md:mb-12">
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
              <Link href="/self-publishing-marketplace">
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

        {/* Call to Action - Join the Collaboration */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white mt-12">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Join the Collaboration</h3>
            <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
              Be part of our growing community by contributing to collaborative collections. 
              Share your favorite quotes, and soon your best jokes too!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="secondary" asChild>
                <Link href="/community">
                  <Quote className="w-4 h-4 mr-2" />
                  Contribute to Family Book
                </Link>
              </Button>
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-purple-600">
                <Star className="w-4 h-4 mr-2" />
                Explore Collections
              </Button>
            </div>
          </CardContent>
        </Card>

        </div>
      </div>
    </>
  );
}