import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  Users,
  UserCheck,
  UserPlus,
  Star,
  Calendar,
  Crown,
  Feather,
  MessageSquare,
  ArrowLeft,
  BadgeCheck
} from "lucide-react";

interface PublicProfile {
  id: string;
  displayName: string;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  isAuthor: boolean;
  subscriptionTier: string;
  memberSince: string;
  books: Array<{
    id: number;
    title: string;
    description: string | null;
    coverImageUrl: string | null;
    status: string;
    genre: string | null;
    averageRating: string | null;
    reviewCount: number;
  }>;
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
  isOwnProfile: boolean;
}

interface Follower {
  id: string;
  displayName: string;
  profileImageUrl: string | null;
  subscriptionTier: string;
  followedAt: string;
}

function TierBadge({ tier }: { tier: string }) {
  const tierConfig: Record<string, { label: string; color: string }> = {
    platform_owner: { label: "Platform Owner", color: "bg-purple-600 text-white" },
    founders: { label: "Founding Member", color: "bg-amber-500 text-white" },
    publisher: { label: "Publisher", color: "bg-blue-600 text-white" },
    self_publisher: { label: "Self-Publisher", color: "bg-green-600 text-white" },
    author: { label: "Author", color: "bg-indigo-600 text-white" },
    reader: { label: "Reader", color: "bg-slate-600 text-white" },
    free: { label: "Free", color: "bg-slate-400 text-white" },
  };
  const cfg = tierConfig[tier] || { label: tier, color: "bg-slate-400 text-white" };
  return <Badge className={`${cfg.color} text-xs`}>{cfg.label}</Badge>;
}

