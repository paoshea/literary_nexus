import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { Search, BookOpen, Users, Star, TrendingUp, Globe, Library, ShoppingBag, Compass } from "lucide-react";

export function BookCard({ book }: { book: any }) {
  const bookId = Number(book.bookId ?? book.id);
  const readable = Number.isSafeInteger(bookId) && bookId > 0;
  const authorName = typeof book.author === "string" ? book.author : book.author
    ? (book.author.firstName && book.author.lastName ? `${book.author.firstName} ${book.author.lastName}` : book.author.email?.split('@')[0])
    : book.authorName || "Unknown Author";

  return (
    <Card className="glass-card group hover:glass-hover-effect transition-all h-full flex flex-col">
      <CardContent className="p-4 flex flex-col h-full">
        <div className="w-full h-32 bg-gradient-to-br from-primary-amber/20 to-primary-amber/5 rounded-lg flex items-center justify-center mb-3 flex-shrink-0">
          {book.coverImageUrl ? (
            <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover rounded-lg" />
          ) : (
            <BookOpen className="w-10 h-10 text-primary-amber/40" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-sm text-primary-amber line-clamp-2 mb-1">{book.title}</h3>
          {book.authorId && (
            <Link href={`/profile/${book.authorId}`}>
              <a className="text-xs text-text-secondary hover:text-primary-amber transition-colors line-clamp-1">{authorName}</a>
            </Link>
          )}
          {!book.authorId && <p className="text-xs text-text-secondary line-clamp-1">{authorName}</p>}
          {book.genre && <Badge variant="outline" className="text-xs mt-1">{book.genre}</Badge>}
          {book.description && <p className="text-xs text-text-secondary mt-2 line-clamp-2">{book.description}</p>}
        </div>
        <div className="mt-3 flex items-center justify-between">
          {book.source && (
            <Badge variant="secondary" className="text-xs capitalize">{book.source}</Badge>
          )}
          {readable ? (
            <Button asChild size="sm" variant="outline" className="text-xs ml-auto">
              <Link href={`/book-reader/${bookId}`}>Read</Link>
            </Button>
          ) : <Button disabled size="sm" variant="outline" className="text-xs ml-auto">Unavailable</Button>}
        </div>
      </CardContent>
    </Card>
  );
}

function AuthorCard({ author }: { author: any }) {
  const displayName = author.firstName && author.lastName
    ? `${author.firstName} ${author.lastName}`
    : author.email?.split('@')[0] || "Unknown";

  return (
    <Card className="glass-card hover:glass-hover-effect transition-all">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12">
            <AvatarImage src={author.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary-amber/20 text-primary-amber font-semibold">
              {displayName[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <Link href={`/profile/${author.id}`}>
              <a className="font-semibold text-sm hover:text-primary-amber transition-colors line-clamp-1">{displayName}</a>
            </Link>
            {author.subscriptionTier && (
              <Badge variant="outline" className="text-xs capitalize mt-0.5">{author.subscriptionTier}</Badge>
            )}
            {author.bookCount !== undefined && (
              <p className="text-xs text-text-secondary mt-1">{author.bookCount} {author.bookCount === 1 ? "book" : "books"}</p>
            )}
          </div>
          <Link href={`/profile/${author.id}`}>
            <Button size="sm" variant="outline" className="text-xs">View</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Discover() {
  const [searchQuery, setSearchQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");
  const { isAuthenticated } = useAuth();

  const { data: searchResults, isLoading: searchLoading } = useQuery<any>({
    queryKey: ["/api/search", searchQuery, genreFilter],
    queryFn: async () => {
      if (!searchQuery.trim()) return null;
      const params = new URLSearchParams({ q: searchQuery, limit: "24" });
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) return null;
      return res.json();
    },
    enabled: searchQuery.trim().length > 0,
  });

  const { data: allBooks = [], isLoading: booksLoading } = useQuery<any[]>({
    queryKey: ["/api/books"],
    queryFn: async () => {
      const res = await fetch("/api/books");
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data.map((b: any) => ({ ...b, source: "library" })) : [];
    },
  });

  const { data: bookClubs = [], isLoading: clubsLoading } = useQuery<any[]>({
    queryKey: ["/api/book-clubs"],
    queryFn: async () => {
      const res = await fetch("/api/book-clubs");
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : (Array.isArray(data?.clubs) ? data.clubs : []);
    },
  });

  const { data: authors = [], isLoading: authorsLoading } = useQuery<any[]>({
    queryKey: ["/api/search", "author"],
    queryFn: async () => {
      const res = await fetch("/api/search?q=&type=authors&limit=12");
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data?.authors) ? data.authors : [];
    },
  });

  const genres = ["all", "Fiction", "Non-fiction", "Mystery", "Fantasy", "Romance", "Science Fiction", "Business", "Biography", "Poetry"];

  const filteredBooks = genreFilter === "all"
    ? allBooks
    : allBooks.filter((b: any) => b.genre?.toLowerCase() === genreFilter.toLowerCase());

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-literary pt-20 lg:pt-16">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-12 h-12 glass-widget bg-gradient-to-br from-primary-amber/30 to-primary-amber/10 rounded-xl flex items-center justify-center">
              <Compass className="w-6 h-6 text-primary-amber" />
            </div>
            <h1 className="font-display text-4xl font-bold text-primary-amber">Discover</h1>
          </div>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            Explore books, authors, and reading communities — all in one place
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8 max-w-2xl mx-auto">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <Input
              placeholder="Search books, authors, topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 glass-card"
            />
          </div>
          <Select value={genreFilter} onValueChange={setGenreFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Genre" />
            </SelectTrigger>
            <SelectContent>
              {genres.map(g => (
                <SelectItem key={g} value={g} className="capitalize">{g === "all" ? "All genres" : g}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isSearching ? (
          <div className="space-y-6">
            <h2 className="font-display text-xl font-semibold text-primary-amber">
              Search results for "{searchQuery}"
            </h2>
            {searchLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse h-52" />
                ))}
              </div>
            ) : (
              <>
                {searchResults?.books?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-sm text-text-secondary mb-3 flex items-center gap-2">
                      <BookOpen className="w-4 h-4" /> Books ({searchResults.books.length})
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                      {searchResults.books.map((book: any) => (
                        <BookCard key={book.id} book={{ ...book, source: "search" }} />
                      ))}
                    </div>
                  </div>
                )}
                {searchResults?.authors?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-sm text-text-secondary mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4" /> Authors ({searchResults.authors.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {searchResults.authors.map((author: any) => (
                        <AuthorCard key={author.id} author={author} />
                      ))}
                    </div>
                  </div>
                )}
                {searchResults?.clubs?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-sm text-text-secondary mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4" /> Book Clubs ({searchResults.clubs.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {searchResults.clubs.map((club: any) => (
                        <Card key={club.id} className="glass-card hover:glass-hover-effect transition-all">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 bg-primary-amber/10 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Users className="w-5 h-5 text-primary-amber" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-sm line-clamp-1">{club.name}</h4>
                                <p className="text-xs text-text-secondary line-clamp-2">{club.description}</p>
                                <p className="text-xs text-text-secondary mt-1">{club.memberCount || 0} members</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
                {(!searchResults?.books?.length && !searchResults?.authors?.length && !searchResults?.clubs?.length) && (
                  <div className="text-center py-16">
                    <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-text-secondary">No results found for "{searchQuery}"</p>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <Tabs defaultValue="books">
            <TabsList className="mb-6">
              <TabsTrigger value="books" className="flex items-center gap-2">
                <Library className="w-4 h-4" /> Books
              </TabsTrigger>
              <TabsTrigger value="authors" className="flex items-center gap-2">
                <Users className="w-4 h-4" /> Authors
              </TabsTrigger>
              <TabsTrigger value="clubs" className="flex items-center gap-2">
                <Globe className="w-4 h-4" /> Book Clubs
              </TabsTrigger>
            </TabsList>

            <TabsContent value="books">
              {booksLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {[...Array(12)].map((_, i) => <Card key={i} className="animate-pulse h-52" />)}
                </div>
              ) : filteredBooks.length === 0 ? (
                <div className="text-center py-16">
                  <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-500 mb-2">No books found</h3>
                  <p className="text-text-secondary text-sm">
                    {genreFilter !== "all" ? `No books in the ${genreFilter} genre yet.` : "No books available yet."}
                  </p>
                  <Link href="/books">
                    <Button variant="outline" className="mt-4">Browse Library</Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-text-secondary">{filteredBooks.length} book{filteredBooks.length !== 1 ? "s" : ""}</p>
                    <div className="flex gap-2">
                      <Link href="/books">
                        <Button variant="ghost" size="sm">
                          <Library className="w-4 h-4 mr-1" /> Full Library
                        </Button>
                      </Link>
                      <Link href="/self-publishing-workflow">
                        <Button variant="ghost" size="sm">
                          <ShoppingBag className="w-4 h-4 mr-1" /> Marketplace
                        </Button>
                      </Link>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                    {filteredBooks.map((book: any) => (
                      <BookCard key={book.id} book={book} />
                    ))}
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="authors">
              {authorsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[...Array(6)].map((_, i) => <Card key={i} className="animate-pulse h-20" />)}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {authors.length > 0 ? authors.map((author: any) => (
                    <AuthorCard key={author.id} author={author} />
                  )) : (
                    <div className="col-span-3 text-center py-16">
                      <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-text-secondary">Search for authors above</p>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="clubs">
              {clubsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...Array(6)].map((_, i) => <Card key={i} className="animate-pulse h-24" />)}
                </div>
              ) : bookClubs.length === 0 ? (
                <div className="text-center py-16">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-semibold text-gray-500 mb-2">No book clubs yet</h3>
                  <Link href="/book-clubs">
                    <Button variant="outline" className="mt-4">Explore Book Clubs</Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex justify-end mb-4">
                    <Link href="/book-clubs">
                      <Button variant="ghost" size="sm">
                        <Globe className="w-4 h-4 mr-1" /> All Clubs
                      </Button>
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(bookClubs as any[]).map((club: any) => (
                      <Card key={club.id} className="glass-card hover:glass-hover-effect transition-all">
                        <CardContent className="p-5">
                          <div className="flex items-start gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-primary-amber/20 to-primary-amber/5 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Users className="w-6 h-6 text-primary-amber" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold line-clamp-1">{club.name}</h3>
                              <p className="text-sm text-text-secondary line-clamp-2 mt-1">{club.description}</p>
                              <div className="flex items-center gap-3 mt-2 text-xs text-text-secondary">
                                <span>{club.memberCount || club.member_count || 0} members</span>
                                {club.genre && <Badge variant="outline" className="text-xs">{club.genre}</Badge>}
                              </div>
                            </div>
                          </div>
                          <Link href="/book-clubs">
                            <Button size="sm" variant="outline" className="w-full mt-3 text-xs">Join Discussion</Button>
                          </Link>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </>
              )}
            </TabsContent>
          </Tabs>
        )}

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="glass-card text-center p-6">
            <Library className="w-8 h-8 text-primary-amber mx-auto mb-2" />
            <h3 className="font-semibold mb-1">Library</h3>
            <p className="text-sm text-text-secondary mb-3">Browse all books in the collection</p>
            <Link href="/books"><Button variant="outline" size="sm" className="w-full">Open Library</Button></Link>
          </Card>
          <Card className="glass-card text-center p-6">
            <ShoppingBag className="w-8 h-8 text-primary-amber mx-auto mb-2" />
            <h3 className="font-semibold mb-1">Marketplace</h3>
            <p className="text-sm text-text-secondary mb-3">Explore self-published works</p>
            <Link href="/self-publishing-workflow"><Button variant="outline" size="sm" className="w-full">Open Marketplace</Button></Link>
          </Card>
          <Card className="glass-card text-center p-6">
            <TrendingUp className="w-8 h-8 text-primary-amber mx-auto mb-2" />
            <h3 className="font-semibold mb-1">Trending</h3>
            <p className="text-sm text-text-secondary mb-3">See what the community is reading</p>
            <Link href="/community-forum"><Button variant="outline" size="sm" className="w-full">Community Forum</Button></Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
