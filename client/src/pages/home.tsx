import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BookOpen, 
  Users, 
  MessageCircle, 
  Search, 
  Calendar, 
  TrendingUp, 
  Bot, 
  Store,
  Camera
} from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 pb-8">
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
            Bridging Books to Living Knowledge - Transform static books into interactive, dynamic experiences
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

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-2">
                <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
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
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mb-2">
                <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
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
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mb-2">
                <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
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