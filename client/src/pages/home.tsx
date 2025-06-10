import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FeaturedTemplateBadge } from "@/components/FeaturedTemplateBadge";
import { 
  BookOpen, 
  Users, 
  MessageCircle, 
  Search, 
  Calendar, 
  TrendingUp, 
  Bot, 
  Store,
  Camera,
  Quote,
  ArrowRight
} from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 min-h-screen -mt-14 pt-14 lg:mt-0 lg:pt-0">
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="mobile-hero text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white text-2xl" />
            </div>
            <h1 className="text-4xl font-serif font-bold text-gray-900 dark:text-gray-100">
              BookBridge
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Transform static books into interactive, dynamic experiences
          </p>
          
          {user ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button size="lg" className="w-full sm:w-auto">
                  Go to My Dashboard
                </Button>
              </Link>
              <Link href="/search">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Explore Books
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="w-full sm:w-auto" onClick={() => window.location.href = "/auth/login"}>
                Login to Get Started
              </Button>
              <Link href="/search">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Browse as Guest
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Featured Template Promotion */}
        <div className="mb-12 max-w-4xl mx-auto">
          <FeaturedTemplateBadge 
            onInteraction={() => {
              // Track homepage promotion interaction
              console.log('Featured template clicked from homepage');
              if (typeof window !== 'undefined' && (window as any).gtag) {
                (window as any).gtag('event', 'quote_book_promotion_click', {
                  source: 'homepage_featured_badge',
                  user_type: user ? 'authenticated' : 'guest'
                });
              }
            }}
          />
        </div>

        {/* Quote Book Special Promotion Section */}
        <div className="mb-12 bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 dark:from-amber-900/30 dark:via-yellow-900/20 dark:to-orange-900/30 rounded-2xl p-8 border border-amber-200 dark:border-amber-800">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <Quote className="w-4 h-4" />
              New Feature Launch
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Collaborative Quote Collections
            </h2>
            
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-6 max-w-2xl mx-auto">
              Transform how you collect, organize, and share meaningful quotes. Build collaborative books 
              with friends, family, or colleagues - perfect for inspiration, learning, or team building.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
              <Link href="/collaborative-quote-book">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={() => {
                    if (typeof window !== 'undefined' && (window as any).gtag) {
                      (window as any).gtag('event', 'quote_book_cta_click', {
                        source: 'homepage_promotion_section',
                        user_type: user ? 'authenticated' : 'guest'
                      });
                    }
                  }}
                >
                  Start Your Quote Book
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              
              {!user && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No signup required to try it out
                </p>
              )}
            </div>
            
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Multi-user collaboration</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Comment & discuss quotes</span>
              </div>
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Smart filtering & search</span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-2">
                <Bot className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle>Create</CardTitle>
              <CardDescription>
                Write and manage your books with AI assistance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/book-generation">
                <Button variant="ghost" className="w-full">Start Creating</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-2">
                <BookOpen className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              </div>
              <CardTitle>Library</CardTitle>
              <CardDescription>
                Enhanced reading experience with progress tracking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/books">
                <Button variant="ghost" className="w-full">Start Reading</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-2">
                <Store className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>Marketplace</CardTitle>
              <CardDescription>
                Publish and monetize your books
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/marketplace">
                <Button variant="ghost" className="w-full">Browse Marketplace</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-2">
                <Camera className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle>Photo Story Book</CardTitle>
              <CardDescription>
                Create multimedia story experiences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/photo-story-creation">
                <Button variant="ghost" className="w-full">Create Photo Story</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center mb-2">
                <Users className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <CardTitle>Community</CardTitle>
              <CardDescription>
                Connect and collaborate with other writers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/community-forum">
                <Button variant="ghost" className="w-full">Join Community</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow border-amber-200 dark:border-amber-800 relative">
            <div className="absolute -top-2 -right-2 z-10">
              <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                ✨ NEW
              </div>
            </div>
            <CardHeader>
              <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900 rounded-lg flex items-center justify-center mb-2">
                <Quote className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              </div>
              <CardTitle className="text-amber-700 dark:text-amber-300">Quote Collection</CardTitle>
              <CardDescription>
                Build collaborative collections of meaningful quotes and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/collaborative-quote-book">
                <Button variant="ghost" className="w-full bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:hover:bg-amber-900/40">
                  Start Quote Book
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center mb-2">
                <Search className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <CardTitle>Dashboard & Settings</CardTitle>
              <CardDescription>
                Manage notifications, search, and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/notifications">
                <Button variant="ghost" className="w-full">Manage Settings</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Platform Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
            Transform Your Reading Experience
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            BookBridge creates direct connections between authors and readers, enabling real-time learning, 
            application of concepts, and building communities around literary works. Experience books as 
            living, breathing knowledge ecosystems.
          </p>
          
          {user ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button size="lg">
                  Continue to Dashboard
                </Button>
              </Link>
              <Link href="/search">
                <Button variant="outline" size="lg">
                  Browse Books
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => window.location.href = "/auth/login"}>
                Join BookBridge Today
              </Button>
              <Link href="/search">
                <Button variant="outline" size="lg">
                  Explore Without Account
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}