import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { offlineContentManager } from "@/services/offline-content-manager";

import { 
  Download, 
  BookOpen, 
  Search, 
  Clock, 
  HardDrive,
  Trash2,
  RefreshCw,
  WifiOff,
  Filter
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ✅ Rename local type to avoid collision with service's type name
interface LocalOfflineBook {
  id: string;
  title: string;
  author?: string;
  genre?: string;
  chapters: any[];
  downloadedAt: Date;
  lastReadAt?: Date;
  progress?: number; // optional (service might not return it)
  size?: number;     // optional (service might not return it)
  coverImage?: string;
}

// ✅ Locally extend the manager's type for methods your code uses
type OfflineManager = typeof offlineContentManager & {
  removeBook: (bookId: string) => Promise<void>;
  clearAllBooks: () => Promise<void>;
  syncReadingProgress: () => Promise<void>;
};
const manager = offlineContentManager as OfflineManager;

export default function OfflineLibrary() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [offlineBooks, setOfflineBooks] = useState<LocalOfflineBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [filterGenre, setFilterGenre] = useState("all");
  const [totalSize, setTotalSize] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load offline books
  useEffect(() => {
    const loadOfflineBooks = async () => {
      try {
        setLoading(true);
        const raw = await offlineContentManager.getOfflineBooks();

        // ✅ Normalize into our local shape with defaults
        const books: LocalOfflineBook[] = (raw as any[]).map((b) => ({
          id: b.id,
          title: b.title,
          author: b.author,
          genre: b.genre,
          chapters: Array.isArray(b.chapters) ? b.chapters : [],
          downloadedAt: b.downloadedAt ? new Date(b.downloadedAt) : new Date(),
          lastReadAt: b.lastReadAt ? new Date(b.lastReadAt) : undefined,
          progress: typeof b.progress === "number" ? b.progress : 0,
          size: typeof b.size === "number" ? b.size : 0,
          coverImage: b.coverImage,
        }));

        setOfflineBooks(books);

        // ✅ Calculate total storage size using the normalized list
        const size = books.reduce((total, book) => total + (book.size || 0), 0);
        setTotalSize(size);
      } catch (error) {
        console.error('Error loading offline books:', error);
        toast({
          title: "Error",
          description: "Failed to load offline books",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadOfflineBooks();
  }, [toast]);

  const handleDeleteBook = async (bookId: string) => {
    try {
      await manager.removeBook(bookId); // ✅ typed extension
      setOfflineBooks(prev => prev.filter(book => book.id !== bookId));

      // Update total size
      const removedBook = offlineBooks.find(book => book.id === bookId);
      if (removedBook) {
        setTotalSize(prev => prev - (removedBook.size || 0));
      }

      toast({
        title: "Book Removed",
        description: "Book removed from offline storage",
      });
    } catch (error) {
      console.error('Error removing book:', error);
      toast({
        title: "Error",
        description: "Failed to remove book",
        variant: "destructive",
      });
    }
  };

  const handleClearAllBooks = async () => {
    try {
      await manager.clearAllBooks(); // ✅ typed extension
      setOfflineBooks([]);
      setTotalSize(0);

      toast({
        title: "All Books Removed",
        description: "All offline books have been removed",
      });
    } catch (error) {
      console.error('Error clearing books:', error);
      toast({
        title: "Error",
        description: "Failed to clear offline books",
        variant: "destructive",
      });
    }
  };

  const handleSyncReadingProgress = async () => {
    if (!isOnline) {
      toast({
        title: "Offline",
        description: "Connect to internet to sync reading progress",
        variant: "destructive",
      });
      return;
    }

    try {
      await manager.syncReadingProgress(); // ✅ typed extension
      toast({
        title: "Synced",
        description: "Reading progress has been synced",
      });
    } catch (error) {
      console.error('Error syncing progress:', error);
      toast({
        title: "Sync Failed",
        description: "Failed to sync reading progress",
        variant: "destructive",
      });
    }
  };

  // Filter and sort books
  const filteredBooks = offlineBooks
    .filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (book.author?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
      const matchesGenre = filterGenre === "all" || book.genre === filterGenre;
      return matchesSearch && matchesGenre;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "recent":
          return new Date(b.lastReadAt || b.downloadedAt).getTime() - 
                 new Date(a.lastReadAt || a.downloadedAt).getTime();
        case "title":
          return a.title.localeCompare(b.title);
        case "progress":
          return (b.progress || 0) - (a.progress || 0);
        case "size":
          return (b.size || 0) - (a.size || 0);
        default:
          return 0;
      }
    });

  // ✅ Get unique genres as string[] (type guard ensures not undefined)
  const genres: string[] = Array.from(
    new Set(
      offlineBooks
        .map(book => book.genre)
        .filter((g): g is string => Boolean(g))
    )
  );

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">Loading offline library...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 pt-8 pb-20">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
              <WifiOff className="w-6 h-6" />
              Offline Library
            </h1>
            <p className="text-muted-foreground">
              Read your downloaded books without an internet connection
            </p>
          </div>

          {/* Storage Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HardDrive className="w-5 h-5" />
                Storage Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center space-y-1">
                  <div className="text-2xl font-bold text-primary">{offlineBooks.length}</div>
                  <div className="text-sm text-muted-foreground">Books</div>
                </div>
                <div className="text-center space-y-1">
                  <div className="text-2xl font-bold text-primary">{formatFileSize(totalSize)}</div>
                  <div className="text-sm text-muted-foreground">Total Size</div>
                </div>
                <div className="text-center space-y-1">
                  <div className="text-2xl font-bold text-primary">
                    {offlineBooks.filter(book => (book.progress || 0) > 0).length}
                  </div>
                  <div className="text-sm text-muted-foreground">In Progress</div>
                </div>
                <div className="text-center space-y-1">
                  <div className="text-2xl font-bold text-primary">
                    {offlineBooks.filter(book => (book.progress || 0) >= 100).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Completed</div>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSyncReadingProgress}
                  disabled={!isOnline}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  Sync Progress
                </Button>

                {offlineBooks.length > 0 && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleClearAllBooks}
                    className="flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear All
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Search and Filters */}
          {offlineBooks.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        placeholder="Search books..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full md:w-48">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recent">Recently Read</SelectItem>
                      <SelectItem value="title">Title A-Z</SelectItem>
                      <SelectItem value="progress">Progress</SelectItem>
                      <SelectItem value="size">File Size</SelectItem>
                    </SelectContent>
                  </Select>

                  {genres.length > 0 && (
                    <Select value={filterGenre} onValueChange={setFilterGenre}>
                      <SelectTrigger className="w-full md:w-48">
                        <Filter className="w-4 h-4 mr-2" />
                        <SelectValue placeholder="All genres" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Genres</SelectItem>
                        {genres.map((genre) => (
                          <SelectItem key={genre} value={genre}>
                            {genre}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Books Grid */}
          {filteredBooks.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Download className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Offline Books</h3>
                <p className="text-muted-foreground mb-4">
                  {offlineBooks.length === 0 
                    ? "Download books from your library to read offline"
                    : "No books match your search criteria"
                  }
                </p>
                <Button onClick={() => setLocation('/author-books')}>
                  Browse Library
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBooks.map((book) => (
                <Card key={book.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1 min-w-0">
                        <CardTitle className="text-lg truncate">{book.title}</CardTitle>
                        <CardDescription className="truncate">
                          {book.author || 'Unknown Author'}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteBook(book.id)}
                        className="shrink-0 ml-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {book.genre && (
                        <Badge variant="secondary" className="text-xs">
                          {book.genre}
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs">
                        {book.chapters.length} chapters
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {formatFileSize(book.size || 0)}
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{Math.round(book.progress || 0)}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${book.progress || 0}%` }}
                        />
                      </div>
                    </div>

                    {/* Last Read */}
                    {book.lastReadAt && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>
                          Last read {new Date(book.lastReadAt).toLocaleDateString()}
                        </span>
                      </div>
                    )}

                    {/* Action Button */}
                    <Button
                      onClick={() => setLocation(`/mobile-reader/${book.id}`)}
                      className="w-full"
                    >
                      <BookOpen className="w-4 h-4 mr-2" />
                      {(book.progress || 0) > 0 ? 'Continue Reading' : 'Start Reading'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
