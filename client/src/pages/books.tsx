import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  BookOpen,
  Search,
  Clock,
  Star,
  Eye,
  Filter,
  Book,
  BarChart3,
  FileText,
  Users,
  Calendar,
  TrendingUp
} from "lucide-react";

interface ReadingProgress {
  progressPercentage: number;
  lastReadAt?: string;
}

interface Book {
  id: number;
  title: string;
  author?: string;
  /** Some APIs may return `authorName`; keep optional for compatibility */
  authorName?: string;
  description: string;
  category: string;
  publishedYear: number;
  status: string;
  coverImageUrl?: string;
  /** Optional; omit when not available (never set to null) */
  readingProgress?: ReadingProgress;
  collaborators?: number;
  totalChapters?: number;
}

interface UserBookProgress {
  bookId: number;
  progressPercentage: number;
  lastReadAt?: string;
}

export default function Books() {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Role-based access
  const userRole = user?.platformRole || 'reader';
  const isAuthor = user?.isAuthor || userRole === 'author';
  const isPublisher = userRole === 'publisher';
  const isReader = userRole === 'reader';

  // Fetch all books (including drafts)
  const { data: books = [], isLoading } = useQuery<Book[]>({
    queryKey: ['/api/books'],
    enabled: isAuthenticated,
  });

  // Fetch user's own books (including drafts)
  const { data: userOwnedBooks = [] } = useQuery<Book[]>({
    queryKey: ['/api/author/books'],
    enabled: isAuthenticated,
  });

  // Fetch user's reading progress
  const { data: userBooks = [] } = useQuery<UserBookProgress[]>({
    queryKey: ['/api/user/books'],
    enabled: isAuthenticated,
  });

  // Fetch categories
  const categories = ["all", "Technology", "Fiction", "Science", "Business", "Education", "Health"];

  // Combine all books (published + user's drafts)
  const allBooks: Book[] = Array.from(new Map([...books, ...userOwnedBooks].map(book => [book.id, book])).values());

  // Filter books based on search and category
  const filteredBooks: Book[] = allBooks.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (book.author || book.authorName || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || book.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Get books with reading progress
  const booksWithProgress: Book[] = filteredBooks.map((book) => {
    const progress = userBooks.find((ub) => ub.bookId === book.id);
    return {
      ...book,
      readingProgress: progress
        ? {
            progressPercentage: progress.progressPercentage ?? 0,
            lastReadAt: progress.lastReadAt,
          }
        : undefined, // do NOT set to null to keep typing consistent
    };
  });

  // Separate books into categories
  const currentlyReading = booksWithProgress.filter(
    (book) =>
      !!book.readingProgress &&
      book.readingProgress.progressPercentage > 0 &&
      book.readingProgress.progressPercentage < 100
  );

  const availableBooks = booksWithProgress.filter(
    (book) => !book.readingProgress || book.readingProgress.progressPercentage === 0
  );

  const completedBooks = booksWithProgress.filter(
    (book) => !!book.readingProgress && book.readingProgress.progressPercentage === 100
  );

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in to access books</h1>
          <Button asChild>
            <Link href="/api/login">Log In</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="mt-2 text-gray-600">Loading books...</p>
        </div>
      </div>
    );
  }

  const BookCard = ({ book }: { book: Book }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold line-clamp-2">{book.title}</CardTitle>
            <CardDescription className="text-sm text-gray-600 mt-1">
              by {book.author || book.authorName || 'Unknown Author'}
            </CardDescription>
          </div>
          {book.coverImageUrl && (
            <img 
              src={book.coverImageUrl} 
              alt={book.title}
              className="w-16 h-20 object-cover rounded ml-3"
            />
          )}
        </div>

        <div className="flex items-center gap-2 mt-2">
          <Badge variant="secondary" className="text-xs">{book.category || 'General'}</Badge>
          {book.publishedYear && <Badge variant="outline" className="text-xs">{book.publishedYear}</Badge>}
          {book.status === 'published' && <Badge className="text-xs bg-green-100 text-green-800">Published</Badge>}
          {book.status === 'draft' && <Badge variant="outline" className="text-xs text-orange-600 border-orange-300">Draft</Badge>}
          {(!book.status || book.status === 'in_progress') && <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">In Progress</Badge>}
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-sm text-gray-600 line-clamp-2 mb-4">{book.description}</p>

        {book.readingProgress && (
          <div className="mb-4">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-gray-500">Progress</span>
              <span className="text-xs text-gray-500">{book.readingProgress.progressPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${book.readingProgress.progressPercentage}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button asChild className="flex-1">
            <Link href={`/books/${book.id}/read`}>
              <Book className="w-4 h-4 mr-2" />
              {book.readingProgress && book.readingProgress.progressPercentage > 0 ? 'Continue Reading' : 'Start Reading'}
            </Link>
          </Button>

          <Button variant="outline" size="sm" asChild>
            <Link href={`/book/${book.id}/view`}>
              <Eye className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        {book.readingProgress?.lastReadAt && (
          <p className="text-xs text-gray-500 mt-2">
            <Clock className="w-3 h-3 inline mr-1" />
            Last read {new Date(book.readingProgress.lastReadAt).toLocaleDateString()}
          </p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-8 pt-20 lg:pt-16">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          {isAuthor ? "Your Library & Reading Experience" : 
           isPublisher ? "Books & Editorial Review" : 
           "Book Library"}
        </h1>
        <p className="text-gray-600">
          {isAuthor ? "Access your published works and discover new books with professional reading tools" :
           isPublisher ? "Review manuscripts and published books with advanced annotation capabilities" :
           "Discover and read books with our enhanced digital reading experience"}
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex gap-4 items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search books..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === "all" ? "All Categories" : category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Cards for Authors/Publishers */}
      {(isAuthor || isPublisher) && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Books</p>
                  <p className="text-2xl font-bold">{books.length}</p>
                </div>
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">In Progress</p>
                  <p className="text-2xl font-bold">{currentlyReading.length}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold">{completedBooks.length}</p>
                </div>
                <Star className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Reading Analytics</p>
                  <Button variant="ghost" size="sm" asChild className="p-0 h-auto">
                    <Link href="/analytics">View</Link>
                  </Button>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Book Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All Books ({filteredBooks.length})</TabsTrigger>
          <TabsTrigger value="reading">Reading ({currentlyReading.length})</TabsTrigger>
          <TabsTrigger value="available">Available ({availableBooks.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedBooks.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
          {filteredBooks.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No books found</h3>
              <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="reading" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentlyReading.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
          {currentlyReading.length === 0 && (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No books in progress</h3>
              <p className="text-gray-600">Start reading a book to see it here.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="available" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
          {completedBooks.length === 0 && (
            <div className="text-center py-12">
              <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No completed books</h3>
              <p className="text-gray-600">Finish reading a book to see it here.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <div className="mt-12 p-6 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {isAuthor && (
            <Button variant="outline" asChild>
              <Link href="/create-book">
                <FileText className="w-4 h-4 mr-2" />
                Create New Book
              </Link>
            </Button>
          )}

          <Button variant="outline" asChild>
            <Link href="/search">
              <Search className="w-4 h-4 mr-2" />
              Advanced Search
            </Link>
          </Button>

          {(isAuthor || isPublisher) && (
            <Button variant="outline" asChild>
              <Link href="/analytics">
                <BarChart3 className="w-4 h-4 mr-2" />
                Reading Analytics
              </Link>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
