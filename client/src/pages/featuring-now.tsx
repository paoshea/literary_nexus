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
  Crown,
  Activity,
  CheckCircle,
  TrendingUp,
  Rocket,
  Settings
} from "lucide-react";
import { Link } from "wouter";

export default function FeaturingNow() {
  const { user, isAuthenticated } = useAuth();
  
  // Force cache refresh for enterprise features update
  const deploymentVersion = "2025-06-17-enterprise-features-v3-ENTERPRISE";
  console.log(`[FeaturingNow] Loading version: ${deploymentVersion}`);
  console.log(`[FeaturingNow] Enterprise features enabled: Custom Reporting Dashboard, Predictive Analytics Module`);
  
  // Force browser cache refresh
  document.title = `BookBridge - Featuring Now (${deploymentVersion})`;

  // Real platform features currently available with subscription tier information
  const platformFeatures = [
    {
      title: "Custom Reporting Dashboard",
      description: "Visual report builder with drag-and-drop widgets, collaborative analytics, and white-label branding for enterprise clients",
      status: "Live",
      users: "Publisher tier only",
      badge: "NEW",
      icon: BarChart3,
      color: "text-blue-600",
      tier: "Publisher ($49.99/month)"
    },
    {
      title: "Predictive Analytics Module",
      description: "AI-powered sales forecasting, reader behavior analysis, content performance prediction, and market trend insights",
      status: "Live", 
      users: "Publisher tier only",
      badge: "AI-Powered",
      icon: TrendingUp,
      color: "text-purple-600",
      tier: "Publisher ($49.99/month)"
    },
    {
      title: "Advanced Data Export Center",
      description: "Multi-format data exports (PDF, Excel, CSV) with automated scheduling and Business Intelligence API access",
      status: "Live",
      users: "Self-Publisher tier and above",
      badge: "Premium",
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

          {/* ENTERPRISE FEATURES SHOWCASE - First Two Cards */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
              🚀 New Enterprise Features
            </h2>
            <div className="grid gap-6 md:grid-cols-2 mb-8">
              {/* Custom Reporting Dashboard */}
              <Card className="hover:shadow-lg transition-shadow border-2 border-blue-200">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                      Custom Reporting Dashboard
                    </CardTitle>
                    <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                      NEW
                    </Badge>
                  </div>
                  <CardDescription className="text-sm mb-3">
                    Visual report builder with drag-and-drop widgets, collaborative analytics, and white-label branding for enterprise clients
                  </CardDescription>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 mb-2">
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Requires: Publisher ($49.99/month)
                    </p>
                  </div>
                </CardHeader>
              </Card>

              {/* Predictive Analytics Module */}
              <Card className="hover:shadow-lg transition-shadow border-2 border-purple-200">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-purple-600" />
                      Predictive Analytics Module
                    </CardTitle>
                    <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                      AI-Powered
                    </Badge>
                  </div>
                  <CardDescription className="text-sm mb-3">
                    AI-powered sales forecasting, reader behavior analysis, content performance prediction, and market trend insights
                  </CardDescription>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2 mb-2">
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                      Requires: Publisher ($49.99/month)
                    </p>
                  </div>
                </CardHeader>
              </Card>
            </div>
          </div>

          {/* Core Platform Features */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
            {platformFeatures.slice(2).map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <Card key={index + 2} className="hover:shadow-lg transition-shadow">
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
                            : feature.badge === 'AI-Powered'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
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
                <div className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-300">
                  <div className="text-lg font-bold text-yellow-600">Publisher</div>
                  <div className="text-2xl font-bold">$49.99</div>
                  <div className="text-sm text-gray-500">per month</div>
                  <div className="mt-2 text-xs">+ AI Analytics & Custom Dashboards</div>
                  <div className="mt-1 text-xs text-yellow-700 font-medium">Enterprise Features</div>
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

        {/* Live Feature Status - Moved to Second Position */}
        <Card className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 mb-8">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Rocket className="h-5 w-5 text-indigo-500" />
              Live Feature Status
            </CardTitle>
            <CardDescription>
              Real-time status of BookBridge's key features and capabilities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">Real-Time Analytics</span>
                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">LIVE</Badge>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">Data Export Center</span>
                <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">NEW</Badge>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">Photo Story Books</span>
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">ACTIVE</Badge>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">Book Clubs</span>
                <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">READY</Badge>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">AI Writing Assistant</span>
                <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">CONFIG</Badge>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">Mobile PWA</span>
                <Badge className="bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">DEPLOYED</Badge>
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



        {/* Enhanced Platform Activity */}
        <Card className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-800 dark:via-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <Activity className="h-6 w-6 text-blue-500" />
              Platform Activity Dashboard
            </CardTitle>
            <CardDescription className="text-lg">
              Real-time snapshot of BookBridge's thriving ecosystem
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Main Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-blue-100 dark:border-blue-800">
                <div className="flex items-center justify-center mb-2">
                  <Zap className="h-8 w-8 text-blue-500" />
                </div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">100%</div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-300">System Uptime</div>
                <div className="text-xs text-gray-500 mt-1">All features operational</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-green-100 dark:border-green-800">
                <div className="flex items-center justify-center mb-2">
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">47</div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-300">Features Live</div>
                <div className="text-xs text-gray-500 mt-1">Publishing tools active</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-purple-100 dark:border-purple-800">
                <div className="flex items-center justify-center mb-2">
                  <Users className="h-8 w-8 text-purple-500" />
                </div>
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">6</div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-300">Founding Members</div>
                <div className="text-xs text-gray-500 mt-1">Community engaged</div>
              </div>
              
              <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-orange-100 dark:border-orange-800">
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="h-8 w-8 text-orange-500" />
                </div>
                <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">92%</div>
                <div className="text-sm font-medium text-gray-600 dark:text-gray-300">Platform Complete</div>
                <div className="text-xs text-gray-500 mt-1">Near production ready</div>
              </div>
            </div>



            {/* Quick Actions */}
            <div className="mt-6 flex flex-wrap gap-3 justify-center">
              <Link href="/platform-owner-analytics">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  View Full Analytics
                </Button>
              </Link>
              <Link href="/platform-settings">
                <Button size="sm" variant="outline">
                  <Settings className="mr-2 h-4 w-4" />
                  Platform Settings
                </Button>
              </Link>
              <Link href="/real-time-analytics">
                <Button size="sm" variant="outline" className="border-green-300 text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-300">
                  <Activity className="mr-2 h-4 w-4" />
                  Live Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}