export default function PublicProfilePage() {
  const [, params] = useRoute("/profile/:userId");
  const userId = params?.userId;
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState("books");

  const { data: profile, isLoading } = useQuery<PublicProfile>({
    queryKey: ["/api/users", userId, "profile"],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/users/${userId}/profile`);
      return res.json();
    },
    enabled: !!userId,
  });

  const { data: followers } = useQuery<Follower[]>({
    queryKey: ["/api/users", userId, "followers"],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/users/${userId}/followers`);
      return res.json();
    },
    enabled: !!userId && activeTab === "followers",
  });

  const { data: following } = useQuery<Follower[]>({
    queryKey: ["/api/users", userId, "following"],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/users/${userId}/following`);
      return res.json();
    },
    enabled: !!userId && activeTab === "following",
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (profile?.isFollowing) {
        await apiRequest("DELETE", `/api/users/${userId}/follow`);
      } else {
        await apiRequest("POST", `/api/users/${userId}/follow`);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/users", userId, "profile"] });
      toast({
        title: profile?.isFollowing ? "Unfollowed" : "Following!",
        description: profile?.isFollowing
          ? `You unfollowed ${profile?.displayName}`
          : `You are now following ${profile?.displayName}`,
      });
    },
    onError: () => {
      toast({ title: "Error", description: "Could not update follow status", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <div className="text-6xl mb-4">👤</div>
        <h1 className="text-2xl font-bold mb-2">Profile Not Found</h1>
        <p className="text-muted-foreground mb-6">This user doesn't exist or their profile is private.</p>
        <Link href="/home">
          <Button variant="outline"><ArrowLeft className="h-4 w-4 mr-2" />Back to Home</Button>
        </Link>
      </div>
    );
  }

  const initials = profile.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const memberYear = profile.memberSince
    ? new Date(profile.memberSince).getFullYear()
    : null;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
      {/* Back button */}
      <Link href="/home">
        <Button variant="ghost" size="sm" className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" />Back
        </Button>
      </Link>

      {/* Profile Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
            <Avatar className="h-24 w-24 shrink-0">
              <AvatarImage src={profile.profileImageUrl || undefined} />
              <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <h1 className="text-2xl font-bold">{profile.displayName}</h1>
                {profile.isAuthor && (
                  <Badge variant="secondary" className="gap-1">
                    <Feather className="h-3 w-3" /> Author
                  </Badge>
                )}
                {profile.books.some((b) => b.status === "published") && (
                  <Badge className="gap-1 bg-emerald-600 text-white hover:bg-emerald-700">
                    <BadgeCheck className="h-3 w-3" /> Published Author
                  </Badge>
                )}
                <TierBadge tier={profile.subscriptionTier} />
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {profile.books.length} book{profile.books.length !== 1 ? "s" : ""}
                </span>
                <button
                  onClick={() => setActiveTab("followers")}
                  className="flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <Users className="h-4 w-4" />
                  {profile.followerCount} follower{profile.followerCount !== 1 ? "s" : ""}
                </button>
                <button
                  onClick={() => setActiveTab("following")}
                  className="flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <UserCheck className="h-4 w-4" />
                  {profile.followingCount} following
                </button>
                {memberYear && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Member since {memberYear}
                  </span>
                )}
              </div>

              {!profile.isOwnProfile && currentUser && (
                <Button
                  onClick={() => followMutation.mutate()}
                  disabled={followMutation.isPending}
                  variant={profile.isFollowing ? "outline" : "default"}
                  size="sm"
                  className="gap-2"
                >
                  {profile.isFollowing ? (
                    <>
                      <UserCheck className="h-4 w-4" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      Follow
                    </>
                  )}
                </Button>
              )}

              {profile.isOwnProfile && (
                <Link href="/profile">
                  <Button variant="outline" size="sm">Edit Profile</Button>
                </Link>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="books">Books ({profile.books.length})</TabsTrigger>
          <TabsTrigger value="followers">Followers ({profile.followerCount})</TabsTrigger>
          <TabsTrigger value="following">Following ({profile.followingCount})</TabsTrigger>
        </TabsList>

        {/* Books Tab */}
        <TabsContent value="books" className="mt-4">
          {profile.books.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No public books yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.books.map((book) => (
                <Link key={book.id} href={`/books/${book.id}`}>
                  <Card className="cursor-pointer hover:shadow-md transition-shadow h-full">
                    <CardContent className="p-4 flex gap-3">
                      <div className="w-16 h-20 shrink-0 rounded overflow-hidden bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900 dark:to-purple-900 flex items-center justify-center">
                        {book.coverImageUrl ? (
                          <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover" />
                        ) : (
                          <BookOpen className="h-6 w-6 text-indigo-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold line-clamp-2 text-sm">{book.title}</h3>
                        {book.genre && (
                          <Badge variant="outline" className="text-xs mt-1">{book.genre}</Badge>
                        )}
                        {book.description && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{book.description}</p>
                        )}
                        {book.averageRating && (
                          <div className="flex items-center gap-1 mt-1 text-xs text-amber-500">
                            <Star className="h-3 w-3 fill-current" />
                            {parseFloat(book.averageRating).toFixed(1)} ({book.reviewCount})
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Followers Tab */}
        <TabsContent value="followers" className="mt-4">
          {!followers ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : followers.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No followers yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {followers.map((f) => (
                <Link key={f.id} href={`/profile/${f.id}`}>
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-3 flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={f.profileImageUrl || undefined} />
                        <AvatarFallback className="text-sm font-bold bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                          {f.displayName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{f.displayName}</p>
                        <TierBadge tier={f.subscriptionTier} />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Following Tab */}
        <TabsContent value="following" className="mt-4">
          {!following ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}
            </div>
          ) : following.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <UserCheck className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Not following anyone yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {following.map((f) => (
                <Link key={f.id} href={`/profile/${f.id}`}>
                  <Card className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-3 flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={f.profileImageUrl || undefined} />
                        <AvatarFallback className="text-sm font-bold bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                          {f.displayName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{f.displayName}</p>
                        <TierBadge tier={f.subscriptionTier} />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
