import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { 
  BookOpen, 
  Star, 
  Calendar,
  ArrowRight,
  Quote,
  Heart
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



export default function FeaturingNow() {
  const { user, isAuthenticated } = useAuth();

  const { data: featuredContent } = useQuery({
    queryKey: ["/api/featured-content"],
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
                <Heart className="w-5 h-5 text-green-600" />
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
                <Heart className="w-4 h-4 mr-2" />
                Launch Soon
              </Button>
            </CardContent>
          </Card>
        </div>




      </div>
    </div>
  );
}