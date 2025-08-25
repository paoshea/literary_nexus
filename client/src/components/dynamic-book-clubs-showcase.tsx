import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  BookOpen, 
  MessageCircle, 
  Calendar,
  Globe,
  Lock,
  Crown,
  Clock,
  TrendingUp
} from "lucide-react";
import { Link } from "wouter";

interface BookClub {
  id: number;
  name: string;
  description: string;
  privacy: string;
  category: string;
  maxMembers: number;
  creatorId: string;
  status: string;
  memberCount: number;
  isUserMember: boolean;
  userRole: string;
  createdAt: string;
}

interface DynamicShowcaseProps {
  showCreateClub?: boolean;
  maxClubs?: number;
  title?: string;
}

export function DynamicBookClubsShowcase({ 
  showCreateClub = true, 
  maxClubs = 6,
  title = "Active Book Clubs"
}: DynamicShowcaseProps) {
  // Fetch real book clubs data
  const { data: clubs, isLoading: clubsLoading, error } = useQuery<BookClub[]>({
    queryKey: ["/api/book-clubs"],
    staleTime: 30000, // 30 seconds
  });

  const getPrivacyIcon = (privacy: string) => {
    switch (privacy) {
      case 'public': return <Globe className="h-4 w-4" />;
      case 'private': return <Lock className="h-4 w-4" />;
      case 'invite_only': return <Crown className="h-4 w-4" />;
      default: return <Globe className="h-4 w-4" />;
    }
  };

  const getPrivacyColor = (privacy: string) => {
    switch (privacy) {
      case 'public': return 'bg-green-100 text-green-700';
      case 'private': return 'bg-red-100 text-red-700';
      case 'invite_only': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return `${Math.floor(diffInDays / 30)} months ago`;
  };

  if (clubsLoading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    const errorMessage = (error as any)?.message || 'Unknown error';
    const isAuthError = errorMessage.includes('Unauthorized') || errorMessage.includes('401');
    
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-6 text-center">
            {isAuthError ? (
              <>
                <Lock className="h-12 w-12 text-amber-600 mx-auto mb-4" />
                <p className="text-amber-700 font-medium">Please sign in to view book clubs</p>
                <p className="text-sm text-amber-600 mt-2">Join thousands of readers in our community</p>
                <div className="flex gap-2 justify-center mt-4">
                  <Link href="/login">
                    <Button variant="outline" size="sm">
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button size="sm">
                      Join Free
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <MessageCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
                <p className="text-red-600">Unable to load book clubs at the moment.</p>
                <Button variant="outline" className="mt-2" onClick={() => window.location.reload()}>
                  Try Again
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeClubs = clubs?.filter(club => club.status === 'active') || [];
  const displayClubs = activeClubs.slice(0, maxClubs);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">{title}</h3>
        {activeClubs.length > 0 && (
          <Badge variant="secondary" className="bg-blue-100 text-blue-700">
            <TrendingUp className="h-3 w-3 mr-1" />
            {activeClubs.length} Active
          </Badge>
        )}
      </div>

      {activeClubs.length === 0 ? (
        <Card className="border-dashed border-2 border-gray-300">
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-600 mb-2">No Book Clubs Yet</h4>
            <p className="text-gray-500 mb-4">Be the first to create a reading community!</p>
            {showCreateClub && (
              <Link href="/book-clubs?tab=management">
                <Button>
                  <Users className="h-4 w-4 mr-2" />
                  Create First Club
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayClubs.map((club) => (
            <Card key={club.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg line-clamp-2">{club.name}</CardTitle>
                  <Badge 
                    variant="secondary" 
                    className={`${getPrivacyColor(club.privacy)} text-xs flex items-center gap-1`}
                  >
                    {getPrivacyIcon(club.privacy)}
                    {club.privacy.replace('_', ' ')}
                  </Badge>
                </div>
                {club.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {club.description}
                  </p>
                )}
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{club.memberCount} member{club.memberCount !== 1 ? 's' : ''}</span>
                    </div>
                    {club.category && (
                      <Badge variant="outline" className="text-xs capitalize">
                        {club.category}
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Created {formatTimeAgo(club.createdAt)}
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/book-clubs/${club.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <BookOpen className="h-3 w-3 mr-1" />
                        View Club
                      </Button>
                    </Link>
                    {!club.isUserMember && (
                      <Link href={`/book-clubs/${club.id}?action=join`} className="flex-1">
                        <Button size="sm" className="w-full">
                          <Users className="h-3 w-3 mr-1" />
                          Join
                        </Button>
                      </Link>
                    )}
                    {club.isUserMember && (
                      <Badge variant="default" className="flex-1 justify-center py-1">
                        <Crown className="h-3 w-3 mr-1" />
                        {club.userRole === 'admin' ? 'Admin' : 'Member'}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeClubs.length > maxClubs && (
        <div className="text-center pt-4">
          <Link href="/book-clubs">
            <Button variant="outline">
              View All {activeClubs.length} Book Clubs
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}