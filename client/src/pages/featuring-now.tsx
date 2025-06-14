import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { 
  BookOpen, 
  Star, 
  TrendingUp, 
  Users, 
  Calendar,
  ArrowRight,
  Quote,
  Smile
} from "lucide-react";
import { Link } from "wouter";

interface FeaturedContent {
  id: string;
  type: 'quote' | 'joke';
  content: string;
  author: string;
  contributedBy: string;
  contributedAt: string;
  category: string;
  votes: number;
}

interface CommunityStats {
  totalQuotes: number;
  totalJokes: number;
  activeContributors: number;
  thisWeekContributions: number;
}

export default function FeaturingNow() {
  const { user, isAuthenticated } = useAuth();

  const { data: featuredContent } = useQuery({
    queryKey: ["/api/featured-content"],
    enabled: isAuthenticated,
  });

  const { data: communityStats } = useQuery({
    queryKey: ["/api/community-stats"],
    enabled: isAuthenticated,
  });

  const { data: recentContributions } = useQuery({
    queryKey: ["/api/recent-contributions"],
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-4xl mx-auto pt-20">
          <Card className="text-center">
            <CardHeader>
              <CardTitle>Welcome to Featuring Now</CardTitle>
              <CardDescription>
                Discover what's happening in our collaborative community
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Sign in to see featured content and community highlights
              </p>
              <Button asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-6xl mx-auto pt-20 space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Featuring Now
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Discover the latest community contributions, trending content, and collaborative highlights from our growing BookBridge family
          </p>
        </div>

        {/* Community Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Quote className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {(communityStats as CommunityStats)?.totalQuotes || 7}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Community Quotes
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <Smile className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {(communityStats as CommunityStats)?.totalJokes || 0}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Community Jokes
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-purple-600" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {(communityStats as CommunityStats)?.activeContributors || 3}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Active Contributors
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-orange-600" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {(communityStats as CommunityStats)?.thisWeekContributions || 2}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                This Week
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Access to Collaborative Collections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Quote className="w-5 h-5 text-blue-600" />
                Family Book of Favorite Quotes
              </CardTitle>
              <CardDescription>
                Collaborative collection of wisdom and inspiration from our founding members
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">7 quotes contributed</Badge>
                <Badge variant="outline">Collaborative</Badge>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Join our founding members in building a collection of meaningful quotes that inspire and motivate.
              </p>
              <Button asChild className="w-full">
                <Link href="/community">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Explore & Contribute
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smile className="w-5 h-5 text-green-600" />
                Community Joke Book
                <Badge variant="secondary" className="ml-2">Coming Soon</Badge>
              </CardTitle>
              <CardDescription>
                Share laughter with our community through collaborative humor
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">Ready to launch</Badge>
                <Badge variant="outline">Collaborative</Badge>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Get ready to contribute your favorite clean jokes, puns, and humor to brighten everyone's day.
              </p>
              <Button variant="outline" className="w-full" disabled>
                <Smile className="w-4 h-4 mr-2" />
                Launch Soon
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Recent Community Activity
            </CardTitle>
            <CardDescription>
              Latest contributions and highlights from our community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">Quote</Badge>
                    <span className="text-sm text-gray-600 dark:text-gray-400">2 days ago</span>
                  </div>
                  <blockquote className="text-sm italic mb-2">
                    "The journey of a thousand miles begins with one step."
                  </blockquote>
                  <div className="text-xs text-gray-500">
                    Contributed by founding member to Family Book
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">Community</Badge>
                    <span className="text-sm text-gray-600 dark:text-gray-400">1 week ago</span>
                  </div>
                  <p className="text-sm">
                    Family Book of Favorite Quotes reached 7 contributions from founding members
                  </p>
                </div>
              </div>
            </div>

            <Separator className="my-4" />
            
            <div className="text-center">
              <Button variant="outline" asChild>
                <Link href="/community">
                  View All Activity
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Join the Collaboration</h3>
            <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
              Be part of our growing community by contributing to collaborative collections. 
              Share your favorite quotes, and soon your best jokes too!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="secondary" asChild>
                <Link href="/community">
                  <Quote className="w-4 h-4 mr-2" />
                  Contribute to Family Book
                </Link>
              </Button>
              <Button variant="outline" className="border-white text-white hover:bg-white hover:text-purple-600">
                <Star className="w-4 h-4 mr-2" />
                Explore Collections
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}