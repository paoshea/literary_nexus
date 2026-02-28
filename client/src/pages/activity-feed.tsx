import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  PenLine,
  Star,
  Share2,
  MessageCircle,
  Trophy,
  Users,
  Globe,
  UserPlus
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface FeedActivity {
  id: number;
  userId: string;
  displayName: string;
  profileImageUrl: string | null;
  isAuthor: boolean;
  activityType: string;
  entityType: string;
  entityId: number;
  value: number;
  metadata: Record<string, any>;
  createdAt: string;
  isFromFollowing: boolean;
}

function getActivityIcon(activityType: string) {
  switch (activityType) {
    case "write": return <PenLine className="h-4 w-4 text-indigo-500" />;
    case "read": return <BookOpen className="h-4 w-4 text-blue-500" />;
    case "review": return <Star className="h-4 w-4 text-yellow-500" />;
    case "share": return <Share2 className="h-4 w-4 text-green-500" />;
    case "comment": return <MessageCircle className="h-4 w-4 text-orange-500" />;
    case "achievement": return <Trophy className="h-4 w-4 text-amber-500" />;
    case "achievement_unlocked": return <Trophy className="h-4 w-4 text-amber-500" />;
    case "follow": return <UserPlus className="h-4 w-4 text-pink-500" />;
    default: return <Globe className="h-4 w-4 text-gray-400" />;
  }
}

function getActivityDescription(activity: FeedActivity): string {
  const typeLabel: Record<string, string> = {
    write: `wrote ${activity.value ? activity.value.toLocaleString() + " words" : ""}`,
    read: `read ${activity.value ? activity.value.toLocaleString() + " pages" : ""}`,
    review: "posted a review",
    share: "shared a book",
    comment: "posted a comment",
    achievement: `earned an achievement`,
    achievement_unlocked: `unlocked an achievement`,
    follow: "followed someone",
  };
  return typeLabel[activity.activityType] || `performed ${activity.activityType}`;
}

function ActivityCard({ activity }: { activity: FeedActivity }) {
  const initials = activity.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="py-4 px-4 flex items-start gap-4">
        <Link href={`/profile/${activity.userId}`}>
          <Avatar className="h-10 w-10 shrink-0 cursor-pointer hover:ring-2 hover:ring-indigo-400 transition-all">
            <AvatarImage src={activity.profileImageUrl || undefined} />
            <AvatarFallback className="text-sm font-bold bg-gradient-to-br from-indigo-400 to-purple-600 text-white">
              {initials}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <Link href={`/profile/${activity.userId}`}>
              <span className="font-semibold text-sm hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer">
                {activity.displayName}
              </span>
            </Link>
            {activity.isAuthor && (
              <Badge variant="secondary" className="text-xs py-0 px-1.5">Author</Badge>
            )}
            {activity.isFromFollowing && (
              <Badge className="text-xs py-0 px-1.5 bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 border-0">
                Following
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            {getActivityIcon(activity.activityType)}
            <span>{getActivityDescription(activity)}</span>
          </div>

          {activity.metadata?.book_title && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              📖 {activity.metadata.book_title}
            </p>
          )}
          {activity.metadata?.achievement_name && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5 font-medium">
              🏆 {activity.metadata.achievement_name}
            </p>
          )}
        </div>

        <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
        </span>
      </CardContent>
    </Card>
  );
}

export default function ActivityFeed() {
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data, isLoading } = useQuery<{ activities: FeedActivity[]; isFollowingFeed: boolean }>({
    queryKey: ["/api/activity/feed", page],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/activity/feed?limit=${limit}&offset=${page * limit}`);
      return res.json();
    },
    enabled: !!user,
  });

  const activities = data?.activities || [];
  const isFollowingFeed = data?.isFollowingFeed || false;

  return (
    <div className="container mx-auto px-4 py-6 max-w-2xl">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Globe className="h-6 w-6 text-indigo-500" />
            Activity Feed
          </h1>
          <Link href="/search">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Users className="h-4 w-4" />
              Discover People
            </Button>
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">
          {isFollowingFeed
            ? "Latest activity from people you follow"
            : "Trending activity across the BookBridge community — follow users to see a personalized feed"}
        </p>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="py-4 px-4 flex items-start gap-4">
                <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && activities.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Globe className="w-12 h-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No activity yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-4">
              Follow other readers and authors to see their activity here, or check back later as the community grows.
            </p>
            <Link href="/search">
              <Button className="gap-2">
                <Users className="h-4 w-4" />
                Find People to Follow
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {!isLoading && activities.length > 0 && (
        <div className="space-y-3">
          {activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}

          {activities.length === limit && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                onClick={() => setPage((p) => p + 1)}
                className="w-full"
              >
                Load more
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
