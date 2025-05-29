import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Book, User, FileText, Clock, Star } from "lucide-react";
import { Link, useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";

export default function SearchPage() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Search results query
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["/api/search", searchQuery, activeTab],
    enabled: searchQuery.length >= 2,
    staleTime: 30000, // Cache for 30 seconds
  });

  // Type-safe access to search results
  const typedResults = searchResults as {
    books?: Array<any>;
    authors?: Array<any>;
    chapters?: Array<any>;
    totalResults?: number;
  } | undefined;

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

  const totalResults = searchResults ? 
    (searchResults.books?.length || 0) + 
    (searchResults.authors?.length || 0) + 
    (searchResults.chapters?.length || 0) : 0;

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
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">
                All Results {totalResults > 0 && `(${totalResults})`}
              </TabsTrigger>
              <TabsTrigger value="books">
                <Book className="h-4 w-4 mr-1" />
                Books {searchResults?.books?.length > 0 && `(${searchResults.books.length})`}
              </TabsTrigger>
              <TabsTrigger value="authors">
                <User className="h-4 w-4 mr-1" />
                Authors {searchResults?.authors?.length > 0 && `(${searchResults.authors.length})`}
              </TabsTrigger>
              <TabsTrigger value="chapters">
                <FileText className="h-4 w-4 mr-1" />
                Chapters {searchResults?.chapters?.length > 0 && `(${searchResults.chapters.length})`}
              </TabsTrigger>
            </TabsList>

            {/* All Results Tab */}
            <TabsContent value="all" className="space-y-6">
              {!isLoading && searchResults && (
                <>
                  {/* Books Section */}
                  {searchResults.books && searchResults.books.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <Book className="h-5 w-5 mr-2" />
                        Books ({searchResults.books.length})
                      </h3>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {searchResults.books.slice(0, 6).map((book: any) => (
                          <BookCard key={book.id} book={book} />
                        ))}
                      </div>
                      {searchResults.books.length > 6 && (
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setActiveTab("books")}
                        >
                          View all {searchResults.books.length} books
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Authors Section */}
                  {searchResults.authors && searchResults.authors.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <User className="h-5 w-5 mr-2" />
                        Authors ({searchResults.authors.length})
                      </h3>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {searchResults.authors.slice(0, 6).map((author: any) => (
                          <AuthorCard key={author.id} author={author} />
                        ))}
                      </div>
                      {searchResults.authors.length > 6 && (
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setActiveTab("authors")}
                        >
                          View all {searchResults.authors.length} authors
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Chapters Section */}
                  {searchResults.chapters && searchResults.chapters.length > 0 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4 flex items-center">
                        <FileText className="h-5 w-5 mr-2" />
                        Chapters ({searchResults.chapters.length})
                      </h3>
                      <div className="space-y-4">
                        {searchResults.chapters.slice(0, 5).map((chapter: any) => (
                          <ChapterCard key={chapter.id} chapter={chapter} />
                        ))}
                      </div>
                      {searchResults.chapters.length > 5 && (
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => setActiveTab("chapters")}
                        >
                          View all {searchResults.chapters.length} chapters
                        </Button>
                      )}
                    </div>
                  )}
                </>
              )}
            </TabsContent>

            {/* Books Tab */}
            <TabsContent value="books">
              {searchResults?.books && searchResults.books.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {searchResults.books.map((book: any) => (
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
              {searchResults?.authors && searchResults.authors.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {searchResults.authors.map((author: any) => (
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
              {searchResults?.chapters && searchResults.chapters.length > 0 ? (
                <div className="space-y-4">
                  {searchResults.chapters.map((chapter: any) => (
                    <ChapterCard key={chapter.id} chapter={chapter} />
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-8">
                  No chapters found for "{searchQuery}"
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
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-12 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded flex-shrink-0 flex items-center justify-center">
            <Book className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium truncate">{book.title}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
              by {book.author}
            </p>
            {book.description && (
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 line-clamp-2">
                {book.description}
              </p>
            )}
            <div className="flex items-center mt-2 space-x-2">
              <Badge variant="outline">{book.category || 'General'}</Badge>
              {book.relevanceScore && (
                <div className="flex items-center text-xs text-gray-500">
                  <Star className="h-3 w-3 mr-1" />
                  {book.relevanceScore}/3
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
  
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex-shrink-0 flex items-center justify-center">
            <User className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium truncate">{displayName}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Author</p>
            {author.email && (
              <p className="text-xs text-gray-500 dark:text-gray-500 truncate">
                {author.email}
              </p>
            )}
            {author.relevanceScore && (
              <div className="flex items-center mt-1 text-xs text-gray-500">
                <Star className="h-3 w-3 mr-1" />
                {author.relevanceScore}/3
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Chapter Card Component
function ChapterCard({ chapter }: { chapter: any }) {
  const contentPreview = chapter.content?.substring(0, 150) + (chapter.content?.length > 150 ? '...' : '');
  
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded flex-shrink-0 flex items-center justify-center">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h4 className="font-medium truncate">{chapter.title}</h4>
              <Badge variant="outline" className="text-xs">
                Ch. {chapter.chapterNumber}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              from "{chapter.book?.title}"
            </p>
            {contentPreview && (
              <p className="text-xs text-gray-500 dark:text-gray-500 line-clamp-3">
                {contentPreview}
              </p>
            )}
            <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
              {chapter.wordCount && (
                <span>{chapter.wordCount} words</span>
              )}
              {chapter.createdAt && (
                <span className="flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  {new Date(chapter.createdAt).toLocaleDateString()}
                </span>
              )}
              {chapter.relevanceScore && (
                <div className="flex items-center">
                  <Star className="h-3 w-3 mr-1" />
                  {chapter.relevanceScore}/3
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}