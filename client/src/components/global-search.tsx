import { useState, useEffect, useRef } from "react";
import { Search, Book, User, FileText, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/loading-states";
import { apiRequest } from "@/lib/queryClient";

interface SearchResult {
  books: Array<{
    id: number;
    title: string;
    description: string;
    isbn: string;
    authorId: string;
    relevanceScore: number;
  }>;
  authors: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    relevanceScore: number;
  }>;
  chapters: Array<{
    id: number;
    title: string;
    content: string;
    bookId: number;
    chapterNumber: number;
    book: { id: number; title: string };
    relevanceScore: number;
  }>;
  totalResults: number;
}

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Search query
  const { data: searchResults, isLoading } = useQuery<SearchResult>({
    queryKey: ["/api/search", debouncedQuery, selectedType],
    enabled: debouncedQuery.length >= 2,
    queryFn: async () => {
      const params = new URLSearchParams({
        q: debouncedQuery,
        limit: "10",
        offset: "0"
      });
      
      if (selectedType !== "all") {
        params.append("type", selectedType);
      }

      const response = await apiRequest("GET", `/api/search?${params}`);
      if (!response.ok) {
        throw new Error("Search failed");
      }
      return response.json();
    }
  });

  // Search suggestions
  const { data: suggestions } = useQuery<{ suggestions: string[] }>({
    queryKey: ["/api/search/suggestions", query],
    enabled: query.length >= 1 && query.length < 3,
    queryFn: async () => {
      const params = new URLSearchParams({
        q: query,
        limit: "5"
      });

      const response = await apiRequest("GET", `/api/search/suggestions?${params}`);
      if (!response.ok) {
        throw new Error("Failed to get suggestions");
      }
      return response.json();
    }
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
  };

  const handleResultClick = (type: string, id: string | number) => {
    // Navigate to the specific result
    if (type === "book") {
      window.location.href = `/books/${id}`;
    } else if (type === "author") {
      window.location.href = `/authors/${id}`;
    } else if (type === "chapter") {
      window.location.href = `/chapters/${id}`;
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-20">
      <Card className="w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden">
        <CardContent className="p-0">
          {/* Search Header */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Input
                ref={inputRef}
                placeholder="Search books, authors, chapters..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="border-0 focus-visible:ring-0 text-lg"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mt-3">
              {[
                { key: "all", label: "All" },
                { key: "books", label: "Books" },
                { key: "authors", label: "Authors" },
                { key: "chapters", label: "Chapters" }
              ].map((type) => (
                <Button
                  key={type.key}
                  variant={selectedType === type.key ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedType(type.key)}
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Search Results */}
          <div className="max-h-96 overflow-y-auto">
            {query.length < 2 && suggestions?.suggestions && suggestions.suggestions.length > 0 && (
              <div className="p-4">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Suggestions</h3>
                <div className="space-y-1">
                  {suggestions.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="block w-full text-left px-3 py-2 rounded-md hover:bg-muted text-sm"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && debouncedQuery.length >= 2 && (
              <div className="p-8 flex justify-center">
                <LoadingSpinner />
              </div>
            )}

            {debouncedQuery.length >= 2 && searchResults && (
              <div className="p-4 space-y-4">
                {/* Books */}
                {searchResults.books.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                      <Book className="h-4 w-4" />
                      Books ({searchResults.books.length})
                    </h3>
                    <div className="space-y-2">
                      {searchResults.books.map((book) => (
                        <button
                          key={book.id}
                          onClick={() => handleResultClick("book", book.id)}
                          className="block w-full text-left p-3 rounded-md hover:bg-muted border border-border"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium">{book.title}</h4>
                              {book.description && (
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                  {book.description}
                                </p>
                              )}
                              {book.isbn && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  ISBN: {book.isbn}
                                </p>
                              )}
                            </div>
                            <Badge variant="secondary" className="ml-2">
                              {book.relevanceScore === 3 ? "Exact" : book.relevanceScore === 2 ? "Good" : "Match"}
                            </Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Authors */}
                {searchResults.authors.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Authors ({searchResults.authors.length})
                    </h3>
                    <div className="space-y-2">
                      {searchResults.authors.map((author) => (
                        <button
                          key={author.id}
                          onClick={() => handleResultClick("author", author.id)}
                          className="block w-full text-left p-3 rounded-md hover:bg-muted border border-border"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">
                                {author.firstName} {author.lastName}
                              </h4>
                              <p className="text-sm text-muted-foreground">{author.email}</p>
                            </div>
                            <Badge variant="secondary">
                              {author.relevanceScore === 3 ? "Exact" : "Good"}
                            </Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Chapters */}
                {searchResults.chapters.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Chapters ({searchResults.chapters.length})
                    </h3>
                    <div className="space-y-2">
                      {searchResults.chapters.map((chapter) => (
                        <button
                          key={chapter.id}
                          onClick={() => handleResultClick("chapter", chapter.id)}
                          className="block w-full text-left p-3 rounded-md hover:bg-muted border border-border"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium">
                                Chapter {chapter.chapterNumber}: {chapter.title}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                from "{chapter.book.title}"
                              </p>
                              {chapter.content && (
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                  {chapter.content.substring(0, 150)}...
                                </p>
                              )}
                            </div>
                            <Badge variant="secondary" className="ml-2">
                              {chapter.relevanceScore === 3 ? "Exact" : "Good"}
                            </Badge>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.totalResults === 0 && (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No results found for "{debouncedQuery}"</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Try different keywords or check your spelling
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}