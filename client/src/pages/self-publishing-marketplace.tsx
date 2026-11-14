import { useState } from "react";
import { SelfPublishingWorkflow } from "@/components/self-publishing-workflow";
import { DistributionChannelsPanel } from "@/components/distribution-channels-panel";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { MARKETPLACE_PURCHASING_ENABLED } from "@/lib/feature-availability";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen,
  Star,
  TrendingUp,
  ShoppingCart,
  Eye,
  Download,
  DollarSign,
  Users,
  Filter,
  Search,
  Plus,
  Heart,
  Share2,
  Calendar,
  Clock,
  Award,
  Target,
  BarChart3,
  Zap
} from "lucide-react";

interface Book {
  id: number;
  title: string;
  description: string;
  author: string;
  authorId: string;
  genre: string;
  subgenre?: string;
  price: number;
  coverImage?: string;
  rating: number;
  reviewCount: number;
  totalSales: number;
  publishedAt: string;
  tags: string[];
  wordCount: number;
  status: 'published' | 'featured' | 'bestseller' | 'new_release';
  downloadUrl?: string;
  previewUrl?: string;
}

interface MarketplaceStats {
  totalBooks: number;
  totalSales: number;
  totalRevenue: number;
  averageRating: number;
  topGenres: Array<{ genre: string; count: number; revenue: number }>;
  monthlyTrends: Array<{ month: string; sales: number; revenue: number }>;
  featuredBooks: Book[];
  bestsellingBooks: Book[];
  newReleases: Book[];
}

