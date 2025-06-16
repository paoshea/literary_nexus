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
  MessageSquare,
  Download,
  Zap,
  Camera,
  Crown
} from "lucide-react";
import { Link } from "wouter";

export default function FeaturingNow() {
  const { user, isAuthenticated } = useAuth();

  // Real platform features currently available with subscription tier information
  const platformFeatures = [
    {
      title: "Advanced Data Export Center",
      description: "Multi-format data exports (PDF, Excel, CSV) with automated scheduling and Business Intelligence API access",
      status: "Live",
      users: "Self-Publisher tier and above",
      badge: "NEW",
      icon: Download,
      color: "text-emerald-500",
      tier: "Self-Publisher ($24.99/month)"
    },
    {
      title: "Real-Time Analytics Engine",
      description: "Live dashboard updates with WebSocket-powered analytics for all user roles with 5-second data streaming",
      status: "Live",
      users: "Author tier and above",
      badge: "Premium",
      icon: Zap,
      color: "text-red-500",
      tier: "Author ($12.99/month)"
    },
    {
      title: "Complete Book Creation Suite",
      description: "Full-featured book editor with chapter management, formatting tools, and collaborative editing capabilities",
      status: "Live",
      users: "Free tier and above",
      badge: "Core Feature",
      icon: BookOpen,
      color: "text-blue-500",
      tier: "Free ($0/month)"
    },
    {
      title: "Personal Quote Collections",
      description: "Create and manage personal quote books with categorization and search functionality",
      status: "Live", 
      users: "Free tier and above",
      badge: "Popular",
      icon: Quote,
      color: "text-purple-500",
      tier: "Free ($0/month)"
    },
    {
      title: "Photo Story Books",
      description: "Create multimedia content with images, captions, and collaborative features for visual storytelling",
      status: "Live",
      users: "Author tier and above",
      badge: "Creative",
      icon: Camera,
      color: "text-orange-500",
      tier: "Author ($12.99/month)"
    },
    {
      title: "Self-Publishing Marketplace",
      description: "Complete marketplace for authors to publish and sell their books with integrated payment processing",
      status: "Live",
      users: "Self-Publisher tier and above",
      badge: "Revenue Ready",
      icon: Star,
      color: "text-yellow-500",
      tier: "Self-Publisher ($24.99/month)"
    },
    {
      title: "Advanced Analytics Dashboard",
      description: "Comprehensive analytics for authors, readers, and platform performance with detailed insights",
      status: "Live",
      users: "Reader tier and above",
      badge: "Insights",
      icon: BarChart3,
      color: "text-green-500",
      tier: "Reader ($4.99/month)"
    },
    {
      title: "Book Club Management",
      description: "Create and join book clubs with discussion forums, reading schedules, and member dashboards",
      status: "Live",
      users: "Reader tier and above",
      badge: "Social",
      icon: Users,
      color: "text-indigo-500",
      tier: "Reader ($4.99/month)"
    },
    {
      title: "Mobile Reading Experience",
      description: "Progressive Web App with offline reading, downloadable content, and mobile-optimized interface",
      status: "Live",
      users: "Free tier and above",
      badge: "Mobile First",
      icon: Smartphone,
      color: "text-pink-500",
      tier: "Free ($0/month)"
    },
    {
      title: "Founding Member Benefits",
      description: "Lifetime access to all platform features with exclusive founding member recognition and privileges",
      status: "Live",
      users: "Founding members only",
      badge: "Exclusive",
      icon: Crown,
      color: "text-gold-500",
      tier: "Founding Member (Lifetime)"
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

          {/* Community Highlights - Moved to Top */}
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
                      <Badge 
                        variant="secondary" 
                        className={`${
                          feature.badge === 'NEW' 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200' 
                            : feature.badge === 'Premium'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            : feature.badge === 'Exclusive'
                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                            : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        }`}
                      >
                        {feature.badge}
                      </Badge>
                    </div>
                    <CardDescription className="text-sm mb-3">
                      {feature.description}
                    </CardDescription>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 mb-2">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        Requires: {feature.tier}
                      </p>
                    </div>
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

          {/* Subscription Tiers Overview */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-2xl text-center">Choose Your BookBridge Experience</CardTitle>
              <CardDescription className="text-center">
                Different features unlock at different subscription levels
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-5 text-center">
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800">
                  <div className="text-lg font-bold text-green-600">Free</div>
                  <div className="text-2xl font-bold">$0</div>
                  <div className="text-sm text-gray-500">per month</div>
                  <div className="mt-2 text-xs">Basic writing & reading</div>
                </div>
                <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                  <div className="text-lg font-bold text-blue-600">Reader</div>
                  <div className="text-2xl font-bold">$4.99</div>
                  <div className="text-sm text-gray-500">per month</div>
                  <div className="mt-2 text-xs">+ Analytics & Book Clubs</div>
                </div>
                <div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                  <div className="text-lg font-bold text-purple-600">Author</div>
                  <div className="text-2xl font-bold">$12.99</div>
                  <div className="text-sm text-gray-500">per month</div>
                  <div className="mt-2 text-xs">+ Photo Stories & Real-Time Analytics</div>
                </div>
                <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-900/20">
                  <div className="text-lg font-bold text-orange-600">Self-Publisher</div>
                  <div className="text-2xl font-bold">$24.99</div>
                  <div className="text-sm text-gray-500">per month</div>
                  <div className="mt-2 text-xs">+ Marketplace & Data Export</div>
                </div>
                <div className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                  <div className="text-lg font-bold text-yellow-600">Publisher</div>
                  <div className="text-2xl font-bold">$49.99</div>
                  <div className="text-sm text-gray-500">per month</div>
                  <div className="mt-2 text-xs">+ Advanced BI & API Access</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Call to Action */}
          <Card className="text-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to Get Started?</CardTitle>
              <CardDescription className="text-blue-100">
                Start with our free tier and upgrade as your needs grow
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/api/login">
                  <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-100">
                    Start Free Today
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <p className="mt-4 text-sm text-blue-100">
                No credit card required • Upgrade anytime • Cancel anytime
              </p>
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

        {/* Community Highlights - Moved to Top */}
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

        {/* Feature Showcase for Logged-in Users */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card className="hover:shadow-lg transition-shadow border-emerald-200 dark:border-emerald-800">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Download className="h-5 w-5 text-emerald-500" />
                  Data Export Center
                </CardTitle>
                <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">NEW</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Export your data in multiple formats (PDF, Excel, CSV) with automated scheduling and BI API access.
              </p>
              <Link href="/data-export-center">
                <Button size="sm" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                  Explore Export Center
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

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