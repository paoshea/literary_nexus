import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { 
  Quote, 
  Users, 
  Bot, 
  MessageCircle, 
  Search, 
  ArrowRight,
  BookOpen,
  Sparkles,
  Star,
  Calendar,
  TrendingUp
} from "lucide-react";

export default function WhatsNew() {
  const { user } = useAuth();

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 min-h-screen pt-16 lg:pt-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4 md:mb-6">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Sparkles className="text-white text-xl md:text-2xl" />
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 dark:text-gray-100">
              What's New
            </h1>
          </div>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-6 md:mb-8 max-w-2xl mx-auto px-4">
            Discover the latest features and enhancements to transform your reading and writing experience
          </p>
        </div>

        {/* Featured Release - Collaborative Quote Book */}
        <div className="mb-8 md:mb-12 bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 dark:from-amber-900/30 dark:via-yellow-900/20 dark:to-orange-900/30 rounded-2xl p-6 md:p-8 border border-amber-200 dark:border-amber-800 relative overflow-hidden">
          <div className="absolute top-3 md:top-4 right-3 md:right-4">
            <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white text-xs font-bold px-2 md:px-3 py-1 rounded-full shadow-lg animate-pulse">
              ✨ Featuring Now
            </div>
          </div>
          
          <div className="text-center">
            <div className="inline-flex items-center gap-1 md:gap-2 bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-semibold mb-3 md:mb-4">
              <Quote className="w-3 h-3 md:w-4 md:h-4" />
              New Feature Launch
            </div>
            
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3 md:mb-4">
              Collaborative Quote Book
            </h2>
            
            <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400 mb-4 md:mb-6 max-w-2xl mx-auto px-2">
              Group your favorite quotes into our interactive book. Perfect for families, teams, or classrooms to collect and reflect on meaningful quotes together.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center items-center mb-4 md:mb-6">
              <Link href="/collaborative-quote-book">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold px-6 md:px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={() => {
                    if (typeof window !== 'undefined' && (window as any).gtag) {
                      (window as any).gtag('event', 'quote_book_cta_click', {
                        source: 'whats_new_page',
                        user_type: user ? 'authenticated' : 'guest'
                      });
                    }
                  }}
                >
                  Try It Now
                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5 ml-2" />
                </Button>
              </Link>
              
              {!user && (
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
                  No signup required to try it out
                </p>
              )}
            </div>
            
            <div className="grid grid-cols-2 md:flex md:flex-wrap justify-center gap-3 md:gap-6 text-xs md:text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1 md:gap-2">
                <Users className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Multi-user</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <Bot className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>AI-powered</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <MessageCircle className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Comment & discuss</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <Search className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Smart filtering</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Updates Section */}
        <div className="mb-8 md:mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">
            Recent Updates
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Enhanced Security */}
            <Card className="hover:shadow-lg transition-shadow border-green-200 dark:border-green-800">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <Star className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Enhanced Security</CardTitle>
                    <p className="text-sm text-gray-500">December 2024</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  Improved user permissions and data protection with strict access controls for collaborative features.
                </CardDescription>
              </CardContent>
            </Card>

            {/* AI Reflection System */}
            <Card className="hover:shadow-lg transition-shadow border-purple-200 dark:border-purple-800">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                    <Bot className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">AI Reflection System</CardTitle>
                    <p className="text-sm text-gray-500">November 2024</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  Intelligent quote analysis and personalized insights for deeper understanding and engagement.
                </CardDescription>
              </CardContent>
            </Card>

            {/* Mobile Optimization */}
            <Card className="hover:shadow-lg transition-shadow border-blue-200 dark:border-blue-800">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Mobile Optimization</CardTitle>
                    <p className="text-sm text-gray-500">October 2024</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  Improved mobile experience with responsive design and touch-optimized interactions.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="mb-8 md:mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">
            Coming Soon
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-shadow border-orange-200 dark:border-orange-800 opacity-80">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                    <Calendar className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Advanced Scheduling</CardTitle>
                    <p className="text-sm text-gray-500">Q1 2025</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  Schedule quote sharing, set reading reminders, and create automated reflection prompts.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-indigo-200 dark:border-indigo-800 opacity-80">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Analytics Dashboard</CardTitle>
                    <p className="text-sm text-gray-500">Q2 2025</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  Track reading progress, quote engagement, and personal growth insights across all your collections.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-white dark:bg-gray-800 rounded-xl p-6 md:p-8 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Ready to Explore?
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Join thousands of readers and writers transforming their literary experience
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/collaborative-quote-book">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Try Quote Book
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}