export default function SelfPublishingMarketplace() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("browse");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("popularity");
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [managingBook, setManagingBook] = useState<Book | null>(null);

  // Fetch marketplace data
  const { data: marketplaceStats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/marketplace/stats'],
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const { data: books, isLoading: booksLoading } = useQuery({
    queryKey: ['/api/marketplace/books', { search: searchQuery, genre: selectedGenre, priceRange, sortBy }],
    refetchInterval: 60000, // Refresh every minute
  });

  const { data: userBooks, isLoading: userBooksLoading } = useQuery({
    queryKey: ['/api/marketplace/my-books'],
    enabled: !!user,
  });

  const { data: purchasedBooks, isLoading: purchasedLoading } = useQuery({
    queryKey: ['/api/marketplace/purchased'],
    enabled: !!user,
  });

  const { data: wishlist, isLoading: wishlistLoading } = useQuery({
    queryKey: ['/api/marketplace/wishlist'],
    enabled: !!user,
  });

  // NEW: Fetch self-publishing projects with workflow automation
  const { data: publishingProjects, isLoading: projectsLoading } = useQuery({
    queryKey: ['/api/publishing/self-publishing/projects'],
    enabled: !!user,
  });

  // NEW: Fetch market intelligence for pricing optimization
  const { data: marketIntelligence, isLoading: intelligenceLoading } = useQuery({
    queryKey: ['/api/publishing/market-intelligence', selectedGenre === 'all' ? 'romance' : selectedGenre],
    enabled: !!user,
  });

  // NEW: Fetch business plan generation insights
  const { data: businessPlan, isLoading: planLoading } = useQuery({
    queryKey: ['/api/publishing/business-plan', user?.id],
    enabled: !!user,
  });

  // Distribution channels — partners + per-book publish history
  const { data: channelsData } = useQuery<any>({ queryKey: ["/api/self-publishing/distribution-channels"] });
  const { data: distributionsData, isLoading: distributionsLoading } = useQuery<any>({ queryKey: ["/api/distributions"] });
  const channels: any[] = channelsData?.channels || [];
  const distributions: any[] = distributionsData?.attempts || [];
  const [d2dApiKey, setD2dApiKey] = useState("");
  const [publishBookSelections, setPublishBookSelections] = useState<Record<string, number | undefined>>({});

  const connectD2dMutation = useMutation({
    mutationFn: async (apiKey: string) => apiRequest("POST", "/api/self-publishing/distribution-channels/draft2digital/connect", { credentials: { apiKey } }),
    onSuccess: () => {
      setD2dApiKey("");
      toast({ title: "Connected", description: "Draft2Digital is now linked to your account." });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels"] });
    },
    onError: (err: any) => toast({ title: "Connection failed", description: err?.message || "Could not save credentials", variant: "destructive" }),
  });

  const disconnectPartnerMutation = useMutation({
    mutationFn: async (partner: string) => apiRequest("DELETE", `/api/self-publishing/distribution-channels/${partner}`),
    onSuccess: () => {
      toast({ title: "Disconnected", description: "Partner credentials revoked." });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels"] });
    },
    onError: (err: any) => toast({ title: "Disconnect failed", description: err?.message || "", variant: "destructive" }),
  });

  const publishToPartnerMutation = useMutation({
    mutationFn: async (vars: { bookId: number; partner: string }) => {
      const res = await apiRequest("POST", `/api/books/${vars.bookId}/distribution/${vars.partner}/publish`);
      return res.json();
    },
    onSuccess: (data: any) => {
      const ok = data?.status === "succeeded";
      toast({
        title: ok ? "Published" : "Publish attempt logged",
        description: ok
          ? `External listing: ${data.externalUrl || data.externalId || "(no URL returned)"}`
          : (data?.errorMessage || "See history for details"),
        variant: ok ? "default" : "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/distributions"] });
    },
    onError: (err: any) => toast({ title: "Publish failed", description: err?.message || "", variant: "destructive" }),
  });

  const downloadKdpBundle = (bookId: number) => {
    window.location.href = `/api/books/${bookId}/distribution/kdp-bundle`;
    setTimeout(() => queryClient.invalidateQueries({ queryKey: ["/api/distributions"] }), 1500);
  };

  // Mutations
  const purchaseBookMutation = useMutation({
    mutationFn: async (bookId: number) => {
      if (!MARKETPLACE_PURCHASING_ENABLED) throw new Error("Purchasing is coming soon.");
      return apiRequest("POST", `/api/marketplace/purchase/${bookId}`);
    },
    onSuccess: () => {
      if (!MARKETPLACE_PURCHASING_ENABLED) return;
      toast({
        title: "Purchase Successful",
        description: "Book has been added to your library!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/purchased'] });
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Purchase Failed",
        description: error.message || "Unable to complete purchase. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addToWishlistMutation = useMutation({
    mutationFn: async (bookId: number) => {
      return apiRequest("POST", `/api/marketplace/wishlist/${bookId}`);
    },
    onSuccess: () => {
      toast({
        title: "Added to Wishlist",
        description: "Book has been saved to your wishlist.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/wishlist'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Unable to add to wishlist.",
        variant: "destructive",
      });
    },
  });

  const publishBookMutation = useMutation({
    mutationFn: async (bookData: any) => {
      return apiRequest("POST", "/api/marketplace/publish", bookData);
    },
    onSuccess: () => {
      toast({
        title: "Book Published",
        description: "Your book is now available in the marketplace!",
      });
      setShowPublishDialog(false);
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/my-books'] });
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/books'] });
    },
    onError: (error: any) => {
      toast({
        title: "Publishing Failed",
        description: error.message || "Unable to publish book. Please try again.",
        variant: "destructive",
      });
    },
  });

  const stats = marketplaceStats as MarketplaceStats;
  const booksList = Array.isArray(books) ? books as Book[] : [];
  const myBooks = Array.isArray(userBooks) ? userBooks as Book[] : [];
  const library = Array.isArray(purchasedBooks) ? purchasedBooks as Book[] : [];
  const wishlistBooks = Array.isArray(wishlist) ? wishlist as Book[] : [];

  const genres = [
    "Fiction", "Non-Fiction", "Mystery", "Romance", "Science Fiction", 
    "Fantasy", "Thriller", "Biography", "Self-Help", "History",
    "Young Adult", "Children's Books", "Poetry", "Drama", "Horror"
  ];

  // Test functions for the Tests tab
  const logTestResult = (testName: string, status: 'success' | 'error' | 'info', message: string, data?: any) => {
    const testResults = document.getElementById('test-results');
    if (testResults) {
      const timestamp = new Date().toLocaleTimeString();
      const statusColor = status === 'success' ? 'text-green-600' : status === 'error' ? 'text-red-600' : 'text-blue-600';
      const resultDiv = document.createElement('div');
      resultDiv.className = `${statusColor} text-sm`;
      resultDiv.innerHTML = `[${timestamp}] ${testName}: ${message}`;
      if (data) {
        const dataDiv = document.createElement('div');
        dataDiv.className = 'text-gray-600 text-xs ml-4 mt-1';
        dataDiv.textContent = JSON.stringify(data, null, 2);
        resultDiv.appendChild(dataDiv);
      }
      testResults.appendChild(resultDiv);
      testResults.scrollTop = testResults.scrollHeight;
    }
  };

  const testMarketplaceAPI = async () => {
    logTestResult('Marketplace API', 'info', 'Testing marketplace books endpoint...');
    try {
      const response = await fetch('/api/marketplace/books');
      const data = await response.json();
      
      if (response.ok) {
        logTestResult('Marketplace API', 'success', `Retrieved ${data.length} books from marketplace`);
        if (data.length > 0) {
          const sampleBook = data[0];
          logTestResult('Sample Book', 'info', `Title: ${sampleBook.title}, Price: $${sampleBook.price}, Author: ${sampleBook.author}`);
        }
      } else {
        logTestResult('Marketplace API', 'error', `API returned error: ${data.message || 'Unknown error'}`);
      }
    } catch (error: any) {
      logTestResult('Marketplace API', 'error', `Network error: ${error.message}`);
    }
  };

  const testWishlistAPI = async () => {
    if (!user) {
      logTestResult('Wishlist API', 'error', 'User must be logged in to test wishlist');
      return;
    }

    logTestResult('Wishlist API', 'info', 'Testing wishlist operations...');
    try {
      const response = await fetch('/api/marketplace/wishlist');
      const data = await response.json();
      
      if (response.ok) {
        logTestResult('Wishlist API', 'success', `Wishlist contains ${data.length} items`);
      } else {
        logTestResult('Wishlist API', 'error', `Failed to retrieve wishlist: ${data.message}`);
      }
    } catch (error: any) {
      logTestResult('Wishlist API', 'error', `Wishlist API error: ${error.message}`);
    }
  };

  const testPurchaseAPI = async () => {
    if (!user) {
      logTestResult('Purchase API', 'error', 'User must be logged in to test purchase endpoints');
      return;
    }

    logTestResult('Purchase API', 'info', 'Testing purchase-related endpoints...');
    try {
      const response = await fetch('/api/marketplace/purchased');
      const data = await response.json();
      
      if (response.ok) {
        logTestResult('Purchase API', 'success', `User has purchased ${data.length} books`);
      } else {
        logTestResult('Purchase API', 'error', `Failed to retrieve purchases: ${data.message}`);
      }
    } catch (error: any) {
      logTestResult('Purchase API', 'error', `Purchase API error: ${error.message}`);
    }
  };

  const testStripeKeys = async () => {
    logTestResult('Stripe Config', 'info', 'Verifying Stripe configuration...');
    
    const publicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
    if (publicKey) {
      logTestResult('Stripe Config', 'success', `Public key configured: ${publicKey.substring(0, 7)}...`);
    } else {
      logTestResult('Stripe Config', 'error', 'VITE_STRIPE_PUBLIC_KEY not found in environment');
    }

    try {
      const response = await fetch('/api/stripe/config');
      if (response.ok) {
        logTestResult('Stripe Config', 'success', 'Backend Stripe configuration verified');
      } else {
        logTestResult('Stripe Config', 'error', 'Backend Stripe configuration failed');
      }
    } catch (error: any) {
      logTestResult('Stripe Config', 'info', 'Backend config test skipped (endpoint may not exist)');
    }
  };

  const testPaymentIntent = async () => {
    logTestResult('Payment Intent', 'info', 'Testing payment intent creation...');
    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 25.99 })
      });
      
      const data = await response.json();
      
      if (response.ok && data.clientSecret) {
        logTestResult('Payment Intent', 'success', 'Payment intent created successfully');
        logTestResult('Payment Intent', 'info', `Client secret: ${data.clientSecret.substring(0, 20)}...`);
      } else {
        logTestResult('Payment Intent', 'error', `Failed to create payment intent: ${data.message || 'Unknown error'}`);
      }
    } catch (error: any) {
      logTestResult('Payment Intent', 'error', `Payment intent error: ${error.message}`);
    }
  };

  const simulateTestPurchase = async () => {
    if (!MARKETPLACE_PURCHASING_ENABLED) return;
    if (!user) {
      logTestResult('Test Purchase', 'error', 'User must be logged in to simulate purchase');
      return;
    }

    if (!Array.isArray(books) || books.length === 0) {
      logTestResult('Test Purchase', 'error', 'No books available for test purchase');
      return;
    }

    const testBook = books[0];
    logTestResult('Test Purchase', 'info', `Simulating purchase of "${testBook.title}" ($${testBook.price})`);

    try {
      const paymentResponse = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: testBook.price })
      });

      if (!paymentResponse.ok) {
        throw new Error('Failed to create payment intent');
      }

      const paymentData = await paymentResponse.json();
      logTestResult('Test Purchase', 'success', 'Payment intent created for test purchase');
      logTestResult('Test Purchase', 'info', 'Simulating successful payment processing...');
      logTestResult('Test Purchase', 'success', 'Test purchase simulation completed successfully');
      logTestResult('Test Purchase', 'info', 'Ready for real Stripe integration testing');

    } catch (error: any) {
      logTestResult('Test Purchase', 'error', `Test purchase failed: ${error.message}`);
    }
  };

  const testCompletePurchaseFlow = async (book: any) => {
    if (!MARKETPLACE_PURCHASING_ENABLED) return;
    if (!user) {
      logTestResult('Complete Flow', 'error', 'User must be logged in');
      return;
    }

    logTestResult('Complete Flow', 'info', `Testing complete purchase flow for "${book.title}"`);

    try {
      const response = await fetch(`/api/marketplace/purchase/${book.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await response.json();

      if (response.ok) {
        logTestResult('Complete Flow', 'success', `Purchase completed successfully for "${book.title}"`);
        logTestResult('Complete Flow', 'info', 'Book should now appear in user library');
        
        queryClient.invalidateQueries({ queryKey: ['/api/marketplace/purchased'] });
        queryClient.invalidateQueries({ queryKey: ['/api/marketplace/stats'] });
      } else {
        logTestResult('Complete Flow', 'error', `Purchase failed: ${data.message || 'Unknown error'}`);
      }
    } catch (error: any) {
      logTestResult('Complete Flow', 'error', `Complete flow error: ${error.message}`);
    }
  };

  const renderBookCard = (book: Book, showAuthorActions = false) => (
    <Card key={book.id} className="group hover:shadow-lg transition-all duration-300 border-gray-200 dark:border-gray-700">
      <CardHeader className="pb-2 sm:pb-3">
        <div className="flex flex-col space-y-2 sm:flex-row sm:justify-between sm:items-start sm:space-y-0">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
              {book.title}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
              by {book.author}
            </CardDescription>
          </div>
          <div className="flex items-center justify-between sm:flex-col sm:items-end sm:space-y-1">
            <Badge variant={book.status === 'bestseller' ? 'default' : book.status === 'featured' ? 'secondary' : 'outline'} className="text-xs">
              {book.status === 'bestseller' ? 'Bestseller' : 
               book.status === 'featured' ? 'Featured' : 
               book.status === 'new_release' ? 'New' : 'Published'}
            </Badge>
            <span className="text-base sm:text-lg font-bold text-green-600 dark:text-green-400">
              ${typeof book.price === 'number' ? book.price.toFixed(2) : parseFloat(book.price || '0').toFixed(2)}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 sm:space-y-3">
        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 line-clamp-2 sm:line-clamp-3">
          {book.description}
        </p>
        
        <div className="flex flex-col space-y-1 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 text-xs text-gray-500 dark:text-gray-500">
          <span className="flex items-center space-x-1">
            <BookOpen className="h-3 w-3" />
            <span>{book.wordCount ? book.wordCount.toLocaleString() : '0'} words</span>
          </span>
          <span className="flex items-center space-x-1">
            <Calendar className="h-3 w-3" />
            <span>{new Date(book.publishedAt).toLocaleDateString()}</span>
          </span>
        </div>

        <div className="flex flex-col space-y-1 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <div className="flex items-center space-x-3 sm:space-x-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-yellow-400 text-yellow-400" />
              <span>{book.rating ? book.rating.toFixed(1) : '0.0'}</span>
              <span>({book.reviewCount || 0})</span>
            </div>
            <div className="flex items-center space-x-1">
              <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>{book.totalSales || 0} sales</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {(book.tags || []).slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
          {(book.tags || []).length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{(book.tags || []).length - 3} more
            </Badge>
          )}
        </div>

        <div className="flex items-center space-x-2 pt-2">
          {showAuthorActions ? (
            <div className="flex items-center space-x-2 w-full">
              <Button size="sm" variant="outline" className="flex-1 h-8 sm:h-9"
                onClick={() => setManagingBook(book)}>
                <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span className="text-xs sm:text-sm">Manage</span>
              </Button>
              <Button size="sm" variant="outline" className="flex-1 h-8 sm:h-9">
                <Target className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span className="text-xs sm:text-sm">Promote</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center space-x-2 w-full">
              <Button
                size="sm"
                onClick={() => purchaseBookMutation.mutate(book.id)}
                disabled={!MARKETPLACE_PURCHASING_ENABLED || purchaseBookMutation.isPending}
                className="flex-1 h-8 sm:h-9"
              >
                <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span className="text-xs sm:text-sm">Purchasing — Coming soon</span>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addToWishlistMutation.mutate(book.id)}
                disabled={addToWishlistMutation.isPending}
                className="h-8 sm:h-9 px-2 sm:px-3"
              >
                <Heart className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
              <Button size="sm" variant="outline" className="h-8 sm:h-9 px-2 sm:px-3">
                <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const renderStatsCards = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="border-gray-200 dark:border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Total Books
          </CardTitle>
          <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {stats?.totalBooks?.toLocaleString() || '0'}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            Available in marketplace
          </p>
        </CardContent>
      </Card>

      <Card className="border-gray-200 dark:border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Total Sales
          </CardTitle>
          <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {stats?.totalSales?.toLocaleString() || '0'}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            Books sold this month
          </p>
        </CardContent>
      </Card>

      <Card className="border-gray-200 dark:border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Revenue
          </CardTitle>
          <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            ${stats?.totalRevenue?.toLocaleString() || '0'}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            Platform revenue
          </p>
        </CardContent>
      </Card>

      <Card className="border-gray-200 dark:border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
            Average Rating
          </CardTitle>
          <Star className="h-4 w-4 text-yellow-500 dark:text-yellow-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {stats?.averageRating?.toFixed(1) || '0.0'}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            Community rating
          </p>
        </CardContent>
      </Card>
    </div>
  );

  if (statsLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-literary pt-20 lg:pt-16">
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8 space-y-4 sm:space-y-8">
        {/* Enhanced Header with Literary Glassmorphic Styling */}
        <div className="flex flex-col space-y-3 sm:space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0 content-reveal">
          <div>
            <div className="flex items-center space-x-4 mb-2">
              <div className="w-12 h-12 glass-widget bg-gradient-to-br from-green-100/80 to-green-200/60 rounded-xl shadow-lg flex items-center justify-center">
                <ShoppingCart className="h-6 w-6 text-green-600" />
              </div>
              <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-primary-amber">
                Self-Publisher's Marketplace
              </h1>
            </div>
            <p className="font-body text-sm sm:text-base text-text-secondary mt-1 sm:mt-2">
              Publish and monetize your books in our collaborative ecosystem
            </p>
          </div>
          <Dialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
            <DialogTrigger asChild>
              <Button className="glass-button touch-target font-body font-semibold w-full lg:w-auto">
                <Plus className="h-4 w-4 mr-2" />
                Publish Now
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Publish Your Book</DialogTitle>
              <DialogDescription>
                Share your work with the community and start earning from your writing.
              </DialogDescription>
            </DialogHeader>
            {/* Publish book form will be added here */}
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Publishing form will be implemented in the next iteration.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Enhanced Stats Overview */}
      {renderStatsCards()}

      {/* Enhanced Main Content Tabs with Glassmorphic Styling */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4 sm:space-y-6">
          <TabsList className="glass-card grid w-full grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-0.5 sm:gap-1 p-1">
            <TabsTrigger value="browse" className="font-body text-xs sm:text-sm px-2 py-1.5 touch-target">Browse</TabsTrigger>
            <TabsTrigger value="my-books" className="font-body text-xs sm:text-sm px-2 py-1.5 touch-target">My Books</TabsTrigger>
            <TabsTrigger value="library" className="font-body text-xs sm:text-sm px-2 py-1.5 touch-target">Library</TabsTrigger>
            <TabsTrigger value="wishlist" className="font-body text-xs sm:text-sm px-2 py-1.5 touch-target">Wishlist</TabsTrigger>
            <TabsTrigger value="analytics" className="font-body text-xs sm:text-sm px-2 py-1.5 touch-target">Analytics</TabsTrigger>
            <TabsTrigger value="distribution" className="font-body text-xs sm:text-sm px-2 py-1.5 touch-target" data-testid="tab-distribute">Distribution</TabsTrigger>
            {Boolean(false) && (
              <TabsTrigger value="tests" className="font-body text-xs sm:text-sm px-2 py-1.5 touch-target">Tests</TabsTrigger>
            )}
          </TabsList>

        <TabsContent value="browse" className="space-y-6">
          {/* Search and Filters */}
          <Card className="border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-lg">Discover Books</CardTitle>
              <CardDescription>
                Find your next great read from our community of authors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                  <Label htmlFor="search" className="text-sm">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search books, authors..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 h-9 sm:h-10"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="genre" className="text-sm">Genre</Label>
                  <Select value={selectedGenre} onValueChange={setSelectedGenre}>
                    <SelectTrigger className="h-9 sm:h-10">
                      <SelectValue placeholder="All Genres" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Genres</SelectItem>
                      {genres.map((genre) => (
                        <SelectItem key={genre} value={genre.toLowerCase()}>
                          {genre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price" className="text-sm">Price Range</Label>
                  <Select value={priceRange} onValueChange={setPriceRange}>
                    <SelectTrigger className="h-9 sm:h-10">
                      <SelectValue placeholder="Any Price" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any Price</SelectItem>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="under-5">Under $5</SelectItem>
                      <SelectItem value="5-15">$5 - $15</SelectItem>
                      <SelectItem value="15-30">$15 - $30</SelectItem>
                      <SelectItem value="over-30">Over $30</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sort" className="text-sm">Sort By</Label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="h-9 sm:h-10">
                      <SelectValue placeholder="Popularity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="popularity">Popularity</SelectItem>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="bestselling">Best Selling</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Featured Books */}
          {stats?.featuredBooks && stats.featuredBooks.length > 0 && (
            <div className="space-y-3 sm:space-y-4">
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Featured Books
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {(stats?.featuredBooks || []).slice(0, 3).map((book) => renderBookCard(book))}
              </div>
            </div>
          )}

          {/* All Books */}
          <div className="space-y-3 sm:space-y-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100">
              All Books
            </h2>
            {booksLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader className="pb-2 sm:pb-3">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : booksList && booksList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {booksList.map((book) => renderBookCard(book))}
              </div>
            ) : (
              <Card className="border-gray-200 dark:border-gray-700">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    No books found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-center">
                    Try adjusting your search criteria or browse different genres.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="my-books" className="space-y-6">
          <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              My Published Books
            </h2>
            <Button onClick={() => setShowPublishDialog(true)} className="w-full lg:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Publish New Book
            </Button>
          </div>
          
          {userBooksLoading ? (
            <div className="animate-pulse space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : myBooks && myBooks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myBooks.map((book) => renderBookCard(book, true))}
            </div>
          ) : (
            <Card className="border-gray-200 dark:border-gray-700">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  No published books yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-center mb-4">
                  Start your publishing journey by publishing your first book.
                </p>
                <Button onClick={() => setShowPublishDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Publish Your First Book
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="library" className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            My Library
          </h2>
          
          {purchasedLoading ? (
            <div className="animate-pulse space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : library && library.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {library.map((book) => (
                <Card key={book.id} className="border-gray-200 dark:border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-lg">{book.title}</CardTitle>
                    <CardDescription>by {book.author}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <Button size="sm">
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Read
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-gray-200 dark:border-gray-700">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Your library is empty
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-center mb-4">
                  Purchase books from the marketplace to build your library.
                </p>
                <Button onClick={() => setSelectedTab("browse")}>
                  Browse Books
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="wishlist" className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            My Wishlist
          </h2>
          
          {wishlistLoading ? (
            <div className="animate-pulse space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : wishlistBooks && wishlistBooks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistBooks.map((book) => renderBookCard(book))}
            </div>
          ) : (
            <Card className="border-gray-200 dark:border-gray-700">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Heart className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Your wishlist is empty
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-center mb-4">
                  Save books you're interested in for later purchase.
                </p>
                <Button onClick={() => setSelectedTab("browse")}>
                  Browse Books
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="distribute" className="space-y-6">
          <DistributionChannelsPanel />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Marketplace Analytics
          </h2>
          
          <Card className="border-gray-200 dark:border-gray-700">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <BarChart3 className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                Analytics Dashboard
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-center">
                Detailed analytics will be available in the next update.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {Boolean(false) && (
          <TabsContent value="tests" className="space-y-4 sm:space-y-6">
            <div className="px-2 sm:px-0">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100">
                Purchase Flow Tests
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Comprehensive testing suite for marketplace functionality
              </p>
            </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 px-2 sm:px-0">
            {/* API Tests */}
            <Card className="border-gray-200 dark:border-gray-700">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg">API Endpoints</CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Test marketplace API endpoints and data integrity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="space-y-2 sm:space-y-3">
                  <Button 
                    onClick={() => testMarketplaceAPI()}
                    variant="outline" 
                    className="w-full justify-start text-xs sm:text-sm h-8 sm:h-10"
                  >
                    <Zap className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    <span className="truncate">Test Marketplace Books API</span>
                  </Button>
                  
                  <Button 
                    onClick={() => testWishlistAPI()}
                    variant="outline" 
                    className="w-full justify-start text-xs sm:text-sm h-8 sm:h-10"
                  >
                    <Heart className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    <span className="truncate">Test Wishlist Operations</span>
                  </Button>
                  
                  <Button 
                    onClick={() => testPurchaseAPI()}
                    variant="outline" 
                    className="w-full justify-start text-xs sm:text-sm h-8 sm:h-10"
                  >
                    <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    <span className="truncate">Test Purchase Endpoints</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Stripe Payment Tests */}
            <Card className="border-gray-200 dark:border-gray-700">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-base sm:text-lg">Payment Integration</CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  Test Stripe payment processing and transaction flow
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4">
                <div className="space-y-2 sm:space-y-3">
                  <Button 
                    onClick={() => testStripeKeys()}
                    variant="outline" 
                    className="w-full justify-start text-xs sm:text-sm h-8 sm:h-10"
                  >
                    <DollarSign className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    <span className="truncate">Verify Stripe Configuration</span>
                  </Button>
                  
                  <Button 
                    onClick={() => testPaymentIntent()}
                    variant="outline" 
                    className="w-full justify-start text-xs sm:text-sm h-8 sm:h-10"
                  >
                    <Target className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    <span className="truncate">Test Payment Intent Creation</span>
                  </Button>
                  
                  <Button 
                    onClick={() => simulateTestPurchase()}
                    variant="outline" 
                    className="w-full justify-start text-xs sm:text-sm h-8 sm:h-10"
                  >
                    <Award className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    <span className="truncate">Simulate Complete Purchase</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Test Results Display */}
          <Card className="border-gray-200 dark:border-gray-700 px-2 sm:px-0">
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg">Test Results</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Real-time results from marketplace and payment tests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 sm:p-4 min-h-[150px] sm:min-h-[200px] font-mono text-xs sm:text-sm">
                <div id="test-results" className="space-y-1 sm:space-y-2">
                  <div className="text-gray-500">Click a test button to see results...</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sample Test Purchase */}
          <Card className="border-gray-200 dark:border-gray-700 px-2 sm:px-0">
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg">Live Purchase Test</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Test the complete purchase flow with real marketplace data
              </CardDescription>
            </CardHeader>
            <CardContent>
              {Array.isArray(books) && books.length > 0 ? (
                <div className="space-y-3 sm:space-y-4">
                  <div className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    Select a book to test the complete purchase workflow:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {books.slice(0, 2).map((book: any) => (
                      <div key={book.id} className="border rounded-lg p-3 sm:p-4 space-y-2 sm:space-y-3">
                        <div>
                          <h4 className="font-medium text-sm sm:text-base truncate">{book.title}</h4>
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">by {book.author}</p>
                          <p className="text-base sm:text-lg font-bold text-green-600">${typeof book.price === 'number' ? book.price.toFixed(2) : parseFloat(book.price || '0').toFixed(2)}</p>
                        </div>
                        <Button 
                          onClick={() => testCompletePurchaseFlow(book)}
                          className="w-full text-xs sm:text-sm h-8 sm:h-10"
                          size="sm"
                        >
                          <ShoppingCart className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                          Test Purchase Flow
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No marketplace books available for testing
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
          </TabsContent>
        )}

        <TabsContent value="distribution" className="space-y-6">
          <div className="px-2 sm:px-0 space-y-6">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold">Distribution Channels</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Connect retail/aggregator partners and push your published books to their catalogues.
              </p>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Partners</CardTitle>
                <CardDescription>
                  Draft2Digital pushes via API. Amazon KDP has no public upload API, so use the manual bundle below.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {channels.map((c: any) => (
                  <div key={c.partner} className="flex flex-wrap items-center justify-between gap-3 border rounded-md p-3">
                    <div className="min-w-0">
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">{c.description}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded ${c.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                        {c.enabled ? 'Connected' : 'Not connected'}
                      </span>
                      {c.enabled && c.partner !== 'amazon_kdp' && (
                        <Button size="sm" variant="outline" onClick={() => disconnectPartnerMutation.mutate(c.partner)} disabled={disconnectPartnerMutation.isPending}>
                          Disconnect
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                {!channels.some((c: any) => c.partner === 'draft2digital' && c.enabled) && (
                  <div className="flex flex-wrap items-end gap-2 pt-2">
                    <div className="flex-1 min-w-[200px]">
                      <label className="text-xs font-medium">Draft2Digital API key</label>
                      <input
                        type="password"
                        className="w-full mt-1 px-2 py-1.5 text-sm border rounded-md bg-background"
                        placeholder="Paste your D2D API key"
                        value={d2dApiKey}
                        onChange={(e) => setD2dApiKey(e.target.value)}
                      />
                    </div>
                    <Button size="sm" onClick={() => connectD2dMutation.mutate(d2dApiKey)} disabled={!d2dApiKey || connectD2dMutation.isPending}>
                      {connectD2dMutation.isPending ? 'Saving…' : 'Connect Draft2Digital'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Publish a book</CardTitle>
                <CardDescription>Pick one of your books and a partner. Each attempt is logged below.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {myBooks.length === 0 ? (
                  <div className="text-sm text-gray-600 dark:text-gray-400">You don't have any books yet.</div>
                ) : (
                  myBooks.map((b: any) => (
                    <div key={b.id} className="flex flex-wrap items-center gap-2 border rounded-md p-3">
                      <div className="flex-1 min-w-0 truncate font-medium">{b.title}</div>
                      <Button size="sm" variant="outline" disabled={publishToPartnerMutation.isPending}
                        onClick={() => publishToPartnerMutation.mutate({ bookId: b.id, partner: 'draft2digital' })}>
                        Publish to D2D
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => downloadKdpBundle(b.id)}>
                        Download KDP bundle
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Distribution history</CardTitle>
                <CardDescription>Every publish attempt — succeeded, failed, or manual export.</CardDescription>
              </CardHeader>
              <CardContent>
                {distributionsLoading ? (
                  <div className="text-sm text-gray-600 dark:text-gray-400">Loading…</div>
                ) : distributions.length === 0 ? (
                  <div className="text-sm text-gray-600 dark:text-gray-400">No distribution attempts yet.</div>
                ) : (
                  <div className="space-y-2">
                    {distributions.slice().reverse().map((d: any) => (
                      <div key={d.id} className="flex flex-wrap items-center gap-2 border rounded-md p-2 text-xs">
                        <span className="font-mono text-[10px] text-gray-500">#{d.id}</span>
                        <span className="font-medium">Book {d.bookId}</span>
                        <span className="text-gray-600">{d.partner}</span>
                        <span className={`px-2 py-0.5 rounded ${d.status === 'succeeded' ? 'bg-green-100 text-green-800' : d.status === 'failed' ? 'bg-red-100 text-red-800' : d.status === 'manual_export' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}>
                          {d.status}
                        </span>
                        {d.externalUrl && (
                          <a className="underline text-blue-600" href={d.externalUrl} target="_blank" rel="noreferrer">Listing</a>
                        )}
                        {d.errorMessage && (
                          <span className="text-red-700 dark:text-red-400 truncate">{d.errorMessage}</span>
                        )}
                        <span className="ml-auto text-gray-500">{d.createdAt ? new Date(d.createdAt).toLocaleString() : ''}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      </div>

      {/* Book Management Dialog */}
      <Dialog open={!!managingBook} onOpenChange={(open) => !open && setManagingBook(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage: {managingBook?.title}</DialogTitle>
            <DialogDescription>Publishing options and actions for your book</DialogDescription>
          </DialogHeader>
          {managingBook && (
            <SelfPublishingWorkflow
              book={{
                id: managingBook.id,
                title: managingBook.title,
                status: 'published',
                authorUserId: managingBook.authorId
              } as any}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}