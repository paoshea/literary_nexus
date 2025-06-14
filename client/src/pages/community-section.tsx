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
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center space-x-3">
        <Users className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Community</h1>
          <p className="text-muted-foreground">
            Collaborative quote collections and community books
          </p>
        </div>
      </div>

      {/* Founding Member Exclusive Section */}
      {isFoundingMember && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Crown className="w-5 h-5 text-yellow-500" />
            <h2 className="text-xl font-semibold">Founding Member Exclusive</h2>
            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
              <Crown className="w-3 h-3 mr-1" />
              Founding Member #{user?.foundingMemberNumber}
            </Badge>
          </div>
          
          {collaborativeBooks.filter(book => book.isFoundingBook).map((book) => (
            <Card key={book.id} className="border-yellow-200 bg-yellow-50/30">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <BookOpen className="w-5 h-5" />
                      <span>{book.title}</span>
                      <Badge variant="outline" className="border-yellow-500 text-yellow-700">
                        <Crown className="w-3 h-3 mr-1" />
                        Family Heritage
                      </Badge>
                    </CardTitle>
                    {book.description && (
                      <CardDescription className="mt-2">
                        {book.description}
                      </CardDescription>
                    )}
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {book.quotesCount} quotes
                    </span>
                    <span className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {book.collaboratorCount} founding members
                    </span>
                  </div>
                </div>
                
                <div className="bg-white/50 p-3 rounded-lg border border-yellow-200 mb-4">
                  <p className="text-sm text-muted-foreground">
                    <Crown className="w-4 h-4 inline mr-1 text-yellow-500" />
                    This is a collaborative project as Grandad O'Shea always wanted to create this type of book. 
                    All founding members can view and contribute to this collection.
                  </p>
                </div>
                
                <Button 
                  className="w-full bg-yellow-600 hover:bg-yellow-700"
                  onClick={() => window.location.href = `/collaborative-quotes`}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  View Family Book
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Other Collaborative Books */}
      {collaborativeBooks.filter(book => !book.isFoundingBook).length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center">
            <Globe className="w-5 h-5 mr-2" />
            Collaborative Collections
          </h2>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {collaborativeBooks.filter(book => !book.isFoundingBook).map((book) => (
              <Card key={book.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <BookOpen className="w-5 h-5 mr-2" />
                    {book.title}
                  </CardTitle>
                  {book.description && (
                    <CardDescription>{book.description}</CardDescription>
                  )}
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <MessageCircle className="w-4 h-4 mr-1" />
                        {book.quotesCount} quotes
                      </span>
                      <span className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        {book.collaboratorCount} contributors
                      </span>
                    </div>
                  </div>
                  
                  <Badge variant="secondary" className="mb-3">
                    <Globe className="w-3 h-3 mr-1" />
                    Collaborative
                  </Badge>
                  
                  <Button 
                    className="w-full" 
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
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <Users className="w-12 h-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold">No Collaborative Collections</h3>
                <p className="text-muted-foreground">
                  {isFoundingMember 
                    ? "You don't have access to any collaborative collections yet."
                    : "Join collaborative quote collections to see them here."
                  }
                </p>
              </div>
              {!isFoundingMember && (
                <Button variant="outline">
                  <Star className="w-4 h-4 mr-2" />
                  Explore Collections
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Community Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Community Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">
                {collaborativeBooks.reduce((sum, book) => sum + book.quotesCount, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Quotes</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">
                {collaborativeBooks.length}
              </div>
              <div className="text-sm text-muted-foreground">Collections</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">
                {collaborativeBooks.reduce((sum, book) => sum + book.collaboratorCount, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Contributors</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">
                {isFoundingMember ? user?.foundingMemberNumber : "—"}
              </div>
              <div className="text-sm text-muted-foreground">Your Member #</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}