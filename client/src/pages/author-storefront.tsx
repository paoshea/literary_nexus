import { useRoute, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BookOpen, Users, UserPlus, UserMinus, Star, Library, ExternalLink } from "lucide-react";

function tierColor(tier: string) {
  const map: Record<string, string> = {
    founders: "bg-purple-100 text-purple-700",
    enterprise: "bg-orange-100 text-orange-700",
    publisher: "bg-blue-100 text-blue-700",
    author: "bg-green-100 text-green-700",
    reader: "bg-gray-100 text-gray-700",
    free: "bg-gray-100 text-gray-500",
  };
  return map[tier?.toLowerCase()] || "bg-gray-100 text-gray-600";
}

export default function AuthorStorefront() {
  const [, params] = useRoute("/@:username");
  const username = params?.username || "";
  const { user: currentUser, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: profile, isLoading } = useQuery<any>({
    queryKey: ["/api/search/username", username],
    queryFn: async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(username)}&type=authors&limit=50`);
      if (!res.ok) return null;
      const data = await res.json();
      const authors: any[] = Array.isArray(data?.authors) ? data.authors : [];
      const match = authors.find((a: any) => {
        const authorUsername = a.email?.split('@')[0]?.toLowerCase();
        return authorUsername === username.toLowerCase();
      });
      if (!match) return null;
      const profileRes = await fetch(`/api/users/${match.id}/profile`);
      if (!profileRes.ok) return null;
      return profileRes.json();
    },
    enabled: !!username,
  });

  const followMutation = useMutation({
    mutationFn: () => profile?.isFollowing
      ? apiRequest("DELETE", `/api/users/${profile.id}/follow`)
      : apiRequest("POST", `/api/users/${profile.id}/follow`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/search/username", username] });
      toast({ title: profile?.isFollowing ? "Unfollowed" : "Following!", description: profile?.isFollowing ? `You unfollowed ${profile.displayName}` : `You are now following ${profile.displayName}` });
    },
    onError: () => toast({ title: "Error", description: "Could not update follow status.", variant: "destructive" }),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-literary pt-20 lg:pt-16 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-primary-amber/20 rounded-full animate-pulse mx-auto" />
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-48 mx-auto animate-pulse" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-literary pt-20 lg:pt-16 flex items-center justify-center">
        <div className="text-center">
          <Library className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-600 mb-2">Author not found</h2>
          <p className="text-text-secondary mb-6">No author found with the username "@{username}"</p>
          <Link href="/discover">
            <Button variant="outline">Browse Authors</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === profile.id;
  const hasPublishedBooks = profile.books?.some((b: any) => b.status === "published" || b.isPublished);

  return (
    <div className="min-h-screen bg-literary pt-20 lg:pt-16">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card className="glass-card mb-8 overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-primary-amber/30 via-primary-amber/10 to-transparent" />
          <CardContent className="px-6 pb-6 -mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <Avatar className="w-24 h-24 border-4 border-white dark:border-gray-900 shadow-lg flex-shrink-0">
                <AvatarImage src={profile.profileImageUrl || undefined} />
                <AvatarFallback className="text-3xl bg-primary-amber/20 text-primary-amber font-bold">
                  {profile.displayName?.[0]?.toUpperCase() || "A"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 sm:pb-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="font-display text-2xl font-bold">{profile.displayName}</h1>
                  <span className="text-sm text-text-secondary">@{username}</span>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {profile.subscriptionTier && (
                    <Badge className={`capitalize text-xs ${tierColor(profile.subscriptionTier)}`}>
                      {profile.subscriptionTier}
                    </Badge>
                  )}
                  {profile.isAuthor && (
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">Author</Badge>
                  )}
                  {hasPublishedBooks && (
                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 text-xs">
                      <Star className="w-3 h-3 mr-1" />Published Author
                    </Badge>
                  )}
                </div>
                {profile.bio && <p className="text-sm text-text-secondary max-w-lg">{profile.bio}</p>}
              </div>
              <div className="flex items-center gap-3 sm:pb-1">
                {!isOwnProfile && isAuthenticated && (
                  <Button
                    variant={profile.isFollowing ? "outline" : "default"}
                    size="sm"
                    onClick={() => followMutation.mutate()}
                    disabled={followMutation.isPending}
                    className="flex items-center gap-1"
                  >
                    {profile.isFollowing
                      ? <><UserMinus className="w-4 h-4" /> Unfollow</>
                      : <><UserPlus className="w-4 h-4" /> Follow</>}
                  </Button>
                )}
                {isOwnProfile && (
                  <Link href="/profile-settings">
                    <Button variant="outline" size="sm">Edit Profile</Button>
                  </Link>
                )}
              </div>
            </div>

            <div className="flex gap-6 mt-4 text-sm text-text-secondary border-t pt-4">
              <div className="text-center">
                <div className="font-bold text-lg text-foreground">{profile.books?.length ?? 0}</div>
                <div>Books</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-foreground">{profile.followerCount ?? 0}</div>
                <div>Followers</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-lg text-foreground">{profile.followingCount ?? 0}</div>
                <div>Following</div>
              </div>
              {profile.books?.filter((b: any) => b.status === "published" || b.isPublished).length > 0 && (
                <div className="text-center">
                  <div className="font-bold text-lg text-emerald-600">
                    {profile.books.filter((b: any) => b.status === "published" || b.isPublished).length}
                  </div>
                  <div>Published</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="books">
          <TabsList>
            <TabsTrigger value="books" className="flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Bibliography
            </TabsTrigger>
            <TabsTrigger value="followers" className="flex items-center gap-2">
              <Users className="w-4 h-4" /> Followers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="books" className="mt-6">
            {!profile.books?.length ? (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-text-secondary">No books published yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(profile.books as any[]).map((book: any) => (
                  <Card key={book.id} className="glass-card hover:glass-hover-effect transition-all">
                    <CardContent className="p-4 flex gap-4">
                      <div className="w-16 h-20 bg-gradient-to-br from-primary-amber/20 to-primary-amber/5 rounded-lg flex items-center justify-center flex-shrink-0">
                        {book.coverImageUrl ? (
                          <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <BookOpen className="w-7 h-7 text-primary-amber/50" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold line-clamp-2 text-sm">{book.title}</h3>
                        {book.genre && <Badge variant="outline" className="text-xs mt-1">{book.genre}</Badge>}
                        {(book.status === "published" || book.isPublished) && (
                          <Badge className="text-xs mt-1 ml-1 bg-emerald-100 text-emerald-700">Published</Badge>
                        )}
                        {book.description && <p className="text-xs text-text-secondary mt-2 line-clamp-2">{book.description}</p>}
                        <div className="mt-2">
                          <Link href={`/books/${book.id}`}>
                            <Button variant="outline" size="sm" className="text-xs flex items-center gap-1">
                              <ExternalLink className="w-3 h-3" /> Read
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="followers" className="mt-6">
            {!profile.followers?.length ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-text-secondary">No followers yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(profile.followers as any[]).map((follower: any) => {
                  const name = follower.firstName && follower.lastName
                    ? `${follower.firstName} ${follower.lastName}`
                    : follower.email?.split('@')[0] || "User";
                  return (
                    <Link key={follower.id} href={`/@${follower.email?.split('@')[0]}`}>
                      <Card className="glass-card hover:glass-hover-effect transition-all cursor-pointer">
                        <CardContent className="p-3 flex items-center gap-3">
                          <Avatar className="w-9 h-9">
                            <AvatarImage src={follower.profileImageUrl || undefined} />
                            <AvatarFallback className="text-sm bg-primary-amber/10 text-primary-amber">{name[0].toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-sm">{name}</span>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
