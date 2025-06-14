import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { 
  BookOpen, 
  Star, 
  Quote,
  ArrowRight,
  Users,
  BarChart3,
  Smartphone,
  MessageSquare
} from "lucide-react";
import { Link } from "wouter";

export default function FeaturingNow() {
  const { user, isAuthenticated } = useAuth();

  // Real platform features currently available
  const platformFeatures = [
    {
      title: "Complete Book Creation Suite",
      description: "Full-featured book editor with chapter management, formatting tools, and collaborative editing capabilities",
      status: "Live",
      users: "Available to all users",
      badge: "Core Feature",
      icon: BookOpen,
      color: "text-blue-500"
    },
    {
      title: "Personal Quote Collections",
      description: "Create and manage personal quote books with categorization and search functionality",
      status: "Live", 
      users: "Active collections created",
      badge: "Popular",
      icon: Quote,
      color: "text-purple-500"
    },
    {
      title: "Self-Publishing Marketplace",
      description: "Complete marketplace for authors to publish and sell their books with integrated payment processing",
      status: "Live",
      users: "Ready for publishers",
      badge: "Revenue Ready",
      icon: Star,
      color: "text-yellow-500"
    },
    {
      title: "Advanced Analytics Dashboard",
      description: "Comprehensive analytics for authors, readers, and platform performance with real-time insights",
      status: "Live",
      users: "Role-based access",
      badge: "Pro Feature",
      icon: BarChart3,
      color: "text-green-500"
    },
    {
      title: "Book Club Management",
      description: "Create and join book clubs with discussion forums, reading schedules, and member dashboards",
      status: "Live",
      users: "Community driven",
      badge: "Social",
      icon: Users,
      color: "text-indigo-500"
    },
    {
      title: "Mobile Reading Experience",
      description: "Progressive Web App with offline reading, downloadable content, and mobile-optimized interface",
      status: "Live",
      users: "Cross-device sync",
      badge: "Mobile First",
      icon: Smartphone,
      color: "text-pink-500"
    }
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-6xl mx-auto pt-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Featuring Now
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Discover the powerful features already live on BookBridge. Join our growing community of authors and readers.
            </p>
          </div>

          {/* Live Features Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {platformFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <IconComponent className={`h-5 w-5 ${feature.color}`} />
                        {feature.title}
                      </CardTitle>
                      <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {feature.badge}
                      </Badge>
                    </div>
                    <CardDescription className="text-sm">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium text-green-600 dark:text-green-400">
                          {feature.status}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {feature.users}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Call to Action */}
          <Card className="text-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to Get Started?</CardTitle>
              <CardDescription className="text-blue-100">
                All these features are available immediately when you join BookBridge
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/api/login">
                  <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
                    Sign Up Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-6xl mx-auto pt-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Platform Highlights
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Explore what's working great on BookBridge and discover features you might have missed.
          </p>
        </div>

        {/* Feature Showcase for Logged-in Users */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-500" />
                  Your Books
                </CardTitle>
                <Badge variant="secondary">Active</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Access your complete library, continue editing works in progress, and manage your publications.
              </p>
              <Link href="/author-books">
                <Button size="sm" className="w-full">
                  View Library
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Quote className="h-5 w-5 text-purple-500" />
                  Quote Collections
                </CardTitle>
                <Badge variant="secondary">Popular</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Create personal quote books and contribute to collaborative collections.
              </p>
              <Link href="/quote-books">
                <Button size="sm" className="w-full">
                  Explore Quotes
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-green-500" />
                  Analytics
                </CardTitle>
                <Badge variant="secondary">Insights</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Track your reading habits, writing progress, and engagement metrics.
              </p>
              <Link href="/analytics">
                <Button size="sm" className="w-full">
                  View Analytics
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Community Highlights */}
        <Card className="bg-gradient-to-r from-purple-500 to-pink-600 text-white mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Community Highlights</CardTitle>
            <CardDescription className="text-purple-100">
              Connect with fellow authors and readers in our growing community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Book Clubs
                </h3>
                <p className="text-sm text-purple-100 mb-2">
                  Join discussions, set reading goals, and connect with readers who share your interests.
                </p>
                <Link href="/book-clubs">
                  <Button variant="secondary" size="sm">
                    Browse Clubs
                  </Button>
                </Link>
              </div>
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Community Forum
                </h3>
                <p className="text-sm text-purple-100 mb-2">
                  Share ideas, get feedback, and participate in community discussions.
                </p>
                <Link href="/community-forum">
                  <Button variant="secondary" size="sm">
                    Join Discussions
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Platform Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Activity</CardTitle>
            <CardDescription>
              Real-time snapshot of BookBridge activity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">Live</div>
                <div className="text-sm text-gray-500">All Features</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">Ready</div>
                <div className="text-sm text-gray-500">Publishing Tools</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">Active</div>
                <div className="text-sm text-gray-500">Community</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">Growing</div>
                <div className="text-sm text-gray-500">User Base</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}