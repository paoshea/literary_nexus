import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Book, User, FileText, Clock, Star, Crown, Zap, MessageSquare, Users } from "lucide-react";
import { Link, useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";

export default function SearchPage() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Search results query
  const { data: searchResults, isLoading, error } = useQuery({
    queryKey: ["/api/search", searchQuery, activeTab],
    queryFn: async () => {
      const params = new URLSearchParams({
        q: searchQuery,
        limit: "20"
      });
      const response = await apiRequest("GET", `/api/search?${params.toString()}`);
      return response.json();
    },
    enabled: searchQuery.length >= 2,
    staleTime: 30000, // Cache for 30 seconds
  });

  // Type-safe access to search results
  const typedResults = searchResults as {
    books?: Array<any>;
    authors?: Array<any>;
    chapters?: Array<any>;
    forumPosts?: Array<any>;
    bookClubs?: Array<any>;
    totalResults?: number;
  } | undefined;

  // Safe accessors with fallbacks
  const books = typedResults?.books || [];
  const authors = typedResults?.authors || [];
  const chapters = typedResults?.chapters || [];
  const forumPosts = typedResults?.forumPosts || [];
  const bookClubs = typedResults?.bookClubs || [];

  // Debug logging
  useEffect(() => {
    if (searchQuery.length >= 2) {
      console.log('Search state:', {
        searchQuery,
        isLoading,
        error,
        searchResults,
        books: books.length,
        authors: authors.length,
        chapters: chapters.length
      });
    }
  }, [searchQuery, isLoading, error, searchResults, books.length, authors.length, chapters.length]);

  // Search suggestions
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchQuery.length >= 1) {
        try {
          const response = await apiRequest("GET", `/api/search/suggestions?q=${encodeURIComponent(searchQuery)}&limit=5`);
          const data = await response.json();
          setSuggestions(data.suggestions || []);
          setShowSuggestions(true);
        } catch (error) {
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setShowSuggestions(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
  };

  const totalResults = books.length + authors.length + chapters.length + forumPosts.length + bookClubs.length;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Search Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Search Platform</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Discover books, authors, and content across the platform
        </p>

        {/* Search Input with Suggestions */}
        <div className="relative max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search for books, authors, or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setShowSuggestions(suggestions.length > 0)}
              className="pl-10 pr-4 py-2 text-lg"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setShowSuggestions(false);
                }
              }}
            />
          </div>

          {/* Search Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-md last:rounded-b-md"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  <Search className="inline h-3 w-3 mr-2 text-gray-400" />
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Search Results */}
      {searchQuery.length >= 2 && (
        <div>
          {/* Results Summary */}
          <div className="mb-6">
            {isLoading ? (
              <p className="text-gray-600 dark:text-gray-400">Searching...</p>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">
                {totalResults > 0 
                  ? `Found ${totalResults} result${totalResults !== 1 ? 's' : ''} for "${searchQuery}"`
                  : `No results found for "${searchQuery}"`
                }
              </p>
            )}
          </div>

          {/* Results Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="flex flex-wrap gap-1 h-auto">
              <TabsTrigger value="all" className="text-xs sm:text-sm px-2 sm:px-3">
                All {totalResults > 0 && `(${totalResults})`}
              </TabsTrigger>
              <TabsTrigger value="books" className="text-xs sm:text-sm px-2 sm:px-3">
                <Book className="h-3 w-3 mr-1" />Books {books.length > 0 && `(${books.length})`}
              </TabsTrigger>
              <TabsTrigger value="authors" className="text-xs sm:text-sm px-2 sm:px-3">
                <User className="h-3 w-3 mr-1" />Authors {authors.length > 0 && `(${authors.length})`}
              </TabsTrigger>
              <TabsTrigger value="chapters" className="text-xs sm:text-sm px-2 sm:px-3">
                <FileText className="h-3 w-3 mr-1" />Chapters {chapters.length > 0 && `(${chapters.length})`}
              </TabsTrigger>
              <TabsTrigger value="forum" className="text-xs sm:text-sm px-2 sm:px-3">
                <MessageSquare className="h-3 w-3 mr-1" />Forum {forumPosts.length > 0 && `(${forumPosts.length})`}
              </TabsTrigger>
              <TabsTrigger value="clubs" className="text-xs sm:text-sm px-2 sm:px-3">
                <Users className="h-3 w-3 mr-1" />Clubs {bookClubs.length > 0 && `(${bookClubs.length})`}
              </TabsTrigger>
            </TabsList>

            {/* All Results Tab */}
            <TabsContent value="all" className="space-y-6">
              {isLoading && (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-400">Searching...</p>
                </div>
              )}
              
              {error && (
                <div className="text-center py-8">
                  <p className="text-red-600 dark:text-red-400">Error: {error.message}</p>
                </div>
              )}

              {!isLoading && searchResults && (
                <>
                  {/* Debug info */}
                  {process.env.NODE_ENV === 'development' && (
                    <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded text-xs">
                      Debug: Books: {books.length}, Authors: {authors.length}, Chapters: {chapters.length}
                    </div>
                  )}
                  
                  {/* Books Section */}
                  {books.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <Book className="h-5 w-5 mr-2" />
                        Books ({books.length})
                      </h3>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {books.slice(0, 6).map((book: any) => (
                          <BookCard key={book.id} book={book} />
                        ))}
                      </div>
                      {books.length > 6 && (
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setActiveTab("books")}
                        >
                          View all {books.length} books
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Authors Section */}
                  {authors.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <User className="h-5 w-5 mr-2" />
                        Authors ({authors.length})
                      </h3>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {authors.slice(0, 6).map((author: any) => (
                          <AuthorCard key={author.id} author={author} />
                        ))}
                      </div>
                      {authors.length > 6 && (
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setActiveTab("authors")}
                        >
                          View all {authors.length} authors
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Chapters Section */}
                  {chapters.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <FileText className="h-5 w-5 mr-2" />
                        Chapters ({chapters.length})
                      </h3>
                      <div className="space-y-4">
                        {chapters.slice(0, 5).map((chapter: any) => (
                          <ChapterCard key={chapter.id} chapter={chapter} />
                        ))}
                      </div>
                      {chapters.length > 5 && (
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setActiveTab("chapters")}
                        >
                          View all {chapters.length} chapters
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Forum Posts Section */}
                  {forumPosts.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <MessageSquare className="h-5 w-5 mr-2" />
                        Forum Discussions ({forumPosts.length})
                      </h3>
                      <div className="space-y-3">
                        {forumPosts.slice(0, 4).map((post: any) => (
                          <Link key={post.id} href="/community-forum">
                            <Card className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardContent className="p-4">
                                <h4 className="font-medium line-clamp-1 mb-1">{post.title}</h4>
                                <p className="text-sm text-muted-foreground line-clamp-2">{post.content}</p>
                                <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                                  <span>{post.replyCount || 0} replies</span>
                                  <span>{post.likeCount || 0} likes</span>
                                </div>
                              </CardContent>
                            </Card>
                          </Link>
                        ))}
                      </div>
                      {forumPosts.length > 4 && (
                        <Button variant="outline" className="mt-4" onClick={() => setActiveTab("forum")}>
                          View all {forumPosts.length} forum posts
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Book Clubs Section */}
                  {bookClubs.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <Users className="h-5 w-5 mr-2" />
                        Book Clubs ({bookClubs.length})
                      </h3>
                      <div className="grid gap-3 md:grid-cols-2">
                        {bookClubs.slice(0, 4).map((club: any) => (
                          <Link key={club.id} href="/book-clubs">
                            <Card className="cursor-pointer hover:shadow-md transition-shadow h-full">
                              <CardContent className="p-4">
                                <h4 className="font-medium line-clamp-1 mb-1">{club.name}</h4>
                                {club.description && (
                                  <p className="text-sm text-muted-foreground line-clamp-2">{club.description}</p>
                                )}
                                {club.category && (
                                  <Badge variant="outline" className="text-xs mt-2">{club.category}</Badge>
                                )}
                              </CardContent>
                            </Card>
                          </Link>
                        ))}
                      </div>
                      {bookClubs.length > 4 && (
                        <Button variant="outline" className="mt-4" onClick={() => setActiveTab("clubs")}>
                          View all {bookClubs.length} book clubs
                        </Button>
                      )}
                    </div>
                  )}

                  {/* No results message */}
                  {books.length === 0 && authors.length === 0 && chapters.length === 0 && forumPosts.length === 0 && bookClubs.length === 0 && (
                    <div className="text-center py-12">
                      <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                        No results found
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        Nothing matches "{searchQuery}"
                      </p>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        <p>Try:</p>
                        <ul className="mt-2 space-y-1">
                          <li>• Different keywords or spelling</li>
                          <li>• Broader search terms</li>
                          <li>• Author names or book titles</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </>
              )}
            </TabsContent>

            {/* Books Tab */}
            <TabsContent value="books">
              {books.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {books.map((book: any) => (
                    <BookCard key={book.id} book={book} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No books found for "{searchQuery}"
                </p>
              )}
            </TabsContent>

            {/* Authors Tab */}
            <TabsContent value="authors">
              {authors.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {authors.map((author: any) => (
                    <AuthorCard key={author.id} author={author} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No authors found for "{searchQuery}"
                </p>
              )}
            </TabsContent>

            {/* Chapters Tab */}
            <TabsContent value="chapters">
              {chapters.length > 0 ? (
                <div className="space-y-4">
                  {chapters.map((chapter: any) => (
                    <ChapterCard key={chapter.id} chapter={chapter} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No chapters found for "{searchQuery}"
                </p>
              )}
            </TabsContent>

            {/* Forum Tab */}
            <TabsContent value="forum">
              {forumPosts.length > 0 ? (
                <div className="space-y-3">
                  {forumPosts.map((post: any) => (
                    <Link key={post.id} href="/community-forum">
                      <Card className="cursor-pointer hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <h4 className="font-medium mb-1">{post.title}</h4>
                          <p className="text-sm text-muted-foreground line-clamp-3">{post.content}</p>
                          <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                            <span><MessageSquare className="inline h-3 w-3 mr-1" />{post.replyCount || 0} replies</span>
                            <span>{post.likeCount || 0} likes</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No forum posts found for "{searchQuery}"
                </p>
              )}
            </TabsContent>

            {/* Book Clubs Tab */}
            <TabsContent value="clubs">
              {bookClubs.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {bookClubs.map((club: any) => (
                    <Link key={club.id} href="/book-clubs">
                      <Card className="cursor-pointer hover:shadow-md transition-shadow h-full">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900">
                              <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium">{club.name}</h4>
                              {club.description && (
                                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{club.description}</p>
                              )}
                              <div className="flex gap-2 mt-2">
                                {club.category && <Badge variant="outline" className="text-xs">{club.category}</Badge>}
                                {club.privacy && <Badge variant="secondary" className="text-xs">{club.privacy}</Badge>}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No book clubs found for "{searchQuery}"
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Search Tips */}
      {searchQuery.length < 2 && (
        <div className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle>Search Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">What you can search for:</h4>
                <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <li>• Book titles and descriptions</li>
                  <li>• Author names</li>
                  <li>• Chapter content and titles</li>
                  <li>• ISBN numbers</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Search examples:</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="cursor-pointer" onClick={() => handleSearch("machine learning")}>
                    machine learning
                  </Badge>
                  <Badge variant="secondary" className="cursor-pointer" onClick={() => handleSearch("javascript")}>
                    javascript
                  </Badge>
                  <Badge variant="secondary" className="cursor-pointer" onClick={() => handleSearch("fiction")}>
                    fiction
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

// Book Card Component
function BookCard({ book }: { book: any }) {
  const formatDate = (dateString: string) => {
    if (!dateString) return null;
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return null;
    }
  };

  const publishedDate = formatDate(book.publishedAt || book.createdAt);
  const statusColor = book.status === 'published' ? 'bg-green-100 text-green-800' : 
                     book.status === 'draft' ? 'bg-yellow-100 text-yellow-800' : 
                     'bg-gray-100 text-gray-800';

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-12 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex-shrink-0 flex items-center justify-center">
            <Book className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-1">
              <h4 className="font-medium truncate">{book.title}</h4>
              {book.relevanceScore && (
                <div className="flex items-center text-xs text-gray-500 ml-2">
                  <Star className="h-3 w-3 mr-1" />
                  {book.relevanceScore}/3
                </div>
              )}
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
              by {book.author}
            </p>
            
            {book.description && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 line-clamp-2">
                {book.description}
              </p>
            )}
            
            <div className="flex items-center mt-2 space-x-2 text-xs">
              <Badge variant="outline">{book.category || 'General'}</Badge>
              <Badge className={`${statusColor} border-0`}>
                {book.status || 'Draft'}
              </Badge>
              {publishedDate && (
                <div className="flex items-center text-gray-500">
                  <Clock className="h-3 w-3 mr-1" />
                  {publishedDate}
                </div>
              )}
              {book.isbn && (
                <div className="text-gray-500 truncate">
                  ISBN: {book.isbn.substring(0, 20)}...
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Author Card Component
function AuthorCard({ author }: { author: any }) {
  const displayName = `${author.firstName || ''} ${author.lastName || ''}`.trim() || 'Anonymous';
  
  const formatDate = (dateString: string) => {
    if (!dateString) return null;
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return null;
    }
  };

  const joinDate = formatDate(author.createdAt);
  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'enterprise': return 'bg-purple-100 text-purple-800';
      case 'professional': return 'bg-blue-100 text-blue-800';
      case 'basic': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isFoundingMember = author.isFoundingAuthor || author.lifetimeMembership;
  
  return (
    <Link href={`/profile/${author.id}`}>
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex-shrink-0 flex items-center justify-center relative">
            <User className="h-6 w-6 text-white" />
            {isFoundingMember && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                <Crown className="h-2 w-2 text-yellow-800" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-medium truncate">{displayName}</h4>
              {author.relevanceScore && (
                <div className="flex items-center text-xs text-gray-500">
                  <Star className="h-3 w-3 mr-1" />
                  {author.relevanceScore}/3
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-1 mb-1">
              <span className="text-sm text-gray-600 dark:text-gray-400">Author</span>
              {isFoundingMember && (
                <Badge className="bg-yellow-100 text-yellow-800 border-0 text-xs">
                  Founding Member #{author.foundingMemberNumber || 'Early'}
                </Badge>
              )}
            </div>
            
            {author.email && (
              <p className="text-xs text-gray-500 dark:text-gray-500 truncate mb-2">
                {author.email}
              </p>
            )}
            
            <div className="flex items-center space-x-2 text-xs">
              <Badge className={`${getTierColor(author.subscriptionTier)} border-0`}>
                {author.subscriptionTier?.charAt(0).toUpperCase() + author.subscriptionTier?.slice(1) || 'Free'}
              </Badge>
              {joinDate && (
                <div className="flex items-center text-gray-500">
                  <Clock className="h-3 w-3 mr-1" />
                  Joined {joinDate}
                </div>
              )}
              {author.aiUsageEnabled && (
                <div className="flex items-center text-green-600">
                  <Zap className="h-3 w-3 mr-1" />
                  AI Enabled
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
    </Link>
  );
}

// Chapter Card Component
function ChapterCard({ chapter }: { chapter: any }) {
  const contentPreview = chapter.content?.substring(0, 150) + (chapter.content?.length > 150 ? '...' : '');
  
  const formatDate = (dateString: string) => {
    if (!dateString) return null;
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return null;
    }
  };

  const chapterDate = formatDate(chapter.createdAt);
  
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded flex-shrink-0 flex items-center justify-center">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center space-x-2">
                <h4 className="font-medium truncate">{chapter.title}</h4>
                <Badge variant="outline" className="text-xs">
                  Ch. {chapter.chapterNumber}
                </Badge>
              </div>
              {chapter.relevanceScore && (
                <div className="flex items-center text-xs text-gray-500">
                  <Star className="h-3 w-3 mr-1" />
                  {chapter.relevanceScore}/3
                </div>
              )}
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              from "{chapter.book?.title}" by {chapter.book?.author}
            </p>
            
            {contentPreview && (
              <p className="text-xs text-gray-500 dark:text-gray-500 line-clamp-3 mb-2">
                {contentPreview}
              </p>
            )}
            
            <div className="flex items-center space-x-3 text-xs text-gray-500">
              {chapter.wordCount && (
                <div className="flex items-center">
                  <FileText className="h-3 w-3 mr-1" />
                  {chapter.wordCount} words
                </div>
              )}
              {chapterDate && (
                <div className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  {chapterDate}
                </div>
              )}
              {chapter.status && (
                <Badge variant="outline" className="text-xs">
                  {chapter.status}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}