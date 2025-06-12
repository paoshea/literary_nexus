import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { SubmissionWorkflow } from "@/components/submission-workflow";
import { LiveSessions } from "@/components/live-sessions";
import { SubmissionWorkflowUI } from "@/components/submission-workflow-ui";
import { CurrentlyWritingSection } from "@/components/currently-writing-section";
import { Link } from "wouter";
import { 
  DollarSign, 
  Users, 
  BookOpen, 
  MessageCircle, 
  TrendingUp, 
  Calendar,
  BarChart3,
  Eye,
  Star,
  FileText,
  Bot,
  Sparkles,
  PenTool,
  Wand2,
  Trash2
} from "lucide-react";

export default function AuthorDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: authorBooks = [], isLoading: booksLoading } = useQuery({
    queryKey: ["/api/author/books"],
    enabled: Boolean(user?.isAuthor),
  });

  // Delete book mutation
  const deleteBookMutation = useMutation({
    mutationFn: async (bookId: number) => {
      const response = await apiRequest("DELETE", `/api/books/${bookId}`);
      return response.json();
    },
    onSuccess: (data, bookId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      toast({
        title: "Book deleted",
        description: "The book has been permanently removed from your collection.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Unable to delete the book. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteBook = (bookId: number, bookTitle: string) => {
    deleteBookMutation.mutate(bookId);
  };

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/messages"],
    enabled: Boolean(user?.isAuthor),
  });

  const { data: liveSessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/live-sessions", user?.id],
    enabled: Boolean(user?.isAuthor && user?.id),
  });

  const makeAuthorMutation = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/user/make-author"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success!",
        description: "You are now registered as an author. You can start claiming your books.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to register as author",
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return <div>Loading...</div>;
  }

  if (!user.isAuthor) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card className="text-center">
          <CardContent className="p-8">
            <BookOpen className="w-16 h-16 text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-neutral-900 mb-4">Become an Author</h1>
            <p className="text-gray-600 mb-6">
              Join our platform as an author to connect with readers, monetize your expertise, 
              and create lasting impact through your books.
            </p>
            <Button 
              onClick={() => makeAuthorMutation.mutate()}
              disabled={makeAuthorMutation.isPending}
              size="lg"
            >
              {makeAuthorMutation.isPending ? "Registering..." : "Register as Author"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Mock stats - in production these would come from actual analytics
  const stats = {
    monthlyRevenue: 3247,
    activeReaders: 1432,
    totalBooks: (authorBooks as any[]).length,
    messagesSent: (messages as any[]).filter((m: any) => m.fromUserId === user.id).length,
    messagesReceived: (messages as any[]).filter((m: any) => m.toUserId === user.id).length,
    upcomingSessions: (liveSessions as any[]).filter((s: any) => new Date(s.scheduledAt) > new Date()).length
  };

  const recentMessages = (messages as any[])
    .filter((m: any) => m.toUserId === user.id)
    .slice(0, 5);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 min-h-screen pt-16 lg:pt-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-2">
            Author Dashboard
          </h1>
          <p className="text-gray-600">Manage your books, connect with readers, and track your impact</p>
        </div>

        {/* Author Tools */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/submissions">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-blue-900">Submissions</h3>
                  <p className="text-sm text-blue-700">Track book review status</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/live-sessions">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-purple-900">Live Sessions</h3>
                  <p className="text-sm text-purple-700">Schedule reader Q&As</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/messages">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-900">Messages</h3>
                  <p className="text-sm text-green-700">Connect with readers</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="bg-gradient-to-br from-violet-50 to-violet-100 border-violet-200 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/ai-assistant">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-violet-500 rounded-lg flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-violet-900">AI Assistant</h3>
                  <p className="text-sm text-violet-700">Enhance your writing</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* AI Tools Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-900 mb-4">AI Writing Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/ai-writing">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-cyan-500 rounded-lg flex items-center justify-center">
                    <PenTool className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-cyan-900">Writing Assistant</h3>
                    <p className="text-sm text-cyan-700">Grammar, style & content enhancement</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/ai-assistant">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-emerald-900">Document Analysis</h3>
                    <p className="text-sm text-emerald-700">Comprehensive manuscript review</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="bg-gradient-to-br from-rose-50 to-rose-100 border-rose-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/ai-assistant">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-rose-500 rounded-lg flex items-center justify-center">
                    <Wand2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-rose-900">Content Enhancement</h3>
                    <p className="text-sm text-rose-700">AI-powered plot & character development</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>
      </div>

      {/* Premium AI Features */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-900 mb-4">Premium AI Features</h2>
        <Card className="bg-gradient-to-br from-purple-50 to-indigo-100 border-purple-200 hover:shadow-lg transition-shadow cursor-pointer">
          <Link href="/ai-assistant">
            <CardContent className="p-4 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4 md:space-x-6">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-6 h-6 md:w-8 md:h-8 text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3 mb-2">
                      <h3 className="text-lg md:text-xl font-bold text-purple-900">AI Book Generator</h3>
                      <Badge className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white w-fit">Premium</Badge>
                    </div>
                    <p className="text-sm md:text-base text-purple-800 mb-2">Generate complete books from a single prompt with advanced customization</p>
                    <div className="grid grid-cols-2 md:flex md:flex-wrap gap-1 md:gap-2 text-xs md:text-sm text-purple-700">
                      <span>• Multiple genres</span>
                      <span>• Custom chapters</span>
                      <span>• Character dev</span>
                      <span>• Export formats</span>
                    </div>
                  </div>
                </div>
                <div className="text-center md:text-right flex-shrink-0">
                  <div className="text-2xl md:text-3xl font-bold text-purple-900">NEW</div>
                  <div className="text-xs md:text-sm text-purple-700">Click to explore</div>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Create Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-neutral-900 mb-6">Create</h2>
        
        {/* Currently Writing Section */}
        <CurrentlyWritingSection />

        {/* Create New Project Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/photo-story-creation">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900">Photo Story</h3>
                    <p className="text-sm text-blue-700">Create multimedia narratives</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/photo-story-creation?template=journal">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                    <PenTool className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-900">Journal</h3>
                    <p className="text-sm text-green-700">Daily reflections & entries</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-md transition-shadow cursor-pointer">
            <Link href="/create-book">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-purple-900">Book Project</h3>
                    <p className="text-sm text-purple-700">Traditional book publishing</p>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>
      </div>

      {/* Publishing Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/self-publishing">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-indigo-500 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-indigo-900">Self-Publishing</h3>
                    <p className="text-sm text-indigo-700">Publish directly to readers</p>
                  </div>
                </div>
                <Badge className="bg-indigo-600 text-white">New</Badge>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="bg-gradient-to-br from-rose-50 to-rose-100 border-rose-200 hover:shadow-md transition-shadow cursor-pointer">
          <Link href="/analytics">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-rose-500 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-rose-900">Analytics</h3>
                  <p className="text-sm text-rose-700">Track performance</p>
                </div>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Monthly Revenue</p>
                <p className="text-2xl font-bold text-green-600">${stats.monthlyRevenue}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Readers</p>
                <p className="text-2xl font-bold text-blue-600">{stats.activeReaders}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Published Books</p>
                <p className="text-2xl font-bold text-purple-600">{stats.totalBooks}</p>
              </div>
              <BookOpen className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Messages</p>
                <p className="text-2xl font-bold text-orange-600">{stats.messagesReceived}</p>
              </div>
              <MessageCircle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Books Overview */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xl font-semibold">My Books</span>
                <Link href="/book-editor">
                  <Button size="sm" className="w-full sm:w-auto">
                    <BookOpen className="w-4 h-4 mr-2" />
                    New Book
                  </Button>
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {booksLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  ))}
                </div>
              ) : (authorBooks as any[]).length > 0 ? (
                <div className="space-y-4">
                  {(authorBooks as any[]).map((book: any) => (
                    <div key={book.id} className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      {/* Mobile-first layout */}
                      <div className="space-y-3">
                        {/* Book title and status */}
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 dark:text-gray-100 text-lg leading-tight break-words">
                              {book.title}
                            </h4>
                            {book.status && (
                              <Badge 
                                variant={book.status === 'published' ? 'default' : 'secondary'}
                                className="mt-1 text-xs"
                              >
                                {book.status}
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        {/* Book metadata */}
                        <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span className="text-xs sm:text-sm">
                              {new Date(book.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <span className="hidden sm:inline">•</span>
                          <span className="text-xs sm:text-sm">
                            {book.chapterCount || 0} chapter{book.chapterCount === 1 ? '' : 's'}
                          </span>
                        </div>
                        
                        {/* Action buttons */}
                        <div className="flex flex-col sm:flex-row gap-2 pt-2">
                          <Link href={`/book-editor?bookId=${book.id}`} className="flex-1 sm:flex-none">
                            <Button size="sm" variant="outline" className="w-full sm:w-auto">
                              <PenTool className="w-4 h-4 mr-2" />
                              Edit Book
                            </Button>
                          </Link>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="w-full sm:w-auto text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-950"
                                disabled={deleteBookMutation.isPending}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="mx-4 max-w-md">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-left">Delete Book</AlertDialogTitle>
                                <AlertDialogDescription className="text-left">
                                  Are you sure you want to delete "{book.title}"? This action cannot be undone and will permanently remove the book, all its chapters, and any associated data.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                                <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteBook(book.id, book.title)}
                                  className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white"
                                  disabled={deleteBookMutation.isPending}
                                >
                                  {deleteBookMutation.isPending ? "Deleting..." : "Delete Book"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 px-4">
                  <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No books yet</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm sm:text-base max-w-sm mx-auto">
                    Start your writing journey by creating your first book.
                  </p>
                  <Link href="/book-editor">
                    <Button className="w-full sm:w-auto">
                      <BookOpen className="w-4 h-4 mr-2" />
                      Create Your First Book
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Recent Messages */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Messages</CardTitle>
            </CardHeader>
            <CardContent>
              {messagesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-3 bg-gray-200 rounded mb-1"></div>
                      <div className="h-2 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : recentMessages.length > 0 ? (
                <div className="space-y-3">
                  {recentMessages.map((message: any) => (
                    <div key={message.id} className="text-sm">
                      <p className="font-medium text-gray-900">{message.subject}</p>
                      <p className="text-gray-600 truncate">{message.content}</p>
                    </div>
                  ))}
                  <Link href="/messages">
                    <Button variant="outline" className="w-full mt-3">
                      View All Messages
                    </Button>
                  </Link>
                </div>
              ) : (
                <p className="text-gray-600 text-sm">No messages yet</p>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="w-4 h-4 mr-2" />
                Update Book Info
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <BarChart3 className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </div>
  );
}