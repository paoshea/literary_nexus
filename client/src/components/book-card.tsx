import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, MessageCircle, Users } from "lucide-react";
import { Link } from "wouter";
import type { Book } from "@shared/schema";

interface BookCardProps {
  book: Book;
  showActions?: boolean;
  className?: string;
}

export function BookCard({ book, showActions = true, className = "" }: BookCardProps) {
  const getCategoryColor = (category?: string) => {
    switch (category?.toLowerCase()) {
      case "business":
        return "bg-blue-100 text-blue-800";
      case "personal development":
      case "self-help":
        return "bg-purple-100 text-purple-800";
      case "technology":
        return "bg-green-100 text-green-800";
      case "creativity":
        return "bg-orange-100 text-orange-800";
      case "health":
        return "bg-pink-100 text-pink-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const readerCount = (book as any).viewCount ?? (book as any).readerCount ?? 0;

  return (
    <Card className={`group glass-card glass-hover-effect transition-all duration-200 ${className}`}>
      <CardContent className="p-0">
        {/* Book Cover */}
        <div className="relative aspect-[3/4] bg-gradient-to-br from-primary via-secondary to-accent rounded-t-lg overflow-hidden">
          {book.coverImageUrl ? (
            <img
              src={book.coverImageUrl}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white">
              <BookOpen className="w-12 h-12" />
            </div>
          )}
          
          {/* Category Badge */}
          {book.category && (
            <Badge 
              className={`absolute top-2 left-2 text-xs ${getCategoryColor(book.category)}`}
              variant="secondary"
            >
              {book.category}
            </Badge>
          )}
        </div>

        {/* Book Info */}
        <div className="p-4">
          <div className="space-y-2">
            <h3 className="font-serif font-semibold text-neutral-900 text-lg leading-tight group-hover:text-primary transition-colors">
              {book.title}
            </h3>
            <p className="text-sm text-gray-600">by {book.author}</p>
            
            {book.description && (
              <p className="text-xs text-gray-500 line-clamp-2">
                {book.description}
              </p>
            )}

            {/* Stats */}
            <div className="flex items-center space-x-4 text-xs text-gray-500 pt-2">
              <div className="flex items-center space-x-1">
                <Users className="w-3 h-3" />
                <span>{readerCount.toLocaleString()} readers</span>
              </div>
              {book.publishedYear && (
                <span>Published {book.publishedYear}</span>
              )}
            </div>
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex items-center space-x-2 pt-4">
              <Link href={`/community/${book.id}`}>
                <Button variant="outline" size="sm" className="flex-1">
                  <Users className="w-3 h-3 mr-1" />
                  Community
                </Button>
              </Link>
              
              {book.authorUserId && (
                <Link href={`/chat/${book.authorUserId}/${book.id}`}>
                  <Button size="sm" className="flex-1">
                    <MessageCircle className="w-3 h-3 mr-1" />
                    Chat
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
