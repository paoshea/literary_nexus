import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, ArrowRight, BookOpen, Star, TrendingUp } from "lucide-react";
import { Link } from "wouter";

export function DiscoverCards() {
  const { data: books = [] } = useQuery<any[]>({
    queryKey: ['/api/books'],
  });

  const trending = books
    .filter((b: any) => b.status === 'published')
    .sort((a: any, b: any) => (b.averageRating || 0) - (a.averageRating || 0))
    .slice(0, 3);

  return (
    <div className="grid gap-4 md:grid-cols-2 mb-8">
      <Card className="border-2 border-blue-300 bg-blue-50 dark:bg-blue-900/20 hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-6 w-6 text-blue-600" />
            <CardTitle className="text-lg">Trending Books</CardTitle>
          </div>
          <CardDescription>
            Most popular titles on the platform right now
          </CardDescription>
        </CardHeader>
        <CardContent>
          {trending.length > 0 ? (
            <ul className="space-y-2 mb-4">
              {trending.map((book: any) => (
                <li key={book.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <BookOpen className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                    <span className="truncate text-gray-800 dark:text-gray-200 font-medium">
                      {book.title}
                    </span>
                  </div>
                  {book.averageRating > 0 && (
                    <span className="flex items-center gap-1 text-yellow-600 shrink-0 ml-2">
                      <Star className="h-3 w-3 fill-yellow-400" />
                      {Number(book.averageRating).toFixed(1)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Be among the first to publish — new books appear here as they go live.
            </p>
          )}
          <Link href="/books">
            <Button className="w-full">
              <BookOpen className="h-4 w-4 mr-2" />
              Browse Library
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card className="border-2 border-purple-300 bg-purple-50 dark:bg-purple-900/20 hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Crown className="h-6 w-6 text-purple-600" />
            <CardTitle className="text-lg">Platform Highlights</CardTitle>
          </div>
          <CardDescription>
            Current features and platform showcases
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Discover BookBridge's powerful AI tagging, real-time analytics,
            collaborative writing tools, and enterprise-grade publishing capabilities.
          </p>
          <Link href="/featuring-now">
            <Button className="w-full" variant="outline">
              <ArrowRight className="h-4 w-4 mr-2" />
              View Highlights
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
