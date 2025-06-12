import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { BookOpen, Heart, Users, Calendar, ArrowLeft, ExternalLink } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { QuoteReactions } from "@/components/QuoteReactions";

interface SharedQuoteEntry {
  id: number;
  quoteText: string;
  author: string;
  source?: string;
  contributor: {
    id: string;
    name: string;
    profileImageUrl?: string;
  };
  reflection?: string;
  theme: string;
  reactions: Array<{
    userId: string;
    type: 'like' | 'love' | 'inspiring' | 'thoughtful';
    userName: string;
  }>;
  createdAt: string;
}

interface SharedQuoteBook {
  id: number;
  title: string;
  description: string;
  quotes: SharedQuoteEntry[];
  stats: {
    totalQuotes: number;
    totalReactions: number;
    contributors: number;
  };
  createdAt: string;
}

export default function SharedQuoteBook() {
  const params = useParams();
  const bookId = params.id;

  // Fetch shared quote book data
  const { data: sharedBook, isLoading, error } = useQuery({
    queryKey: ['/api/shared/quote-book', bookId],
    queryFn: async () => {
      if (!bookId) throw new Error('No book ID provided');
      
      // Fetch the photo story data
      const response = await apiRequest('GET', `/api/photo-stories/${bookId}`);
      if (!response.ok) {
        throw new Error('Quote book not found or not accessible');
      }
      
      const bookData = await response.json();
      const quotes = bookData.storyData?.quotes || [];
      
      // Calculate stats
      const totalReactions = quotes.reduce((sum: number, quote: any) => 
        sum + (quote.reactions?.length || 0), 0
      );
      const contributors = new Set(quotes.map((quote: any) => quote.contributor?.id)).size;
      
      return {
        id: bookData.id,
        title: bookData.title,
        description: bookData.description || 'A collection of inspiring quotes',
        quotes: quotes.map((quote: any, index: number) => ({
          id: quote.id || index + 1,
          quoteText: quote.quoteText || quote.quote || quote.text || '',
          author: quote.author || 'Unknown',
          source: quote.source || '',
          contributor: {
            id: quote.contributor?.id || 'anonymous',
            name: quote.contributor?.name || 'Anonymous',
            profileImageUrl: quote.contributor?.profileImageUrl
          },
          reflection: quote.reflection || '',
          theme: quote.theme || 'Wisdom',
          reactions: quote.reactions || [],
          createdAt: quote.createdAt || quote.addedAt || new Date().toISOString()
        })),
        stats: {
          totalQuotes: quotes.length,
          totalReactions,
          contributors
        },
        createdAt: bookData.createdAt || new Date().toISOString()
      } as SharedQuoteBook;
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading quote collection...</p>
        </div>
      </div>
    );
  }

  if (error || !sharedBook) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Quote Book Not Found</h2>
          <p className="text-gray-600 mb-6">
            This quote book may be private or the link may be incorrect.
          </p>
          <Button onClick={() => window.history.back()} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button onClick={() => window.history.back()} variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
          
          <Card className="mb-6">
            <CardHeader className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex-1">
                  <CardTitle className="text-xl sm:text-2xl mb-2 line-clamp-2">
                    {sharedBook.title}
                  </CardTitle>
                  <CardDescription className="text-sm sm:text-base mb-4 line-clamp-3">
                    {sharedBook.description}
                  </CardDescription>
                  
                  {/* Stats */}
                  <div className="flex flex-wrap gap-3 sm:gap-6 text-xs sm:text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>{sharedBook.stats.totalQuotes} quotes</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>{sharedBook.stats.totalReactions} reactions</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>{sharedBook.stats.contributors} contributors</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>Created {new Date(sharedBook.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-center">
                  <Badge variant="secondary" className="text-xs">
                    Shared Collection
                  </Badge>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Quotes Grid */}
        {sharedBook.quotes.length > 0 ? (
          <div className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sharedBook.quotes.map((quote: SharedQuoteEntry) => (
              <Card key={quote.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
                  <blockquote className="text-base sm:text-lg font-medium mb-3 sm:mb-4 leading-relaxed line-clamp-4">
                    "{quote.quoteText}"
                  </blockquote>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <p className="text-sm font-medium text-gray-700">
                      — {quote.author}
                    </p>
                    <Badge variant="secondary" className="text-xs self-start">
                      {quote.theme}
                    </Badge>
                  </div>

                  {quote.source && (
                    <p className="text-xs sm:text-sm text-gray-500 mb-3 line-clamp-2">
                      Source: {quote.source}
                    </p>
                  )}

                  {quote.reflection && (
                    <div className="bg-gray-50 rounded-lg p-2 sm:p-3 mb-3 sm:mb-4">
                      <p className="text-xs sm:text-sm text-gray-700 italic line-clamp-3">
                        {quote.reflection}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-5 h-5 sm:w-6 sm:h-6">
                        <AvatarImage src={quote.contributor.profileImageUrl} />
                        <AvatarFallback className="text-xs">
                          {quote.contributor.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-gray-500 truncate">
                        {quote.contributor.name}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      {quote.reactions.length > 0 && (
                        <>
                          <Heart className="w-3 h-3 sm:w-4 sm:h-4 text-red-500 fill-current" />
                          <span className="text-xs text-gray-500">
                            {quote.reactions.length}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Quotes Yet</h3>
            <p className="text-gray-500">
              This collection is empty or still being curated.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-500 mb-4">
            Powered by BookBridge - Collaborative Quote Collections
          </p>
          <Button variant="outline" size="sm" onClick={() => window.open('/', '_blank')}>
            <ExternalLink className="w-4 h-4 mr-2" />
            Create Your Own Collection
          </Button>
        </div>
      </div>
    </div>
  );
}