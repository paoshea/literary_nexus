import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import { 
  BookOpen, 
  Eye,
  Edit,
  Trash2,
  Plus,
  Calendar,
  Users,
  FileText,
  Star
} from "lucide-react";
import { InspirationalQuote } from "@/components/inspirational-quote";

export default function AuthorBooks() {
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch regular books
  const { data: authorBooks = [], isLoading: booksLoading, error: booksError } = useQuery({
    queryKey: ["/api/author/books"],
    enabled: Boolean(user?.isAuthor),
  });

  // Fetch quote books (photo stories)
  const { data: quoteBooks = [], isLoading: quoteBooksLoading, error: quoteBooksError } = useQuery({
    queryKey: ["/api/photo-stories"],
    enabled: Boolean(user?.isAuthor),
  });

  // Debug logging (removed for production)

  // Filter and transform quote books
  const filteredQuoteBooks = (quoteBooks as any[])
    .filter((story: any) => story.template === 'quote_book')
    .map((story: any) => {
      // Family Book of Favorite Quotes can only be deleted by platform admins
      const isFamilyBook = story.id === 12 || story.title === "Family Book of Favorite Quotes";
      const canDelete = !isFamilyBook || user?.isPlatformAdmin;
      
      return {
        ...story,
        type: 'quote_book',
        description: story.description || 'A collection of meaningful quotes',
        status: 'draft',
        createdAt: story.createdAt,
        chapterCount: 0,
        canDelete
      };
    });

  // Combine regular books and quote books
  const allBooks = [
    ...(authorBooks as any[]).map((book: any) => ({ ...book, type: 'regular_book' })),
    ...filteredQuoteBooks
  ];

  const books = allBooks;

  // Delete book mutation (handles both regular books and quote books)
  const deleteBookMutation = useMutation({
    mutationFn: async ({ bookId, bookType }: { bookId: number; bookType: string }) => {
      if (bookType === 'quote_book') {
        const response = await apiRequest("DELETE", `/api/photo-stories/${bookId}`);
        return response.json();
      } else {
        const response = await apiRequest("DELETE", `/api/books/${bookId}`);
        return response.json();
      }
    },
    onSuccess: (data, { bookType }) => {
      // Invalidate both queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/photo-stories"] });
      toast({
        title: "Book deleted",
        description: `The ${bookType === 'quote_book' ? 'quote book' : 'book'} has been permanently removed from your collection.`,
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

  const handleDeleteBook = (bookId: number, bookTitle: string, bookType: string = 'regular_book') => {
    deleteBookMutation.mutate({ bookId, bookType });
  };

  if (!user?.isAuthor) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card className="text-center">
          <CardContent className="p-8">
            <BookOpen className="w-16 h-16 text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-neutral-900 mb-4">Author Access Required</h1>
            <p className="text-gray-600 mb-6">
              You need to be registered as an author to access this page.
            </p>
            <Button asChild>
              <Link href="/author-dashboard">Go to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (booksLoading || quoteBooksLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-literary min-h-screen pt-20 lg:pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Enhanced Header with Literary Glassmorphic Styling */}
        <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="font-display text-4xl font-bold text-primary-amber mb-3 flex items-center gap-3">
              <div className="w-10 h-10 glass-widget bg-gradient-to-br from-amber-100/80 to-amber-200/60 rounded-xl shadow-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-amber-600" />
              </div>
              My Books
            </h1>
            <p className="font-body text-text-secondary">Manage all your authored projects and track their progress</p>
          </div>
          <Button asChild className="glass-button touch-target font-body font-semibold">
            <Link href="/create-book">
              <Plus className="w-4 h-4 mr-2" />
              Create New Book
            </Link>
          </Button>
        </div>

        {/* Enhanced Books Grid with Glassmorphic Design */}
        {books.length === 0 ? (
          <Card className="glass-card text-center py-16 content-reveal">
            <CardContent>
              <div className="w-24 h-24 glass-widget bg-gradient-to-br from-gray-100/80 to-gray-200/60 rounded-xl shadow-lg flex items-center justify-center mx-auto mb-8">
                <BookOpen className="w-12 h-12 text-gray-500" />
              </div>
              <h2 className="font-display text-3xl font-semibold text-primary-amber mb-4">No Books Yet</h2>
              <p className="font-body text-text-secondary mb-8 max-w-md mx-auto text-lg leading-relaxed">
                Start your writing journey by creating your first book. Choose from traditional books, 
                journals, or multimedia photo stories.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild className="glass-button touch-target font-body font-semibold">
                  <Link href="/create-book">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Book
                  </Link>
                </Button>
                <Button variant="outline" asChild className="glass-button border-primary-amber/50 text-primary-amber hover:bg-primary-amber/10 touch-target font-body font-semibold">
                  <Link href="/photo-story-creation">
                    <FileText className="w-4 h-4 mr-2" />
                    Start Photo Story
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book: any) => (
              <Card 
                key={book.id} 
                className="glass-card group hover:glass-hover-effect content-reveal swipeable cursor-pointer"
                onClick={() => window.location.href = `/book-editor/${book.id}`}
              >
                <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
                <CardHeader className="pb-3 relative z-10">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="font-display text-xl line-clamp-2 text-primary-amber group-hover:text-amber-600 transition-colors">{book.title}</CardTitle>
                      <div className="flex items-center gap-2 mt-3">
                        <Badge variant={book.status === 'published' ? 'default' : 'secondary'} className="font-body">
                          {book.status}
                        </Badge>
                        {book.featured && (
                          <Badge variant="outline" className="text-amber-600 border-amber-600 font-body">
                            <Star className="w-3 h-3 mr-1" />
                            Featured
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4 relative z-10">
                  {book.description && (
                    <p className="font-body text-text-secondary text-sm line-clamp-3">{book.description}</p>
                  )}
                  
                  <div className="flex justify-between font-body text-sm text-text-secondary">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(book.createdAt).toLocaleDateString()}
                    </div>
                    {book.views !== undefined && (
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {book.views} views
                      </div>
                    )}
                  </div>

                  {book.collaborators && book.collaborators.length > 0 && (
                    <div className="flex items-center gap-1 font-body text-sm text-text-secondary">
                      <Users className="w-4 h-4" />
                      {book.collaborators.length} collaborator{book.collaborators.length !== 1 ? 's' : ''}
                    </div>
                  )}
                  
                  <div className="flex gap-2 pt-2" onClick={(e) => e.stopPropagation()}>
                    <Button size="sm" variant="outline" asChild className="flex-1 glass-button border-primary-amber/50 text-primary-amber hover:bg-primary-amber/10 font-body">
                      <Link href={book.type === 'quote_book' ? `/quote-books/${book.id}` : `/book/${book.id}/view`}>
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Link>
                    </Button>
                    
                    <Button size="sm" asChild className="flex-1 glass-button font-body">
                      <Link href={book.type === 'quote_book' ? `/quote-books/${book.id}` : `/book-editor/${book.id}`}>
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Link>
                    </Button>
                    
                    {book.canDelete !== false && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Book</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{book.title}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteBook(book.id, book.title, book.type)}
                              className="bg-red-600 hover:bg-red-700"
                              disabled={deleteBookMutation.isPending}
                            >
                              {deleteBookMutation.isPending ? "Deleting..." : "Delete"}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-neutral-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/create-book">
                <CardContent className="p-6 text-center">
                  <Plus className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Create New Book</h3>
                  <p className="text-sm text-gray-600">Start a new traditional book project</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/photo-story-creation">
                <CardContent className="p-6 text-center">
                  <FileText className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Photo Story</h3>
                  <p className="text-sm text-gray-600">Create multimedia narratives</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/submissions">
                <CardContent className="p-6 text-center">
                  <BookOpen className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Submit for Review</h3>
                  <p className="text-sm text-gray-600">Submit your work for publication</p>
                </CardContent>
              </Link>
            </Card>
          </div>
        </div>

      </div>
    </div>
  );
}