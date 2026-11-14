import { useQuery } from "@tanstack/react-query";
import "./home-card-polish.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  BookOpen, 
  MessageCircle, 
  Calendar,
  TrendingUp,
  Star,
  ArrowRight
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

interface BookClubStats {
  totalClubs: number;
  activeClubs: number;
  totalMembers: number;
  weeklyEvents: number;
  popularCategories: Array<{ category: string; count: number }>;
}

export function BookClubsStats() {
  // Fetch book clubs data
  const { data: clubs, isLoading: clubsLoading } = useQuery<BookClub[]>({
    queryKey: ["/api/book-clubs"],
    staleTime: 30000, // 30 seconds
  });

  // Calculate stats from real data
  const stats: BookClubStats = {
    totalClubs: clubs?.length || 0,
    activeClubs: clubs?.filter(club => club.status === 'active').length || 0,
    totalMembers: clubs?.reduce((sum, club) => sum + club.memberCount, 0) || 0,
    weeklyEvents: 0, // Will be updated when events API is ready
    popularCategories: clubs?.reduce((acc, club) => {
      if (club.category) {
        const existing = acc.find(item => item.category === club.category);
        if (existing) {
          existing.count++;
        } else {
          acc.push({ category: club.category, count: 1 });
        }
      }
      return acc;
    }, [] as Array<{ category: string; count: number }>).sort((a, b) => b.count - a.count).slice(0, 3) || []
  };

  const quickStatsData = [
    { icon: Users, label: "Active Clubs", value: stats.activeClubs.toString(), color: "blue" },
    { icon: BookOpen, label: "Total Clubs", value: stats.totalClubs.toString(), color: "green" },
    { icon: MessageCircle, label: "Members", value: stats.totalMembers.toString(), color: "purple" },
    { icon: Calendar, label: "Categories", value: stats.popularCategories.length.toString(), color: "orange" }
  ];

  if (clubsLoading) {
    return (
      <Card className="book-clubs-summary border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Book Clubs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="book-clubs-summary border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" />
          Book Clubs
          <Badge variant="secondary" className="bg-blue-100 text-blue-700">
            <Star className="h-3 w-3 mr-1" />
            Live Data
          </Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Join reading communities and connect with fellow book lovers
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Real-time Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          {quickStatsData.slice(0, 2).map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="club-stat-surface text-center p-3 rounded-lg border">
                <IconComponent className={`h-5 w-5 mx-auto mb-1 text-${stat.color}-600`} />
                <div className="text-lg font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Featured Categories from Real Data */}
        {stats.popularCategories.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Popular Categories</h4>
            {stats.popularCategories.slice(0, 2).map((category, index) => (
              <div key={index} className="club-stat-surface p-3 rounded-lg border flex items-center justify-between">
                <div className="flex-1">
                  <h5 className="text-sm font-medium capitalize">{category.category}</h5>
                  <div className="flex items-center gap-2 mt-1">
                    <Users className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{category.count} clubs</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Data State */}
        {stats.totalClubs === 0 && (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">No book clubs yet. Be the first to create one!</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          <Link href="/book-clubs">
            <Button className="w-full" variant="default">
              <Users className="h-4 w-4 mr-2" />
              Explore Book Clubs
              <ArrowRight className="h-4 w-4 ml-auto" />
            </Button>
          </Link>
          <Link href="/book-clubs?tab=management">
            <Button className="w-full" variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Create New Club
            </Button>
          </Link>
        </div>

        {/* Growth Indicator - Real Time */}
        {stats.totalClubs > 0 && (
          <div className="flex items-center justify-center gap-2 pt-2 border-t">
            <TrendingUp className="h-4 w-4 text-green-600" />
            <span className="text-xs text-green-600 font-medium">
              {stats.activeClubs} active of {stats.totalClubs} total clubs
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}