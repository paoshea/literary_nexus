import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { 
  Users, 
  BookOpen, 
  Crown,
  Globe,
  MessageCircle,
  TrendingUp,
  Calendar,
  Star
} from "lucide-react";

export default function CommunitySection() {
  const { user, isAuthenticated } = useAuth();

  // Fetch photo stories to get collaborative books
  const { data: allStories = [], isLoading } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: isAuthenticated
  });

  // Check if user is a founding member
  const isFoundingMember = user?.isFoundingAuthor || user?.isFoundingReader || user?.foundingMemberNumber;

  // Filter for collaborative books accessible to this user
  const collaborativeBooks = (allStories as any[]).filter((story: any) => {
    // For founding members, show the Family Book
    if (story.id === 12 && isFoundingMember) {
      return true;
    }
    // Show collaborative books that have been moved to community
    return (story.settings?.isCollaborative && story.settings?.isCommunityBook) ||
           (story.isPublic && story.settings?.isCollaborative);
  }).map((story: any) => ({
    id: story.id,
    title: story.title,
    description: story.description,
    quotesCount: story.storyData?.quotes?.length || story.chapters?.length || 0,
    collaboratorCount: story.collaborators?.length || 1,
    isFoundingBook: story.id === 12,
    createdAt: story.createdAt,
    updatedAt: story.updatedAt
  }));

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Please sign in to access the community section.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <Users className="w-6 h-6 sm:w-8 sm:h-8 text-primary flex-shrink-0" />
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">Community</h1>
            <p className="text-sm sm:text-base text-muted-foreground break-words">
              Collaborative quote collections and community books
            </p>
          </div>
        </div>
      </div>

      {/* Founding Member Exclusive Section */}
      {isFoundingMember && (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="flex items-center space-x-2">
              <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 flex-shrink-0" />
              <h2 className="text-lg sm:text-xl font-semibold">Founding Member Exclusive</h2>
            </div>
            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 w-fit">
              <Crown className="w-3 h-3 mr-1" />
              Founding Member #{user?.foundingMemberNumber}
            </Badge>
          </div>
          
          {collaborativeBooks.filter(book => book.isFoundingBook).map((book) => (
            <Card key={book.id} className="border-yellow-200 bg-yellow-50/30 overflow-hidden">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg lg:text-xl min-w-0">
                      <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                      <span className="break-words">{book.title}</span>
                    </CardTitle>
                    <Badge variant="outline" className="border-yellow-500 text-yellow-700 self-start text-xs">
                      <Crown className="w-3 h-3 mr-1 flex-shrink-0" />
                      <span className="whitespace-nowrap">Family Heritage</span>
                    </Badge>
                  </div>
                  {book.description && (
                    <CardDescription className="text-sm sm:text-base break-words">
                      {book.description}
                    </CardDescription>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="pt-0 px-4 sm:px-6">
                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">{book.quotesCount} quotes</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4 flex-shrink-0" />
                    <span className="whitespace-nowrap">{book.collaboratorCount} founding members</span>
                  </span>
                </div>
                
                <div className="bg-white/50 p-3 sm:p-4 rounded-lg border border-yellow-200 mb-4">
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    <Crown className="w-4 h-4 inline mr-1 text-yellow-500 flex-shrink-0" />
                    This is a collaborative project as Grandad O'Shea always wanted to create this type of book. 
                    All founding members can view and contribute to this collection.
                  </p>
                </div>
                
                <Button 
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-sm sm:text-base py-2 sm:py-3"
                  onClick={() => window.location.href = `/collaborative-quotes`}
                >
                  <BookOpen className="w-4 h-4 mr-2 flex-shrink-0" />
                  <span>View Family Book</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Other Collaborative Books */}
      {collaborativeBooks.filter(book => !book.isFoundingBook).length > 0 && (
        <div className="space-y-3 sm:space-y-4">
          <h2 className="text-lg sm:text-xl font-semibold flex items-center">
            <Globe className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0" />
            Collaborative Collections
          </h2>
          
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {collaborativeBooks.filter(book => !book.isFoundingBook).map((book) => (
              <Card key={book.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3 sm:pb-4">
                  <CardTitle className="text-base sm:text-lg flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                    <span className="truncate">{book.title}</span>
                  </CardTitle>
                  {book.description && (
                    <CardDescription className="text-sm sm:text-base line-clamp-2">
                      {book.description}
                    </CardDescription>
                  )}
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 text-sm text-muted-foreground mb-3 sm:mb-4">
                    <div className="flex items-center space-x-3 sm:space-x-4">
                      <span className="flex items-center">
                        <MessageCircle className="w-4 h-4 mr-1 flex-shrink-0" />
                        {book.quotesCount} quotes
                      </span>
                      <span className="flex items-center">
                        <Users className="w-4 h-4 mr-1 flex-shrink-0" />
                        {book.collaboratorCount} contributors
                      </span>
                    </div>
                  </div>
                  
                  <Badge variant="secondary" className="mb-3 text-xs sm:text-sm">
                    <Globe className="w-3 h-3 mr-1" />
                    Collaborative
                  </Badge>
                  
                  <Button 
                    className="w-full text-sm sm:text-base py-2 sm:py-3" 
                    variant="outline"
                    onClick={() => window.location.href = `/quote-books/${book.id}`}
                  >
                    View Collection
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* No Collaborative Books */}
      {collaborativeBooks.length === 0 && (
        <Card>
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center space-y-3 sm:space-y-4">
              <Users className="w-8 h-8 sm:w-12 sm:h-12 mx-auto text-muted-foreground" />
              <div className="space-y-2">
                <h3 className="text-base sm:text-lg font-semibold">No Collaborative Collections</h3>
                <p className="text-sm sm:text-base text-muted-foreground px-4">
                  {isFoundingMember 
                    ? "You don't have access to any collaborative collections yet."
                    : "Join collaborative quote collections to see them here."
                  }
                </p>
              </div>
              {!isFoundingMember && (
                <Link href="/collaborative-quote-book">
                  <Button variant="outline" className="text-sm sm:text-base">
                    <Star className="w-4 h-4 mr-2" />
                    Explore Collections
                  </Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Community Stats */}
      <Card>
        <CardHeader className="pb-3 sm:pb-6">
          <CardTitle className="flex items-center text-lg sm:text-xl">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 mr-2 flex-shrink-0" />
            Community Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-center">
            <div className="space-y-1">
              <div className="text-xl sm:text-2xl font-bold text-primary">
                {collaborativeBooks.reduce((sum, book) => sum + book.quotesCount, 0)}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground">Total Quotes</div>
            </div>
            <div className="space-y-1">
              <div className="text-xl sm:text-2xl font-bold text-primary">
                {collaborativeBooks.length}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground">Collections</div>
            </div>
            <div className="space-y-1">
              <div className="text-xl sm:text-2xl font-bold text-primary">
                {collaborativeBooks.reduce((sum, book) => sum + book.collaboratorCount, 0)}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground">Contributors</div>
            </div>
            <div className="space-y-1">
              <div className="text-xl sm:text-2xl font-bold text-primary">
                {isFoundingMember ? user?.foundingMemberNumber : "—"}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground">Your Member #</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}