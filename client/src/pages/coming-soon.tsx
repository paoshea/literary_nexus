import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Smile, Calendar, Users, Star, Clock, ArrowRight } from "lucide-react";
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
      id: 'advanced-analytics',
      title: 'Enhanced Reader Analytics',
      description: 'Deeper insights into reading patterns and community engagement',
      icon: Star,
      status: 'In Development',
      category: 'Analytics Enhancement',
      details: [
        'Reading habit visualizations',
        'Community engagement metrics',
        'Personalized reading recommendations',
        'Social reading features'
      ],
      timeline: 'Q2 2025',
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

  // Show access message for non-founding members
  if (!user?.isFoundingAuthor && !user?.isFoundingReader) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <Clock className="h-16 w-16 text-gray-400 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Coming Soon
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
              Exciting new features are in development! This preview is currently available to founding members.
            </p>
            <Link href="/">
              <Button>
                <ArrowRight className="h-4 w-4 mr-2" />
                Return to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Coming Soon
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Exciting new features are being developed to enhance your BookBridge experience. 
            As a founding member, you get an exclusive preview of what's coming next.
          </p>
        </div>

        {/* Featured - Community Joke Book */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center">
            <Star className="h-6 w-6 text-yellow-500 mr-2" />
            Next Up: Community Joke Book
          </h2>
          
          <Card className="border-2 border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-900/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                    <Smile className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Community Joke Book</CardTitle>
                    <CardDescription className="text-lg">
                      A collaborative collection of humor from our community members
                    </CardDescription>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                  Ready for Launch
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Key Features</h4>
                  <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      Multiple joke categories (Dad Jokes, Wordplay, Observational)
                    </li>
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      Community voting and rating system
                    </li>
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      Featured joke of the day
                    </li>
                    <li className="flex items-start">
                      <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                      Collaborative editing and moderation
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Why It's Exciting</h4>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                    Building on the success of our Family Book of Favorite Quotes, the Community Joke Book 
                    will bring laughter and joy to our platform. It's designed to showcase the humor and 
                    creativity of our founding members while creating a space for shared entertainment.
                  </p>
                </div>
              </div>
              
              <div className="flex items-center justify-between pt-4 border-t border-green-200 dark:border-green-800">
                <div className="flex items-center text-green-700 dark:text-green-300">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span className="font-medium">Timeline: Next Major Update</span>
                </div>
                <Link href="/community">
                  <Button variant="outline" className="border-green-300 text-green-700 hover:bg-green-100 dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900">
                    Join the Collaboration
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* All Upcoming Features */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
            Full Roadmap
          </h2>
          
          <div className="grid gap-6 md:grid-cols-2">
            {upcomingFeatures.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Card key={feature.id} className={`transition-all hover:shadow-lg ${getPriorityColor(feature.priority)}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                          <IconComponent className="h-6 w-6 text-gray-600 dark:text-gray-400" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{feature.title}</CardTitle>
                          <CardDescription>{feature.description}</CardDescription>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        {feature.category}
                      </Badge>
                      <Badge className={getStatusColor(feature.status)}>
                        {feature.status}
                      </Badge>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">Features Include:</h4>
                      <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                        {feature.details.map((detail, index) => (
                          <li key={index} className="flex items-start">
                            <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0"></div>
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-gray-700">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>Expected: {feature.timeline}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-12 text-center">
          <Card className="border-2 border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/20">
            <CardContent className="py-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                Help Shape the Future
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
                As a founding member, your feedback drives our development priorities. 
                Join the conversation and help us build the features you want most.
              </p>
              <div className="flex justify-center space-x-4">
                <Link href="/community-forum">
                  <Button>
                    Share Feedback
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/collaboration-hub">
                  <Button variant="outline">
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