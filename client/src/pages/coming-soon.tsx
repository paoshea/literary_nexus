import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Smile, Calendar, Users, Star, Clock, ArrowRight, BarChart3, TrendingUp, Eye, Brain, Zap, FileText } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function ComingSoon() {
  const { user } = useAuth();

  const upcomingFeatures = [
    {
      id: 'joke-book',
      title: 'Community Joke Book',
      description: 'A collaborative collection of humor from our community members',
      icon: Smile,
      status: 'Ready for Launch',
      category: 'Community Feature',
      details: [
        'Multiple joke categories (Dad Jokes, Wordplay, Observational)',
        'Community voting and rating system', 
        'Featured joke of the day',
        'Collaborative editing and moderation'
      ],
      timeline: 'Next Major Update',
      priority: 'high'
    },
    {
      id: 'real-time-analytics',
      title: 'Real-Time Analytics Engine',
      description: 'Live data streaming and instant insights for Authors and Publishers',
      icon: Zap,
      status: 'In Development',
      category: 'Analytics Enhancement',
      details: [
        'Live reader engagement tracking',
        'Real-time revenue monitoring',
        'Instant notification alerts for milestones',
        'Auto-refreshing dashboard metrics'
      ],
      timeline: 'Q2 2025',
      priority: 'high'
    },
    {
      id: 'predictive-analytics',
      title: 'AI-Powered Predictive Analytics',
      description: 'Machine learning insights for growth forecasting and trend analysis',
      icon: Brain,
      status: 'In Development',
      category: 'Advanced Analytics',
      details: [
        'Sales forecasting for self-publishers',
        'Reader engagement predictions',
        'Market trend analysis',
        'Personalized growth recommendations'
      ],
      timeline: 'Q2 2025',
      priority: 'high'
    },
    {
      id: 'advanced-reader-insights',
      title: 'Deep Reader Behavior Analytics',
      description: 'Comprehensive insights into reading patterns and preferences',
      icon: Eye,
      status: 'In Development',
      category: 'Reader Analytics',
      details: [
        'Reading heatmaps and attention tracking',
        'Cross-device reading synchronization',
        'Personalized reading recommendations',
        'Social reading behavior analysis'
      ],
      timeline: 'Q2 2025',
      priority: 'medium'
    },
    {
      id: 'publisher-dashboard',
      title: 'Advanced Publisher Analytics Suite',
      description: 'Professional-grade analytics for self-publishing success',
      icon: TrendingUp,
      status: 'Planning Phase',
      category: 'Publisher Tools',
      details: [
        'Multi-book performance comparison',
        'Market positioning analysis',
        'Competitive intelligence insights',
        'Revenue optimization recommendations'
      ],
      timeline: 'Q3 2025',
      priority: 'medium'
    },
    {
      id: 'custom-reports',
      title: 'Custom Report Builder',
      description: 'Create personalized analytics reports with drag-and-drop simplicity',
      icon: FileText,
      status: 'Planning Phase',
      category: 'Analytics Tools',
      details: [
        'Drag-and-drop report designer',
        'Automated report scheduling',
        'PDF and Excel export options',
        'White-label reporting for publishers'
      ],
      timeline: 'Q3 2025',
      priority: 'medium'
    },
    {
      id: 'live-events',
      title: 'Virtual Book Events',
      description: 'Live author readings, book discussions, and community events',
      icon: Calendar,
      status: 'Planning Phase',
      category: 'Live Features',
      details: [
        'Scheduled author readings',
        'Interactive Q&A sessions',
        'Community book discussions',
        'Virtual book launches'
      ],
      timeline: 'Q3 2025',
      priority: 'medium'
    },
    {
      id: 'collaboration-tools',
      title: 'Advanced Collaboration Tools',
      description: 'Enhanced real-time writing and editing capabilities',
      icon: Users,
      status: 'Research Phase',
      category: 'Writing Tools',
      details: [
        'Real-time collaborative editing',
        'Version control and change tracking',
        'Comment and suggestion system',
        'Multi-author project management'
      ],
      timeline: 'Q4 2025',
      priority: 'low'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ready for Launch": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "In Development": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "Planning Phase": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "Research Phase": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-900/20";
      case "medium": return "border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/20";
      case "low": return "border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/20";
      default: return "border-gray-300 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/20";
    }
  };

  // Convert to guest page with CTA for non-authenticated users
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <Clock className="h-16 w-16 text-blue-500 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Discover What's Coming to BookBridge
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-3xl mx-auto">
              Explore our exciting roadmap of upcoming features including real-time analytics, 
              AI-powered predictions, community collaboration tools, and much more. Join our platform 
              to be part of the future of digital reading and publishing.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/enhanced-features-demo">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                  <Eye className="h-4 w-4 mr-2" />
                  Try Demo
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline">
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Sign Up Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">
            Coming Soon
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto px-2">
            Exciting new features are being developed to enhance your BookBridge experience. 
            As a founding member, you get an exclusive preview of what's coming next.
          </p>
        </div>

        {/* Featured - Community Joke Book */}
        <div className="mb-8 sm:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 sm:mb-6 flex items-center px-2 sm:px-0">
            <Star className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-500 mr-2" />
            Next Up: Community Joke Book
          </h2>
          
          <Card className="border-2 border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-900/20">
            <CardHeader className="pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                <div className="flex items-start sm:items-center space-x-3">
                  <div className="p-2 sm:p-3 bg-green-100 dark:bg-green-900 rounded-lg flex-shrink-0">
                    <Smile className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg sm:text-xl lg:text-2xl">Community Joke Book</CardTitle>
                    <CardDescription className="text-sm sm:text-base lg:text-lg">
                      A collaborative collection of humor from our community members
                    </CardDescription>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 self-start sm:self-auto text-xs sm:text-sm">
                  Ready for Launch
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 sm:mb-3 text-sm sm:text-base">Key Features</h4>
                  <ul className="space-y-1.5 sm:space-y-2 text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                    <li className="flex items-start">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full mt-1.5 sm:mt-2 mr-2 sm:mr-3 flex-shrink-0"></div>
                      Multiple joke categories (Dad Jokes, Wordplay, Observational)
                    </li>
                    <li className="flex items-start">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full mt-1.5 sm:mt-2 mr-2 sm:mr-3 flex-shrink-0"></div>
                      Community voting and rating system
                    </li>
                    <li className="flex items-start">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full mt-1.5 sm:mt-2 mr-2 sm:mr-3 flex-shrink-0"></div>
                      Featured joke of the day
                    </li>
                    <li className="flex items-start">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full mt-1.5 sm:mt-2 mr-2 sm:mr-3 flex-shrink-0"></div>
                      Collaborative editing and moderation
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 sm:mb-3 text-sm sm:text-base">Why It's Exciting</h4>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm sm:text-base">
                    Building on the success of our Family Book of Favorite Quotes, the Community Joke Book 
                    will bring laughter and joy to our platform. It's designed to showcase the humor and 
                    creativity of our founding members while creating a space for shared entertainment.
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-3 sm:pt-4 border-t border-green-200 dark:border-green-800 space-y-3 sm:space-y-0">
                <div className="flex items-center text-green-700 dark:text-green-300">
                  <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  <span className="font-medium text-xs sm:text-sm">Timeline: Next Major Update</span>
                </div>
                <Link href="/community">
                  <Button variant="outline" size="sm" className="border-green-300 text-green-700 hover:bg-green-100 dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900 w-full sm:w-auto">
                    Join the Collaboration
                    <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Featured Analytics Section */}
        <div className="mb-8 sm:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 sm:mb-6 flex items-center px-2 sm:px-0">
            <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500 mr-2" />
            Next-Generation Analytics
          </h2>
          
          <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2 mb-6">
            <Card className="border-2 border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/20">
              <CardHeader className="pb-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <Zap className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Real-Time Analytics Engine</CardTitle>
                    <CardDescription>Live data streaming for Authors and Publishers</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Watch your engagement metrics update in real-time as readers interact with your content.
                </p>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Live reader engagement tracking</li>
                  <li>• Instant revenue notifications</li>
                  <li>• Auto-refreshing dashboards</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-2 border-purple-300 bg-purple-50 dark:border-purple-700 dark:bg-purple-900/20">
              <CardHeader className="pb-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                    <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">AI-Powered Predictions</CardTitle>
                    <CardDescription>Machine learning insights for growth</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Get personalized recommendations based on advanced analytics and market trends.
                </p>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Sales forecasting</li>
                  <li>• Reader behavior predictions</li>
                  <li>• Growth recommendations</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-4 sm:p-6 rounded-lg border border-blue-200 dark:border-blue-800">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Why These Analytics Matter
            </h3>
            <div className="grid gap-4 md:grid-cols-3 text-sm">
              <div>
                <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">For Authors</h4>
                <p className="text-gray-600 dark:text-gray-400">
                  Understand exactly when and how readers engage with your work to optimize your writing strategy.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-green-700 dark:text-green-300 mb-1">For Publishers</h4>
                <p className="text-gray-600 dark:text-gray-400">
                  Make data-driven decisions about market positioning and revenue optimization.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-purple-700 dark:text-purple-300 mb-1">For Readers</h4>
                <p className="text-gray-600 dark:text-gray-400">
                  Discover personalized reading recommendations based on your unique patterns and preferences.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* All Upcoming Features */}
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 sm:mb-6 px-2 sm:px-0">
            Full Roadmap
          </h2>
          
          <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
            {upcomingFeatures.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Card key={feature.id} className={`transition-all hover:shadow-lg ${getPriorityColor(feature.priority)}`}>
                  <CardHeader className="pb-3 sm:pb-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between space-y-2 sm:space-y-0">
                      <div className="flex items-start space-x-3">
                        <div className="p-1.5 sm:p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm flex-shrink-0">
                          <IconComponent className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600 dark:text-gray-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <CardTitle className="text-base sm:text-lg">{feature.title}</CardTitle>
                          <CardDescription className="text-sm">{feature.description}</CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 sm:space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                      <Badge variant="outline" className="text-xs self-start">
                        {feature.category}
                      </Badge>
                      <Badge className={`${getStatusColor(feature.status)} text-xs self-start sm:self-auto`}>
                        {feature.status}
                      </Badge>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-1.5 sm:mb-2 text-sm sm:text-base">Features Include:</h4>
                      <ul className="space-y-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                        {feature.details.map((detail, index) => (
                          <li key={index} className="flex items-start">
                            <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-gray-400 rounded-full mt-1.5 sm:mt-2 mr-2 flex-shrink-0"></div>
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="flex items-center text-xs sm:text-sm text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-gray-700">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      <span>Expected: {feature.timeline}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-8 sm:mt-12 text-center">
          <Card className="border-2 border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/20">
            <CardContent className="py-6 sm:py-8 px-4 sm:px-6">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-3 sm:mb-4">
                Help Shape the Future
              </h3>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 max-w-2xl mx-auto">
                As a founding member, your feedback drives our development priorities. 
                Join the conversation and help us build the features you want most.
              </p>
              <div className="flex flex-col sm:flex-row sm:justify-center space-y-3 sm:space-y-0 sm:space-x-4">
                <Link href="/community-forum">
                  <Button className="w-full sm:w-auto">
                    Share Feedback
                    <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/collaboration-hub">
                  <Button variant="outline" className="w-full sm:w-auto">
                    Join Collaboration Hub
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}