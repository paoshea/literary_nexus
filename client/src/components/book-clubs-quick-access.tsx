import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, 
  BookOpen, 
  MessageCircle, 
  Calendar,
  ArrowRight,
  Star,
  TrendingUp
} from "lucide-react";
import { Link } from "wouter";

export function BookClubsQuickAccess() {
  const quickStats = [
    { icon: Users, label: "Active Clubs", value: "1,247", color: "blue" },
    { icon: BookOpen, label: "Books Reading", value: "892", color: "green" },
    { icon: MessageCircle, label: "Discussions", value: "5,634", color: "purple" },
    { icon: Calendar, label: "Events This Week", value: "127", color: "orange" }
  ];

  const featuredClubs = [
    {
      name: "Family Book of Quotes",
      description: "Exclusive founding member community",
      members: null,
      isSpecial: true,
      category: "Special"
    },
    {
      name: "Science Fiction Explorers",
      description: "Exploring the universe of sci-fi literature",
      members: 324,
      isSpecial: false,
      category: "Sci-Fi"
    },
    {
      name: "Classic Literature Circle",
      description: "Timeless books, timeless discussions",
      members: 198,
      isSpecial: false,
      category: "Classics"
    }
  ];

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" />
          Book Clubs
          <Badge variant="secondary" className="bg-blue-100 text-blue-700">
            <Star className="h-3 w-3 mr-1" />
            Phase 2
          </Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Join reading communities and connect with fellow book lovers
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          {quickStats.slice(0, 2).map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <div key={index} className="text-center p-3 bg-white rounded-lg border">
                <IconComponent className={`h-5 w-5 mx-auto mb-1 text-${stat.color}-600`} />
                <div className="text-lg font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* Featured Clubs */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Featured Clubs</h4>
          {featuredClubs.slice(0, 2).map((club, index) => (
            <div key={index} className="p-3 bg-white rounded-lg border flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h5 className="text-sm font-medium">{club.name}</h5>
                  {club.isSpecial && (
                    <Badge variant="secondary" className="bg-gold-100 text-gold-700 text-xs">
                      Special
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{club.description}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Users className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{club.members === null ? "Founding member community" : `${club.members} members`}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <Link href="/book-clubs">
            <Button className="w-full" variant="default">
              <Users className="h-4 w-4 mr-2" />
              Explore Book Clubs
              <ArrowRight className="h-4 w-4 ml-auto" />
            </Button>
          </Link>
          <Link href="/book-clubs?tab=my-clubs">
            <Button className="w-full" variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Create New Club
            </Button>
          </Link>
        </div>

        {/* Growth Indicator */}
        <div className="flex items-center justify-center gap-2 pt-2 border-t">
          <TrendingUp className="h-4 w-4 text-green-600" />
          <span className="text-xs text-green-600 font-medium">+23% growth this month</span>
        </div>
      </CardContent>
    </Card>
  );
}