import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { 
  Book, 
  Users, 
  DollarSign, 
  Star, 
  Download, 
  TrendingUp,
  FileText,
  Globe,
  Settings,
  Plus,
  Eye
} from "lucide-react";

interface SelfPublishingLimits {
  canPublish: boolean;
  remainingBooks: number;
  currentTier: string;
  totalPublished: number;
  monthlyLimit: number;
  message?: string;
}

interface PublishingAnalytics {
  totalBooks: number;
  totalReaders: number;
  monthlyRevenue: number;
  averageRating: number;
  totalDownloads: number;
  readerEngagement: number;
  topGenres: Array<{ genre: string; count: number }>;
  monthlyStats: Array<{ month: string; books: number; revenue: number }>;
}

interface Book {
  id: number;
  title: string;
  author: string;
  status: string;
  publishingType?: string;
  selfPublishedAt?: string;
  isbn: string;
  description?: string;
  category?: string;
  createdAt: string;
}

export default function SelfPublishingDashboard() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: limits, isLoading: limitsLoading } = useQuery<SelfPublishingLimits>({
    queryKey: ['/api/self-publishing/limits'],
    retry: false,
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery<PublishingAnalytics>({
    queryKey: ['/api/self-publishing/dashboard'],
    retry: false,
  });

  const { data: books, isLoading: booksLoading } = useQuery<Book[]>({
    queryKey: ['/api/books'],
    retry: false,
  });

  const publishMutation = useMutation({
    mutationFn: (bookId: number) => 
      apiRequest("POST", "/api/books/self-publish", { bookId }),
    onSuccess: () => {
      toast({
        title: "Book Published Successfully!",
        description: "Your book is now available to readers.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/limits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/dashboard"] });
    },
    onError: (error: any) => {
      toast({
        title: "Publishing Failed",
        description: error.message || "Failed to publish book. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generateFormatsMutation = useMutation({
    mutationFn: ({ bookId, formats }: { bookId: number; formats: string[] }) =>
      apiRequest("POST", `/api/books/${bookId}/generate-formats`, { formats }),
    onSuccess: (data) => {
      toast({
        title: "Formats Generated",
        description: "Book formats have been generated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate formats.",
        variant: "destructive",
      });
    },
  });

  const selfPublishedBooks = books?.filter(book => 
    book.publishingType === 'self' && book.status === 'published'
  ) || [];

  const draftBooks = books?.filter(book => 
    book.status === 'draft' || book.status === 'in_progress'
  ) || [];

  if (limitsLoading || analyticsLoading || booksLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const getUsagePercentage = () => {
    if (!limits || limits.monthlyLimit === -1) return 0;
    return (limits.totalPublished / limits.monthlyLimit) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Self-Publishing Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your self-published books and track your success
          </p>
        </div>
        <Button onClick={() => navigate("/book-editor")}>
          <Plus className="w-4 h-4 mr-2" />
          New Book
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Books</CardTitle>
            <Book className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalBooks || 0}</div>
            <p className="text-xs text-muted-foreground">
              Published self-published books
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Readers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalReaders || 0}</div>
            <p className="text-xs text-muted-foreground">
              Across all your books
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${analytics?.monthlyRevenue?.toFixed(2) || '0.00'}
            </div>
            <p className="text-xs text-muted-foreground">
              This month's earnings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.averageRating?.toFixed(1) || '0.0'}
            </div>
            <p className="text-xs text-muted-foreground">
              Reader feedback score
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Publishing Limits */}
      {limits && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Publishing Limits
              <Badge variant="outline">{limits.currentTier}</Badge>
            </CardTitle>
            <CardDescription>
              Track your monthly publishing usage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Books Published This Month
                </span>
                <span className="text-sm text-muted-foreground">
                  {limits.totalPublished} / {limits.monthlyLimit === -1 ? 'Unlimited' : limits.monthlyLimit}
                </span>
              </div>
              
              {limits.monthlyLimit !== -1 && (
                <Progress value={getUsagePercentage()} className="h-2" />
              )}
              
              {!limits.canPublish && limits.message && (
                <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-3 rounded">
                  {limits.message}
                  <Button 
                    variant="link" 
                    className="ml-2 p-0 h-auto"
                    onClick={() => navigate("/subscription")}
                  >
                    Upgrade Plan
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs defaultValue="books" className="space-y-6">
        <TabsList>
          <TabsTrigger value="books">My Books</TabsTrigger>
          <TabsTrigger value="drafts">Drafts</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="marketing">Marketing</TabsTrigger>
        </TabsList>

        <TabsContent value="books" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Published Books</CardTitle>
              <CardDescription>
                Your self-published books available to readers
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selfPublishedBooks.length === 0 ? (
                <div className="text-center py-8">
                  <Book className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No published books yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start by creating your first book and publishing it.
                  </p>
                  <Button onClick={() => navigate("/book-editor")}>
                    Create Your First Book
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4">
                  {selfPublishedBooks.map((book) => (
                    <div key={book.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold">{book.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          Published on {new Date(book.selfPublishedAt!).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          ISBN: {book.isbn}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/book/${book.id}/view`)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => generateFormatsMutation.mutate({
                            bookId: book.id,
                            formats: ['pdf', 'epub']
                          })}
                          disabled={generateFormatsMutation.isPending}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Export
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drafts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Draft Books</CardTitle>
              <CardDescription>
                Books you're working on that haven't been published yet
              </CardDescription>
            </CardHeader>
            <CardContent>
              {draftBooks.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No drafts found</h3>
                  <p className="text-muted-foreground mb-4">
                    Create a new book to start writing.
                  </p>
                  <Button onClick={() => navigate("/book-editor")}>
                    Start Writing
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4">
                  {draftBooks.map((book) => (
                    <div key={book.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold">{book.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          Last modified: {new Date(book.createdAt).toLocaleDateString()}
                        </p>
                        <Badge variant="secondary" className="mt-1">
                          {book.status === 'draft' ? 'Draft' : 'In Progress'}
                        </Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/book-editor/${book.id}`)}
                        >
                          Continue Writing
                        </Button>
                        {limits?.canPublish && (
                          <Button
                            size="sm"
                            onClick={() => publishMutation.mutate(book.id)}
                            disabled={publishMutation.isPending}
                          >
                            Publish Now
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Reader Engagement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">
                  {analytics?.readerEngagement || 0}%
                </div>
                <p className="text-sm text-muted-foreground">
                  Average engagement across your books
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Download className="w-4 h-4 mr-2" />
                  Total Downloads
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-2">
                  {analytics?.totalDownloads || 0}
                </div>
                <p className="text-sm text-muted-foreground">
                  Across all formats and books
                </p>
              </CardContent>
            </Card>
          </div>

          {analytics?.topGenres && analytics.topGenres.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Top Genres</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analytics.topGenres.map((genre, index) => (
                    <div key={genre.genre} className="flex items-center justify-between">
                      <span className="text-sm">{genre.genre}</span>
                      <Badge variant="secondary">{genre.count} books</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="marketing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="w-4 h-4 mr-2" />
                Marketing Tools
              </CardTitle>
              <CardDescription>
                Promote your books and reach more readers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Book Landing Pages</h3>
                    <p className="text-sm text-muted-foreground">
                      Create custom pages to market your books
                    </p>
                  </div>
                  <Button variant="outline" disabled>
                    Coming Soon
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Social Media Integration</h3>
                    <p className="text-sm text-muted-foreground">
                      Share your books across social platforms
                    </p>
                  </div>
                  <Button variant="outline" disabled>
                    Coming Soon
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Email Campaigns</h3>
                    <p className="text-sm text-muted-foreground">
                      Reach your readers with newsletters and updates
                    </p>
                  </div>
                  <Button variant="outline" disabled>
                    Coming Soon
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}